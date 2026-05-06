import { createClient } from "@/utils/supabase/client";

const normalizeRole = (role: unknown) => typeof role === "string" ? role.trim().toLowerCase() : null;
const getUsernameFromEmail = (email: string) => email.split("@")[0]?.trim() || "user";

export async function Register(email:string, password:string){
    const supabase = createClient();
    const username = getUsernameFromEmail(email);
    const result = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                username,
                role: "Owner",
            },
        },
    });

    if (result.error) {
        return { error: result.error };
    }

    if (result.data.user) {
        const { error: profileError } = await supabase.from("profiles").upsert({
            id: result.data.user.id,
            username,
            role: "Owner",
        }, { onConflict: "id" });

        if (profileError) {
            return { error: profileError };
        }
    }

    return { error: null };
}

export async function Login(email:string, password:string) {
    const supabase = createClient();
    const result = await supabase.auth.signInWithPassword({ email, password });

    if (result.error) {
        return { error: result.error, role: null };
    }

    if (result.data.user) {
        const fallbackRole = normalizeRole(result.data.user.user_metadata?.role);
        const fallbackUsername = typeof result.data.user.user_metadata?.username === "string" ? result.data.user.user_metadata.username : getUsernameFromEmail(email);
        const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", result.data.user.id).maybeSingle();

        if (profileError) {
            return { error: profileError, role: null };
        }

        const normalizedRole = normalizeRole(profile?.role) ?? fallbackRole;

        if (!profile && normalizedRole) {
            const { error: upsertProfileError } = await supabase.from("profiles").upsert({
                id: result.data.user.id,
                username: fallbackUsername,
                role: normalizedRole === "owner" ? "Owner" : normalizedRole,
            }, { onConflict: "id" });

            if (upsertProfileError) {
                return { error: upsertProfileError, role: null };
            }
        }

        return { error: null, role: normalizedRole };
    }

    return { error: null, role: null };
}

export async function logout() {
    const supabase = createClient();
    const {error} = await supabase.auth.signOut();

    if (error){
        return {error};
    }

    return {error:null};
}