import type { Project } from "@/types/project.types";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

function timeAgo(iso: string) {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000;
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    for (const [unit, secs] of [["day", 86400], ["hour", 3600], ["minute", 60]] as const) {
        if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
    }
    return "just now";
}

const initials = (title: string) =>
    title.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function RecentProjects({ projects }: { projects: Project[] }) {
    return (
        <section className="mt-10">
            <div className="mb-5 flex items-center justify-between">
                <h2 className="font-heading text-2xl font-semibold">Recent Projects</h2>
                <Link to="/projects" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                    Open all <ArrowRight className="size-4" />
                </Link>
            </div>

            {projects.length === 0 ? (
                <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">
                    No projects yet. Create your first one with New Project.
                </p>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                    {projects.slice(0, 4).map((p) => (
                        <Link key={p.id} to={`/projects/${p.id}`}
                            className="overflow-hidden rounded-2xl border bg-card transition hover:border-primary/50">
                            <div className="relative aspect-[16/9] border-b bg-gradient-to-br from-slate-700/60 to-card">
                                {p.thumbnail_url ? (
                                    <img src={p.thumbnail_url} alt="" className="size-full object-cover" />
                                ) : (
                                    <div className="grid size-full place-items-center text-center">
                                        <div>
                                            <p className="font-heading text-4xl font-bold text-foreground/80">{initials(p.title)}</p>
                                            <p className="mt-1 text-sm text-muted-foreground">Key Visual Pending</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="p-5">
                                <div className="flex items-baseline justify-between gap-3">
                                    <h3 className="truncate font-heading text-lg font-semibold">{p.title}</h3>
                                    <span className="shrink-0 text-xs text-muted-foreground">{p.status}</span>
                                </div>
                                <p className="mt-1 truncate text-sm text-muted-foreground">
                                    {p.genre} · {timeAgo(p.updated_at)}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}