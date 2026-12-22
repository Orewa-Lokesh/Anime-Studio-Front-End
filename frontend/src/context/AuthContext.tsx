
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useRef,
    type ReactNode,
} from "react";

import type { User } from "@supabase/supabase-js";

import { authService } from "@/services/authService";
import { supabase } from "@/services/supabase";
import { profileService } from "@/services/profileService";
import type { UserProfile } from "@/types/auth.types";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    profile: UserProfile | null;
    profileLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [profileLoading, setProfileLoading] = useState(false);

    const authEventReceived = useRef(false);

    // 1. Listen for authentication changes and restore initial session
    useEffect(() => {
        let mounted = true;

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            authEventReceived.current = true;

            if (!mounted) return;

            setUser(session?.user ?? null);
            setLoading(false);
        });

        authService.getSession()
            .then((session) => {
                if (mounted && !authEventReceived.current) {
                    setUser(session?.user ?? null);
                }
            })
            .catch(() => {
                if (mounted && !authEventReceived.current) {
                    setUser(null);
                }
            })
            .finally(() => {
                if (mounted) {
                    setLoading(false);
                }
            });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    // 2. Load profile whenever the authenticated user changes
    useEffect(() => {
        let active = true;

        if (!user) {
            setProfile(null);
            setProfileLoading(false);
            return;
        }

        setProfile(null);
        setProfileLoading(true);

        profileService.getMyProfile()
            .then((data) => {
                if (active) {
                    setProfile(data);
                }
            })
            .catch((error) => {
                if (active) {
                    console.error("Profile loading failed:", error);
                    setProfile(null);
                }
            })
            .finally(() => {
                if (active) {
                    setProfileLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [user?.id]);

    // 3. Login
    async function login(email: string, password: string) {
        await authService.login({ email, password });
    }

    // 4. Logout
    async function logout() {
        await authService.logout();
        setUser(null);
        setProfile(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                profile,
                loading,
                profileLoading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}
