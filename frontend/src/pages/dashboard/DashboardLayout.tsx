
import type { ReactNode } from "react";

import DashboardHeader from "./components/DashboardHeader";
import DashboardSidebar from "./components/DashboardSidebar";

import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({
    children,
}: {
    children: ReactNode;
}) {
    const { user } = useAuth();

    const fullName = user?.user_metadata?.full_name ?? "Creator";

    return (
        <div className="flex h-dvh bg-background text-foreground">

            <DashboardSidebar />

            <div className="flex min-w-0 flex-1 flex-col">
                <DashboardHeader />

                <main className="flex-1 overflow-y-auto p-4 lg:p-10">
                    {children}
                </main>
            </div>

        </div>
    );
}
