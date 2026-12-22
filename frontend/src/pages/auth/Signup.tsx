import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";
import { supabase } from "@/services/supabase";

const field = "h-12 rounded-xl border-border px-4 text-base dark:bg-card focus-visible:border-primary focus-visible:ring-primary/40";
const levels = ["", "Weak", "Fair", "Good", "Strong"];

function getStrength(password: string) {
    if (!password) return 0;
    if (password.length < 8) return 1;
    const checks = [
        password.length >= 12,
        /[a-z]/.test(password) && /[A-Z]/.test(password),
        /\d/.test(password),
        /[^A-Za-z0-9]/.test(password),
    ].filter(Boolean).length;
    return Math.min(4, 1 + checks);
}

export default function Signup() {
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const strength = getStrength(password);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();


    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        const fullName = formData.get("fullName") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        try {
            setLoading(true);
            setMessage("");

            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                    },
                },
            });

            if (error) throw error;

            if (!data.user) {
                throw new Error("Signup failed. Please try again.");
            }

            if (data.session) {
                navigate("/dashboard", { replace: true });
            } else {
                navigate("/login");
            }


        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Signup failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }
    return (
        <AuthLayout title="Create your studio account"
            subtitle="Set up a dedicated workspace for scripts, character bibles, and scenes.">
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="name" className="text-foreground/70">Full name</Label>
                    <Input id="name" name="name" autoComplete="name"
                        placeholder="Akira Tanaka" required className={field} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground/70">Work email</Label>
                    <Input id="email" name="email" type="email" autoComplete="email"
                        placeholder="you@studio.com" required className={field} />
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between">
                        <Label htmlFor="password" className="text-foreground/70">Password</Label>
                        <span className="text-xs text-muted-foreground" aria-live="polite">
                            {levels[strength]}
                        </span>
                    </div>
                    <Input id="password" name="password" type="password" minLength={8}
                        autoComplete="new-password" required className={field}
                        value={password} onChange={(e) => setPassword(e.target.value)} />
                    <div className="flex gap-2 pt-2" aria-hidden="true">
                        {[1, 2, 3, 4].map((bar) => (
                            <span key={bar}
                                className={`h-1 flex-1 rounded-full ${bar <= strength ? "bg-primary" : "bg-border"}`} />
                        ))}
                    </div>
                </div>

                <Button type="submit" disabled={loading}
                    className="h-13 w-full rounded-xl bg-primary text-base text-primary-foreground hover:bg-primary/90">
                    Create account
                    {loading ? "Creating account..." : "Create account"}
                </Button>

                {message && <p role="status" className="text-sm text-primary">{message}</p>}
            </form>

            <div className="my-7 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                or
                <span className="h-px flex-1 bg-border" />
            </div>

            <Button type="button" variant="outline"
                className="h-13 w-full rounded-xl border-border text-base dark:bg-card"
                onClick={() => setMessage("Google authentication will be connected next.")}>
                <span className="font-bold">G</span>
                Sign up with Google
            </Button>

            <p className="mt-8 text-center text-sm text-muted-foreground">
                Already have a studio account?{" "}
                <Link to="/login" className="font-semibold text-foreground hover:underline">
                    Sign in
                </Link>
            </p>
        </AuthLayout>
    );
}