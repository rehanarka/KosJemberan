import { createClient } from "@/utils/supabase/client";

const normalizeRole = (role: unknown) => typeof role === "string" ? role.trim().toLowerCase() : null;
const getUsernameFromEmail = (email: string) => email.split("@")[0]?.trim() || "user";
const getBrowserUrl = (path: string) => new URL(path, window.location.origin).toString();

export async function ensureProfile(user: { id: string; email?: string | null; user_metadata?: Record<string, any> }) {
    const supabase = createClient();
    const email = user.email ?? "";
    const username = typeof user.user_metadata?.username === "string" ? user.user_metadata.username : getUsernameFromEmail(email);
    const { data: existingProfile } = await supabase.from("profiles").select("role, username").eq("id", user.id).maybeSingle();
    const role = typeof existingProfile?.role === "string" ? existingProfile.role : typeof user.user_metadata?.role === "string" ? user.user_metadata.role : "User";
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
    const result = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: getBrowserUrl("/Auth/Login?confirmed=1"),
            data: {
                username,
                role: "User",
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
                role: "User",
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

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (profileError) {
        return { error: profileError, role: null };
    }

    return {
        error: null,
        role: normalizeRole(profile.role)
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
