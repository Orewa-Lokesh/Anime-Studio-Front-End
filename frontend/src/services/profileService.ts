import type { UserProfile } from "@/types/auth.types";
import { supabase } from "./supabase";

export const profileService = {
    async getMyProfile(): Promise<UserProfile> {
        const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .single();

        if (error) throw error;

        return data as UserProfile;
    },
};