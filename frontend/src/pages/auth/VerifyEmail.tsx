import { useEffect, useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";

export default function VerifyEmail() {
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        if (cooldown === 0) return;
        const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    function handleResend(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        // TODO: Supabase auth.resend({ type: "signup", email })
        setCooldown(60);
    }

    return (
        <AuthLayout title="Verify your email"
            subtitle="Open the confirmation link we sent you to activate your studio account.">
            <MailCheck className="mb-6 size-10 text-primary" aria-hidden="true" />

            <form onSubmit={handleResend} className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground/70">Didn't get it? Enter your email</Label>
                    <Input id="email" name="email" type="email" autoComplete="email" required
                        placeholder="you@studio.com"
                        className="h-12 rounded-xl border-border px-4 text-base dark:bg-card focus-visible:border-primary focus-visible:ring-primary/40" />
                </div>

                <Button type="submit" disabled={cooldown > 0}
                    className="h-13 w-full rounded-xl bg-primary text-base text-primary-foreground hover:bg-primary/90">
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend email"}
                </Button>
            </form>

            <p className="mt-8 text-center text-sm text-muted-foreground">
                Already verified?{" "}
                <Link to="/login" className="font-semibold text-foreground hover:underline">
                    Sign in
                </Link>
            </p>
        </AuthLayout>
    );
}