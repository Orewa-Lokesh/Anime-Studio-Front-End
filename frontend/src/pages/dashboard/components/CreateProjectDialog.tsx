import { useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateProject } from "@/hooks/useCreateProject";

export type NewProject = {
    title: string; logline: string; synopsis: string;
    genre: string; format: string; status: string; aspect_ratio: string;
};

const select = "h-11 w-full rounded-xl border bg-background px-3";
const options = {
    format: ["TV Series · 12 eps", "Feature Film", "Short Film", "Anthology"],
    status: ["Concept Draft", "In Development", "Pre-Production", "Storyboarding", "On Hold"],
    aspect_ratio: ["16:9", "21:9", "4:3", "9:16"],
};

function Field({ label, children }: { label: string; children: ReactNode }) {
    return <div className="space-y-2"><Label className="text-foreground/80">{label}</Label>{children}</div>;
}

export default function CreateProjectDialog({ open, onOpenChange, onCreate }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreate: (project: NewProject) => Promise<void> | void;
}) {
    const [busy, setBusy] = useState(false);
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);

        const data: NewProject = {
            title: String(formData.get("title") ?? ""),
            logline: String(formData.get("logline") ?? ""),
            synopsis: String(formData.get("synopsis") ?? ""),
            genre: String(formData.get("genre") ?? ""),
            format: String(formData.get("format") ?? ""),
            status: String(formData.get("status") ?? ""),
            aspect_ratio: String(formData.get("aspect_ratio") ?? ""),
        };
        setBusy(true);
        try {
            await onCreate(data);
            form.reset();
            onOpenChange(false);
        } finally {
            setBusy(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90dvh] gap-0 overflow-hidden p-0 sm:max-w-2xl">
                <form onSubmit={handleSubmit} className="flex max-h-[90dvh] flex-col">
                    <DialogHeader className="border-b p-6">
                        <DialogTitle className="font-heading text-xl">Create new project</DialogTitle>
                        <DialogDescription>Set up a new anime series, feature film, or short anthology.</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5 overflow-y-auto p-6">
                        <Field label="Project title">
                            <Input name="title" required placeholder="e.g., Harbor of Quiet Clocks" className="h-11" />
                        </Field>
                        <Field label="Logline">
                            <Input name="logline" placeholder="One-sentence hook for the story" className="h-11" />
                        </Field>
                        <Field label="Synopsis">
                            <textarea name="synopsis" rows={4} placeholder="Brief premise, setting, and central tension..."
                                className="w-full rounded-xl border bg-background p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />
                        </Field>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Genre">
                                <Input name="genre" defaultValue="Atmospheric Drama" className="h-11" />
                            </Field>
                            <Field label="Format">
                                <select name="format" className={select}>{options.format.map((o) => <option key={o}>{o}</option>)}</select>
                            </Field>
                            <Field label="Initial status">
                                <select name="status" className={select}>{options.status.map((o) => <option key={o}>{o}</option>)}</select>
                            </Field>
                            <Field label="Aspect ratio">
                                <select name="aspect_ratio" className={select}>{options.aspect_ratio.map((o) => <option key={o}>{o}</option>)}</select>
                            </Field>
                        </div>
                    </div>

                    <DialogFooter className="border-t p-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={busy} className="bg-primary text-primary-foreground hover:bg-primary/90">
                            {busy ? "Creating..." : "Create project"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}