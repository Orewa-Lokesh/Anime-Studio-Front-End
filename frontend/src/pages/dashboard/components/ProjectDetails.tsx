import { ArrowLeft, BookOpen, Clapperboard, Users } from "lucide-react";
import { Link, useParams } from "react-router";

import { useProjects } from "@/hooks/useProjects";
import DashboardLayout from "@/pages/dashboard/DashboardLayout"; // adjust to where your layout lives
import type { Project } from "@/types/project.types";

const initials = (title: string) => title.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function ProjectDetails() {
    const { id } = useParams();
    const { data, isLoading, isError, error } = useProjects();

    const project = (data as Project[] | undefined)?.find(
        (p) => p.id === id
    );

    return (
        <DashboardLayout>
            <Link to="/projects" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="size-4" /> My Projects
            </Link>

            {isLoading && <p className="mt-8 text-muted-foreground">Loading project...</p>}
            {isError && <p role="alert" className="mt-8 text-destructive">{error.message}</p>}
            {!isLoading && !isError && !project && (
                <p className="mt-8 text-muted-foreground">Project not found.</p>
            )}

            {project && (
                <>
                    <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
                        <div className="relative h-72 bg-gradient-to-br from-slate-700/60 to-card">
                            {project.thumbnail_url ? (
                                <img src={project.thumbnail_url} alt="" className="size-full object-cover" />
                            ) : (
                                <div className="grid size-full place-items-center">
                                    <p className="font-heading text-7xl font-bold text-foreground/70">{initials(project.title)}</p>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                        </div>

                        <div className="p-8">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <p className="text-muted-foreground">{project.genre}</p>
                                    <h1 className="mt-1 font-heading text-4xl font-bold tracking-tight">{project.title}</h1>
                                </div>
                                {project.status && (
                                    <span className="rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-sm text-primary">
                                        {project.status}
                                    </span>
                                )}
                            </div>
                            {project.logline && <p className="mt-4 max-w-3xl text-lg text-foreground/80">{project.logline}</p>}
                        </div>
                    </div>

                    <div className="mt-8 grid gap-8 xl:grid-cols-[2fr_1fr]">
                        <div className="space-y-8">
                            <section className="rounded-2xl border bg-card p-8">
                                <h2 className="font-heading text-xl font-semibold">Synopsis</h2>
                                <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">
                                    {project.synopsis || project.description || "No synopsis yet."}
                                </p>
                            </section>

                            <section className="grid gap-6 sm:grid-cols-3">
                                {[
                                    { to: "/characters", label: "Characters", count: project.characters_count ?? 0, icon: Users },
                                    { to: "/story", label: "Chapters", count: project.chapters_count ?? 0, icon: BookOpen },
                                    { to: "/scenes", label: "Scenes", count: 0, icon: Clapperboard },
                                ].map(({ to, label, count, icon: Icon }) => (
                                    <Link key={label} to={to} className="rounded-2xl border bg-card p-6 transition hover:border-primary/50">
                                        <Icon className="size-6 text-primary" />
                                        <p className="mt-4 font-heading text-3xl font-bold">{count}</p>
                                        <p className="text-muted-foreground">{label}</p>
                                    </Link>
                                ))}
                            </section>
                        </div>

                        <aside className="h-fit rounded-2xl border bg-card p-8">
                            <h2 className="font-heading text-xl font-semibold">Details</h2>
                            <dl className="mt-5 space-y-4">
                                {[
                                    ["Genre", project.genre],
                                    ["Format", project.format],
                                    ["Status", project.status],
                                    ["Aspect ratio", project.aspect_ratio],
                                    ["Last updated", new Date(project.updated_at).toLocaleDateString("en", { dateStyle: "medium" })],
                                ].map(([label, value]) => (
                                    <div key={label} className="flex justify-between gap-4 border-b pb-3 last:border-0">
                                        <dt className="text-muted-foreground">{label}</dt>
                                        <dd className="text-right font-medium">{value || "-"}</dd>
                                    </div>
                                ))}
                            </dl>
                        </aside>
                    </div>
                </>
            )}
        </DashboardLayout>
    );
}