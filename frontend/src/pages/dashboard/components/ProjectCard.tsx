import type { Project } from "@/types/project.types";
import { Link } from "react-router";

export function timeAgo(iso: string) {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000;
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    for (const [unit, secs] of [["day", 86400], ["hour", 3600], ["minute", 60]] as const) {
        if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
    }
    return "just now";
}

const initials = (title: string) => title.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

function Cover({ project, className }: { project: Project; className: string }) {
    return (
        <div className={`relative shrink-0 overflow-hidden bg-gradient-to-br from-slate-700/60 to-card ${className}`}>
            {project.thumbnail_url ? (
                <img src={project.thumbnail_url} alt="" className="size-full object-cover" />
            ) : (
                <div className="grid size-full place-items-center text-center">
                    <div>
                        <p className="font-heading text-4xl font-bold text-foreground/80">{initials(project.title)}</p>
                        <p className="mt-1 text-sm font-medium text-foreground/80">Concept Draft</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function ProjectCard({ project, view }: { project: Project; view: "grid" | "list" }) {
    const text = project.logline || project.description;
    const counts = `${project.characters_count ?? 0} characters · ${project.chapters_count ?? 0} chapters`;

    if (view === "list") {
        return (
            <Link to={`/projects/${project.id}`}
                className="flex items-center gap-6 overflow-hidden rounded-2xl border bg-card p-4 transition hover:border-primary/50">
                <Cover project={project} className="h-24 w-40 rounded-xl" />
                <div className="min-w-0 flex-1">
                    <p className="text-sm text-muted-foreground">{project.genre}</p>
                    <h3 className="truncate font-heading text-xl font-semibold">{project.title}</h3>
                    <p className="truncate text-muted-foreground">{text}</p>
                </div>
                <div className="hidden text-right sm:block">
                    <p className="text-sm font-medium">{project.status}</p>
                    <p className="mt-1 font-mono text-sm text-muted-foreground">{counts}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{timeAgo(project.updated_at)}</p>
                </div>
            </Link>
        );
    }

    return (
        <Link to={`/projects/${project.id}`}
            className="flex flex-col overflow-hidden rounded-2xl border bg-card transition hover:border-primary/50">
            <Cover project={project} className="aspect-[16/9] border-b" />
            <div className="flex flex-1 flex-col p-6">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">{project.genre}</span>
                    <span className="font-medium">{project.status}</span>
                </div>
                <h3 className="mt-3 font-heading text-2xl font-semibold">{project.title}</h3>
                <p className="mt-3 line-clamp-2 min-h-[3.25rem] text-foreground/80">{text}</p>
                <div className="mt-auto flex items-center justify-between border-t pt-4 font-mono text-sm text-muted-foreground">
                    <span>{counts}</span>
                    <span className="font-sans">{timeAgo(project.updated_at)}</span>
                </div>
            </div>
        </Link>
    );
}