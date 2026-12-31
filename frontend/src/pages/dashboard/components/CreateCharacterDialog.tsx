import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { apiClient } from "@/services/api";

const box = "w-full rounded-xl border bg-background p-3";
const empty = { name: "", role: "", description: "" };

export default function CreateCharacterDialog({ projectId }: { projectId: string }) {
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState(empty);
    const [provider, setProvider] = useState("cloudflare");

    const image = useMutation({
        mutationFn: () => apiClient.post<{ image_url: string }>("/ai/images", {
            prompt: `Character portrait of ${form.name}, ${form.role}. ${form.description}`,
            provider,
        }),
    });

    const save = useMutation({
        mutationFn: () => apiClient.post(`/projects/${projectId}/characters`, {
            ...form,
            image_url: image.data?.image_url,
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["characters", projectId] });
            handleOpenChange(false);
        },
    });

    function handleOpenChange(next: boolean) {
        setOpen(next);
        if (!next) {
            setForm(empty);
            image.reset();
            save.reset();
        }
    }

    const set = (key: keyof typeof empty) =>
        (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        save.mutate();
    }

    const error = image.error ?? save.error;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger >
                <Button><Plus /> New Character</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>New character</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input aria-label="Name" placeholder="Name" required value={form.name} onChange={set("name")} />
                    <Input aria-label="Role" placeholder="Role, e.g. Protagonist" value={form.role} onChange={set("role")} />
                    <textarea aria-label="Appearance" placeholder="Appearance and personality" rows={4}
                        className={box} value={form.description} onChange={set("description")} />

                    <div className="flex gap-3">
                        <select aria-label="Image provider" className={box} value={provider}
                            onChange={(e) => setProvider(e.target.value)}>
                            <option value="cloudflare">Cloudflare</option>
                            <option value="kaggle">Kaggle</option>
                        </select>
                        <Button type="button" variant="outline" className="h-auto"
                            disabled={!form.name || !form.description || image.isPending}
                            onClick={() => image.mutate()}>
                            <Sparkles /> {image.isPending ? "Generating..." : "Generate"}
                        </Button>
                    </div>

                    {image.data && (
                        <img src={image.data.image_url} alt={form.name} className="mx-auto max-h-72 rounded-xl" />
                    )}
                    {error && <p role="alert" className="text-destructive">{error.message}</p>}

                    <Button type="submit" className="w-full" disabled={save.isPending || image.isPending}>
                        {save.isPending ? "Saving..." : "Save character"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}