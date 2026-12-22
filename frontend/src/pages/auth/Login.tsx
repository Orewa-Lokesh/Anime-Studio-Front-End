
import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";
import { useAuth } from "@/context/AuthContext";

const field = "h-12 rounded-xl border-border px-4 text-base dark:bg-card focus-visible:border-primary focus-visible:ring-primary/40";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { login } = useAuth();

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const data = new FormData(event.currentTarget);
        const email = data.get("email") as string;
        const password = data.get("password") as string;

        try {
            setLoading(true);
            setMessage("");

            await login(email, password);

            navigate("/dashboard", { replace: true });

        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            title="Sign in to your studio"
            subtitle="Resume your projects, characters, and active scene boards."
        >
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground/70">
                        Email address
                    </Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@studio.com"
                        required
                        className={field}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password" className="text-foreground/70">
                        Password
                    </Label>
                    <div className="relative">
                        <Input
                            id="password"
                            name="password"
                            autoComplete="current-password"
                            type={showPassword ? "text" : "password"}
                            required
                            className={`${field} pr-12`}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-2 top-1.5 text-muted-foreground"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? <EyeOff /> : <Eye />}
                        </Button>
                    </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                        <Checkbox
                            id="remember"
                            name="remember"
                            defaultChecked
                            className="size-4 border-foreground/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary"
                        />
                        <Label htmlFor="remember" className="text-foreground/60">
                            Remember me
                        </Label>
                    </div>

                    <Link to="/forgot-password" className="text-primary hover:text-primary">
                        Forgot password?
                    </Link>
                </div>

                <Button
                    type="submit"
                    disabled={loading}
                    className="h-13 w-full rounded-xl bg-primary text-base text-primary-foreground hover:bg-primary/90"
                >
                    {loading ? "Signing in..." : "Sign in"}
                </Button>

                {message && (
                    <p role="alert" className="text-sm text-destructive">
                        {message}
                    </p>
                )}
            </form>

            <div className="my-7 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                or continue with
                <span className="h-px flex-1 bg-border" />
            </div>

            <Button
                type="button"
                variant="outline"
                className="h-13 w-full rounded-xl border-border text-base dark:bg-card"
                onClick={() => setMessage("Google authentication will be connected next.")}
            >
                <span className="font-bold">G</span>
                Continue with Google
            </Button>

            <p className="mt-8 text-center text-sm text-muted-foreground">
                Don't have a studio account?{" "}
                <Link to="/signup" className="font-semibold text-foreground hover:underline">
                    Create account
                </Link>
            </p>
        </AuthLayout>
    );
}
