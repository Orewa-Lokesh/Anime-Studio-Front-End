import {
    ArrowLeft,
    BookOpen,
    Clapperboard,
    ListOrdered,
    Users,
} from "lucide-react";

import { Link, useParams } from "react-router";

import { useProjects } from "@/hooks/useProjects";
import DashboardLayout from "@/pages/dashboard/DashboardLayout";
import type { Project } from "@/types/project.types";

const initials = (title: string) =>
    title
        .split(" ")
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

export default function ProjectDetails() {
    const { id } = useParams();

    const {
        data,
        isLoading,
        isError,
        error,
    } = useProjects();

    const project = (data as Project[] | undefined)?.find(
        (p) => p.id === id
    );

    const studioSections = [
        {
            to: `/projects/${id}/story`,
            label: "Story Studio",
            description: "Develop and refine your story.",
            count: "",
            icon: BookOpen,
        },
        {
            to: `/projects/${id}/chapters`,
            label: "Chapters",
            description: "Split your story into chapters.",
            count: project?.chapters_count ?? 0,
            icon: ListOrdered,
        },
        {
            to: `/projects/${id}/characters`,
            label: "Characters",
            description: "Create and manage your characters.",
            count: project?.characters_count ?? 0,
            icon: Users,
        },
        {
            to: `/projects/${id}/scenes`,
            label: "Scene Studio",
            description: "Create scenes and generate videos.",
            count: 0,
            icon: Clapperboard,
        },
    ];

    return (
        <DashboardLayout>
            <div className="space-y-8">

                {/* Back Navigation */}
                <Link
                    to="/projects"
                    className="inline-flex items-center gap-2 text-muted-foreground transition hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    My Projects
                </Link>

                {/* Loading */}
                {isLoading && (
                    <p className="text-muted-foreground">
                        Loading project...
                    </p>
                )}

                {/* Error */}
                {isError && (
                    <p role="alert" className="text-destructive">
                        {error.message}
                    </p>
                )}

                {/* Not Found */}
                {!isLoading && !isError && !project && (
                    <div className="rounded-2xl border bg-card p-10 text-center">
                        <h2 className="text-xl font-semibold">
                            Project not found
                        </h2>

                        <p className="mt-2 text-muted-foreground">
                            This project may have been deleted or does not exist.
                        </p>

                        <Link
                            to="/projects"
                            className="mt-4 inline-block text-primary hover:underline"
                        >
                            Back to projects
                        </Link>
                    </div>
                )}

                {/* Project Details */}
                {project && (
                    <>
                        {/* Project Banner */}
                        <div className="overflow-hidden rounded-2xl border bg-card">

                            <div className="relative h-72 bg-gradient-to-br from-slate-700/60 to-card">

                                {project.thumbnail_url ? (
                                    <img
                                        src={project.thumbnail_url}
                                        alt={`${project.title} thumbnail`}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <div className="grid size-full place-items-center">
                                        <p className="font-heading text-7xl font-bold text-foreground/70">
                                            {initials(project.title)}
                                        </p>
                                    </div>
                                )}

                                <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                            </div>

                            <div className="p-8">
                                <div className="flex flex-wrap items-start justify-between gap-4">

                                    <div>
                                        <p className="text-muted-foreground">
                                            {project.genre}
                                        </p>

                                        <h1 className="mt-1 font-heading text-4xl font-bold tracking-tight">
                                            {project.title}
                                        </h1>
                                    </div>

                                    {project.status && (
                                        <span className="rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-sm text-primary">
                                            {project.status}
                                        </span>
                                    )}
                                </div>

                                {project.logline && (
                                    <p className="mt-4 max-w-3xl text-lg text-foreground/80">
                                        {project.logline}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="grid gap-8 xl:grid-cols-[2fr_1fr]">

                            <div className="space-y-8">

                                {/* Synopsis */}
                                <section className="rounded-2xl border bg-card p-8">
                                    <h2 className="font-heading text-xl font-semibold">
                                        Synopsis
                                    </h2>

                                    <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">
                                        {project.synopsis ||
                                            project.description ||
                                            "No synopsis yet."}
                                    </p>
                                </section>

                                {/* Studio Sections */}
                                <section>
                                    <h2 className="mb-5 font-heading text-2xl font-semibold">
                                        Project Workspace
                                    </h2>

                                    <div className="grid gap-6 sm:grid-cols-3">
                                        {studioSections.map(
                                            ({
                                                to,
                                                label,
                                                description,
                                                count,
                                                icon: Icon,
                                            }) => (
                                                <Link
                                                    key={label}
                                                    to={to}
                                                    className="rounded-2xl border bg-card p-6 transition hover:border-primary/50 hover:bg-accent/40"
                                                >
                                                    <Icon className="size-7 text-primary" />

                                                    <p className="mt-4 font-heading text-3xl font-bold">
                                                        {count}
                                                    </p>

                                                    <p className="mt-1 font-semibold">
                                                        {label}
                                                    </p>

                                                    <p className="mt-2 text-sm text-muted-foreground">
                                                        {description}
                                                    </p>
                                                </Link>
                                            )
                                        )}
                                    </div>
                                </section>
                            </div>

                            {/* Project Information */}
                            <aside className="h-fit rounded-2xl border bg-card p-8">
                                <h2 className="font-heading text-xl font-semibold">
                                    Project Details
                                </h2>

                                <dl className="mt-5 space-y-4">
                                    {[
                                        ["Genre", project.genre],
                                        ["Format", project.format],
                                        ["Status", project.status],
                                        ["Aspect ratio", project.aspect_ratio],
                                        [
                                            "Last updated",
                                            project.updated_at
                                                ? new Date(
                                                    project.updated_at
                                                ).toLocaleDateString(
                                                    "en",
                                                    { dateStyle: "medium" }
                                                )
                                                : "-",
                                        ],
                                    ].map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="flex justify-between gap-4 border-b pb-3 last:border-0"
                                        >
                                            <dt className="text-muted-foreground">
                                                {label}
                                            </dt>

                                            <dd className="text-right font-medium">
                                                {value || "-"}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </aside>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}