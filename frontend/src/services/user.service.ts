import type { UserResponse } from "@/types/auth.types";
import { apiClient } from "./api";

export const userService = {
    getCurrentUser(): Promise<UserResponse> {
        return apiClient.get<UserResponse>("/auth/me");
    },
};