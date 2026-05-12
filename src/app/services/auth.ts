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
                role: "User",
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
            role: "User",
        }, { onConflict: "id" });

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

export async function logout() {
    const supabase = createClient();
    const {error} = await supabase.auth.signOut();

    if (error){
        return {error};
    }

    return {error:null};
}