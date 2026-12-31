import { useMemo, useState } from "react";
import { LayoutGrid, List, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProjects } from "@/hooks/useProjects";
import DashboardLayout from "@/pages/dashboard/DashboardLayout";
import CreateProjectDialog from "@/pages/dashboard/components/CreateProjectDialog";
import type { Project } from "@/types/project.types";
import ProjectCard from "./ProjectCard";

const STATUSES = [
    "In Development",
    "Pre-Production",
    "Storyboarding",
    "On Hold",
];

export default function Projects() {
    const { data, isLoading, isError, error } = useProjects();

    const projects = (data ?? []) as Project[];

    const [status, setStatus] = useState("All");
    const [query, setQuery] = useState("");
    const [view, setView] = useState<"grid" | "list">("grid");
    const [createOpen, setCreateOpen] = useState(false);

    const counts = useMemo(() => {
        const map: Record<string, number> = {
            All: projects.length,
        };

        for (const s of STATUSES) {
            map[s] = projects.filter((p) => p.status === s).length;
        }

        return map;
    }, [projects]);

    const visible = useMemo(() => {
        const search = query.trim().toLowerCase();

        return projects.filter((p) => {
            const matchesStatus =
                status === "All" || p.status === status;

            const searchable = [
                p.title,
                p.genre ?? "",
                p.description ?? "",
                p.logline ?? "",
            ]
                .join(" ")
                .toLowerCase();

            return matchesStatus && searchable.includes(search);
        });
    }, [projects, status, query]);

    return (
        <DashboardLayout>
            <div className="space-y-8">

                {/* Header */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="font-heading text-4xl font-bold tracking-tight">
                            My Projects
                        </h1>

                        <p className="mt-2 text-lg text-muted-foreground">
                            Manage feature films, episodic series, and visual development boards.
                        </p>
                    </div>

                    <Button
                        onClick={() => setCreateOpen(true)}
                        className="h-13 rounded-xl bg-primary px-7 text-base text-primary-foreground hover:bg-primary/90"
                    >
                        <Plus className="mr-2 size-5" />
                        New Project
                    </Button>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center justify-between gap-4">

                    <div
                        role="tablist"
                        aria-label="Filter projects by status"
                        className="flex flex-wrap gap-1 rounded-xl border p-1.5"
                    >
                        {["All", ...STATUSES].map((s) => (
                            <button
                                key={s}
                                type="button"
                                role="tab"
                                aria-selected={status === s}
                                onClick={() => setStatus(s)}
                                className={`rounded-lg border px-4 py-2 font-medium transition ${status === s
                                        ? "border-border bg-accent text-foreground"
                                        : "border-transparent text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                {s}

                                <span className="ml-1 font-mono text-sm">
                                    {counts[s]}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Search and View */}
                    <div className="flex flex-1 items-center justify-end gap-3">

                        <div className="relative w-full max-w-md">
                            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                aria-label="Search projects"
                                placeholder="Search projects..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                className="h-12 rounded-xl pl-13 dark:bg-card"
                            />
                        </div>

                        <div className="flex gap-1 rounded-xl border p-1.5">
                            {([
                                ["grid", LayoutGrid],
                                ["list", List],
                            ] as const).map(([key, Icon]) => (
                                <Button
                                    key={key}
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`${key} view`}
                                    aria-pressed={view === key}
                                    onClick={() => setView(key)}
                                    className={
                                        view === key
                                            ? "bg-accent text-foreground"
                                            : "text-muted-foreground"
                                    }
                                >
                                    <Icon className="size-5" />
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Loading */}
                {isLoading && (
                    <p className="mt-10 text-muted-foreground">
                        Loading projects...
                    </p>
                )}

                {/* Error */}
                {isError && (
                    <p role="alert" className="mt-10 text-destructive">
                        {error.message}
                    </p>
                )}

                {/* Empty State */}
                {!isLoading && !isError && visible.length === 0 && (
                    <div className="mt-10 rounded-2xl border bg-card p-10 text-center">
                        <p className="text-muted-foreground">
                            {projects.length === 0
                                ? "No projects yet. Create your first one with New Project."
                                : "No projects match your filters."}
                        </p>
                    </div>
                )}

                {/* Project Cards */}
                {!isLoading && !isError && visible.length > 0 && (
                    <div
                        className={
                            view === "grid"
                                ? "grid gap-8 md:grid-cols-2 xl:grid-cols-3"
                                : "space-y-4"
                        }
                    >
                        {visible.map((project) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                view={view}
                            />
                        ))}
                    </div>
                )}

                {/* Create Project Dialog */}
                <CreateProjectDialog
                    open={createOpen}
                    onOpenChange={setCreateOpen}
                />
            </div>
        </DashboardLayout>
    );
}