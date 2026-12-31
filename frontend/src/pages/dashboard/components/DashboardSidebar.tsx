
import { Clapperboard, LogOut } from "lucide-react";
import { useNavigate } from "react-router";

import DashboardNav from "./DashboardNav";
import { useAuth } from "@/context/AuthContext";

const gradient = "bg-gradient-to-r from-primary to-pink-500";

export default function DashboardSidebar() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        try {
            await logout();
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Logout failed:", error);
        }
    }

    return (
        <aside className="hidden w-[17.5rem] shrink-0 flex-col border-r bg-sidebar lg:flex">

            {/* Branding */}
            <div className="flex h-20 items-center gap-3 border-b px-5">
                <span
                    className={`grid size-12 place-items-center rounded-xl text-white ${gradient}`}
                >
                    <Clapperboard className="size-5" />
                </span>

                <div>
                    <p className="font-heading text-lg font-semibold">
                        Anime Director
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Creator Studio
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <DashboardNav />

            {/* Sidebar Footer */}
            <div className="space-y-3 border-t p-4">
                <div className="rounded-xl border p-4">
                    <div className="flex justify-between text-sm font-semibold">
                        <span>Director Pro</span>
                        <span className="text-primary">61%</span>
                    </div>

                    <div className="my-3 h-2 rounded-full bg-muted">
                        <div
                            className={`h-full w-[61%] rounded-full ${gradient}`}
                        />
                    </div>

                    <p className="font-mono text-sm text-muted-foreground">
                        1,160 credits left
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-4 py-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                    <LogOut className="size-5" />
                    Sign out
                </button>
            </div>
        </aside>
    );
}
