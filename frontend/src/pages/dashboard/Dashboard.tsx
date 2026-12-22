import { BookOpen, Clapperboard, FolderKanban, Users } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useProjects, useRecentProjects } from "@/hooks/useProjects";

import DashboardLayout from "./DashboardLayout";
import StatsCard from "./components/StatsCard";
import ProductionChart from "./components/ProductionChart";
import Notifications from "./components/Notifications";
import MiniStatCard from "./components/MiniStatCard";
import { useCreateProject } from "@/hooks/useCreateProject";
import RecentProjects from "./components/RecentProjects";

const stats = [
    { label: "Active Projects", value: 4, change: "+12.5%", icon: FolderKanban, color: "from-pink-500 to-rose-500" },
    { label: "Characters", value: 6, change: "+18.2%", icon: Users, color: "from-violet-500 to-indigo-500" },
    { label: "Story Chapters", value: 4, change: "+9.4%", icon: BookOpen, color: "from-sky-500 to-blue-500" },
    { label: "Scene Frames", value: 4, change: "+24.7%", icon: Clapperboard, color: "from-purple-500 to-violet-600" },
];

export default function Dashboard() {
    const { profile } = useAuth();
    const {
        data: projects = [],
        isLoading,
        isError,
        error,
    } = useRecentProjects(4);

    const fullName = profile?.full_name ?? "Creator";

    return (
        <DashboardLayout>
            <h1 className="font-heading text-4xl font-bold tracking-tight">Dashboard Overview</h1>
            <p className="mt-2 text-lg text-muted-foreground">
                Welcome back, {fullName}! Here's what's moving inside Kurokawa Frame Lab.
            </p>

            <section className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => <StatsCard key={stat.label} {...stat} />)}
            </section>

            <div className="mt-9 grid items-start gap-8 xl:grid-cols-[2fr_1fr]">
                <div className="space-y-8">
                    <ProductionChart />
                    <div className="grid gap-6 md:grid-cols-3">
                        <MiniStatCard label="AI Credits Used" value="1,840" change="61%" color="#ec4899"
                            data={[20, 24, 22, 30, 28, 38, 42, 40, 52, 58]} />
                        <MiniStatCard label="Script Words Written" value="0.5k" change="+14.8%" color="#a855f7"
                            data={[10, 16, 18, 24, 30, 34, 40, 48, 52, 60]} />
                        <MiniStatCard label="Avg. Render Time" value="3.8s" change="-18.2%" color="#38bdf8"
                            data={[60, 56, 50, 46, 40, 38, 34, 28, 22, 20]} />
                    </div>
                </div>
                <Notifications />
            </div>

            {isLoading && <p className="mt-10 text-muted-foreground">Loading projects...</p>}
            {isError && <p role="alert" className="mt-10 text-destructive">{error.message}</p>}
            {!isLoading && !isError && <RecentProjects projects={projects} />}

        </DashboardLayout>
    );
}