import type { ReactNode } from "react";
import { Clapperboard } from "lucide-react";
import { NavLink } from "react-router";

const tabs = [
    { to: "/login", label: "Sign in" },
    { to: "/signup", label: "Create account" },
    { to: "/verify-email", label: "Verify email" },
];

export default function AuthLayout({ title, subtitle, children }: {
    title: string;
    subtitle: string;
    children: ReactNode;
}) {
    return (
        <div className="grid min-h-dvh bg-background text-foreground lg:h-dvh lg:grid-cols-[58%_42%]">
            {/* Artwork: put your image at public/login-hero.png */}
            <aside className="relative hidden overflow-hidden border-r border-border bg-card text-white lg:block">
                <img src="/login-hero.png" alt=""
                    className="absolute inset-0 size-full object-cover object-[65%_center]" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

                <div className="absolute left-10 top-10 flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-lg border border-primary bg-primary/20">
                        <Clapperboard className="size-4" />
                    </span>
                    <span className="text-lg font-semibold">AI Creator Studio</span>
                </div>

                <div className="absolute inset-x-12 bottom-12">
                    <p className="text-sm text-white/70">Skyward Echo · Pre-Production Visual Study</p>
                    <h1 className="font-heading mt-5 max-w-2xl text-3xl font-semibold leading-tight tracking-tight xl:text-[2.75rem]">
                        Direct original anime worlds from first outline to final keyframe.
                    </h1>
                    <p className="mt-5 max-w-lg leading-relaxed text-white/75">
                        Keep scripts, character sheets, visual prompts, and storyboards
                        unified inside one calm creative workspace.
                    </p>
                </div>
            </aside>

            <main className="flex flex-col overflow-y-auto px-6 py-8 sm:px-12">
                <nav className="flex flex-wrap gap-5 text-sm">
                    {tabs.map((tab) => (
                        <NavLink key={tab.to} to={tab.to}
                            className={({ isActive }) =>
                                isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"}>
                            {tab.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="m-auto w-full max-w-[29rem] py-12">
                    <h2 className="font-heading text-3xl font-semibold tracking-tight">{title}</h2>
                    <p className="mt-2 mb-8 text-muted-foreground">{subtitle}</p>
                    {children}
                </div>
            </main>
        </div>
    );
}