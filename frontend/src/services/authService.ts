import type { AuthResponse, LoginCredentials, SignupCredentials } from "@/types/auth.types";
import { supabase } from "./supabase";

export const authService = {

    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        const { data, error } =
            await supabase.auth.signInWithPassword(credentials);

        if (error) throw error;

        if (!data.user || !data.session) {
            throw new Error("Login failed: session not created");
        }

        return {
            user: data.user,
            session: data.session,
        };
    },

    async signup(credentials: SignupCredentials) {
        const { data, error } = await supabase.auth.signUp(credentials);

        if (error) throw error;

        return data;
    },

    async logout(): Promise<void> {
        const { error } = await supabase.auth.signOut();

        if (error) throw error;
    },

    async getSession() {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        return data.session;
    },

    async getCurrentUser() {
        const { data, error } = await supabase.auth.getUser();

        if (error) throw error;

        return data.user;
    },

    async resetPassword(email: string) {
        const { error } = await supabase.auth.resetPasswordForEmail(email);

        if (error) throw error;
    },

};