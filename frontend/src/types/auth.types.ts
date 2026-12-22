import type { Session, User } from "@supabase/supabase-js";

export interface AuthResponse {
    user: User;
    session: Session;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface SignupCredentials {
    email: string;
    password: string;
}

export interface UserResponse {
    user: User;
    session: Session;
}

export interface UserProfile {
    id: string;
    full_name: string;
    username: string | null;
    avatar_url: string | null;
    bio: string | null;
    phone: string | null;
    role: string;
    plan: string;
    status: string;
    timezone: string | null;
    language: string | null;
    country: string | null;
    onboarding_completed: boolean;
    created_at: string;
    updated_at: string;
}