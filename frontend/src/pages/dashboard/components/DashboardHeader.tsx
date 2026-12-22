import { useState } from "react";
import { Bell, Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CreateProjectDialog, { type NewProject } from "./CreateProjectDialog";
import { useCreateProject } from "@/hooks/useCreateProject";

const gradient = "bg-gradient-to-r from-primary to-pink-500";

export default function DashboardHeader() {
    const [createOpen, setCreateOpen] = useState(false);
    const createProject = useCreateProject();

    async function handleCreateProject(data: NewProject) {
        await createProject.mutateAsync(data);
    }
    return (
        <header className="flex h-20 shrink-0 items-center gap-4 border-b px-4 lg:px-9">
            <div className="relative max-w-xl flex-1">
                <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                    aria-label="Search"
                    placeholder="Search projects, characters, scenes, scripts..."
                    className="h-12 rounded-xl pl-13 dark:bg-card"
                />
            </div>

            <select
                aria-label="Current project"
                className="ml-auto hidden h-12 w-56 rounded-xl border bg-card px-4 xl:block"
            >
                <option>Skyward Echo</option>
            </select>

            <Button onClick={() => setCreateOpen(true)} className={`h-12 rounded-xl px-5 text-white ${gradient}`}>
                <Plus />
                <span className="hidden sm:inline">New Project</span>
            </Button>

            <Button variant="outline" aria-label="Notifications" className="relative size-12 rounded-xl">
                <Bell />
                <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-pink-500 text-xs text-white">
                    7
                </span>
            </Button>

            <div className="hidden items-center gap-3 rounded-xl border bg-card px-3 py-1.5 md:flex">
                <span className="grid size-10 place-items-center rounded-lg bg-gradient-to-br from-primary to-sky-400 text-sm font-bold text-white">
                    HV
                </span>
                <div className="text-sm">
                    <p className="font-semibold">Haruto Vance</p>
                    <p className="text-muted-foreground">Creative Director</p>
                </div>
            </div>

            <CreateProjectDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
                onCreate={handleCreateProject}
            />
        </header>
    );
}