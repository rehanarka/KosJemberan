import { createClient } from "@/utils/supabase/client";

export async function Register(email:string, password:string){
    const supabase = createClient();
    const result = await supabase.auth.signUp({ email, password });

    if (result.error) {
        return { error: result.error };
    }

    if (result.data.user) {
        const { error: profileError } = await supabase.from("profiles").insert({
            id: result.data.user.id,
            username: "USER",
            role: "Owner",
        });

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
        const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", result.data.user.id).maybeSingle();

        if (profileError) {
            return { error: profileError, role: null };
        }

        const normalizedRole = typeof profile?.role === "string" ? profile.role.trim().toLowerCase() : null;
        return { error: null, role: normalizedRole };
    }

    return { error: null, role: null };
}
