import { createClient } from "@/utils/supabase/client";

const normalizeRole = (role: unknown) => typeof role === "string" ? role.trim().toLowerCase() : null;
const getUsernameFromEmail = (email: string) => email.split("@")[0]?.trim() || "user";
const getBrowserUrl = (path: string) => new URL(path, window.location.origin).toString();
const getOwnerEmails = () =>
    (process.env.NEXT_PUBLIC_OWNER_EMAILS ?? process.env.NEXT_PUBLIC_OWNER_EMAIL ?? "")
        .split(",")
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean);
const isOwnerEmail = (email: string) => getOwnerEmails().includes(email.trim().toLowerCase());
const resolveRole = (email: string, ...roles: unknown[]) => {
    if (email && isOwnerEmail(email)) {
        return "Owner";
    }

    for (const role of roles) {
        if (typeof role === "string" && role.trim() !== "") {
            return role;
        }
    }

    return "User";
};

type ServiceError = {
    message: string;
};

type CurrentProfile = {
    id: string;
    email: string;
    username: string;
};

type CurrentProfileResult = {
    data: CurrentProfile | null;
    error: ServiceError | null;
    requiresLogin: boolean;
};

export async function ensureProfile(user: { id: string; email?: string | null; user_metadata?: Record<string, any> }) {
    const supabase = createClient();
    const email = user.email ?? "";
    const username = typeof user.user_metadata?.username === "string" ? user.user_metadata.username : getUsernameFromEmail(email);
    const { data: existingProfile } = await supabase.from("profiles").select("role, username").eq("id", user.id).maybeSingle();
    const role = resolveRole(email, existingProfile?.role, user.user_metadata?.role);
    const nextUsername = typeof existingProfile?.username === "string" && existingProfile.username.trim() !== "" ? existingProfile.username : username;

    const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        username: nextUsername,
        role,
    }, { onConflict: "id" });

    return { error, role: normalizeRole(role) };
}

export async function Register(email:string, password:string){
    const supabase = createClient();
    const username = getUsernameFromEmail(email);
    const role = resolveRole(email, "User");
    const result = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: getBrowserUrl("/Auth/Login?confirmed=1"),
            data: {
                username,
                role,
            },
        },
    });

    if (result.error) {
        return { error: result.error };
    }

    if (result.data.user) {
        const { error: profileError } = await ensureProfile({
            id: result.data.user.id,
            email: result.data.user.email,
            user_metadata: {
                ...result.data.user.user_metadata,
                username,
                role,
            },
        });

        if (profileError) {
            return { error: profileError };
        }
    }

    return { error: null };
}

export async function Login(email: string, password: string) {
    const supabase = createClient();

    const result = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (result.error) {
        return { error: result.error, role: null };
    }

    const user = result.data.user;

    if (!user) {
        return { error: null, role: null };
    }

    await ensureProfile(user);

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (profileError) {
        return { error: profileError, role: normalizeRole(resolveRole(user.email ?? "", user.user_metadata?.role)) };
    }

    return {
        error: null,
        role: normalizeRole(resolveRole(user.email ?? "", profile.role, user.user_metadata?.role))
    };
}

export async function LoginWithGoogle(redirectPath = "/") {
    const supabase = createClient();

    const redirectUrl = new URL("/Auth/Callback", window.location.origin);
    redirectUrl.searchParams.set("next", redirectPath);

    const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: redirectUrl.toString(),
            queryParams: {
                prompt: "select_account",
            },
        },
    });

    return { error };
}

export async function logout() {
    const supabase = createClient();
    const {error} = await supabase.auth.signOut();

    if (error){
        return {error};
    }

    return {error:null};
}

export async function RequestPasswordReset(email: string) {
    const supabase = createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: getBrowserUrl("/Auth/ResetPassword"),
    });

    return { error };
}

export async function UpdatePassword(password: string) {
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    return { error };
}

export async function GetCurrentProfile(): Promise<CurrentProfileResult> {
    const supabase = createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError) {
        return { data: null, error: userError, requiresLogin: true };
    }

    if (!userData.user) {
        return { data: null, error: null, requiresLogin: true };
    }

    const { data: profileData, error: profileError } = await supabase.from("profiles").select("username").eq("id", userData.user.id).maybeSingle();

    if (profileError) {
        return { data: null, error: profileError, requiresLogin: false };
    }

    const metadataUsername = typeof userData.user.user_metadata?.username === "string" ? userData.user.user_metadata.username : "";
    const username = typeof profileData?.username === "string" && profileData.username.trim() !== "" ? profileData.username : metadataUsername || getUsernameFromEmail(userData.user.email ?? "");

    return {
        data: {
            id: userData.user.id,
            email: userData.user.email ?? "",
            username,
        },
        error: null,
        requiresLogin: false,
    };
}

export async function GetCurrentUserRole() {
    const supabase = createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError) {
        return { role: null, error: userError, requiresLogin: true };
    }

    if (!userData.user) {
        return { role: null, error: null, requiresLogin: true };
    }

    const { data: profileData, error: profileError } = await supabase.from("profiles").select("role").eq("id", userData.user.id).maybeSingle();

    if (profileError) {
        return { role: null, error: profileError, requiresLogin: false };
    }

    const profileRole = normalizeRole(profileData?.role);
    const metadataRole = normalizeRole(userData.user.user_metadata?.role);
    const fallbackRole = normalizeRole(resolveRole(userData.user.email ?? "", profileData?.role, userData.user.user_metadata?.role));

    return {
        role: profileRole ?? metadataRole ?? fallbackRole ?? null,
        error: null,
        requiresLogin: false,
    };
}

export async function UpdateCurrentProfile(username: string) {
    const supabase = createClient();
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
        return { error: { message: "Username tidak boleh kosong." } as ServiceError };
    }

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
        return { error: (userError || { message: "Sesi login tidak ditemukan." }) as ServiceError };
    }

    const { error: authError } = await supabase.auth.updateUser({
        data: {
            ...userData.user.user_metadata,
            username: trimmedUsername,
        },
    });

    if (authError) {
        return { error: authError };
    }

    const { error: profileError } = await supabase.from("profiles").upsert({
        id: userData.user.id,
        username: trimmedUsername,
    }, { onConflict: "id" });

    if (profileError) {
        return { error: profileError };
    }

    return { error: null };
}
