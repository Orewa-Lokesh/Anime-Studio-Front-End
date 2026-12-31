import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { useRemove, useSave, useStories } from "@/hooks/useStories";
import DashboardLayout from "@/pages/dashboard/DashboardLayout";
import { apiClient } from "@/services/api";
import type { Story as StoryData } from "@/types/Story.types";

const box = "w-full rounded-xl border bg-background p-3";
const panel = "space-y-4 rounded-2xl border bg-card p-6";
type Draft = Partial<StoryData>;

function Editor({ projectId, story, onSaved }: { projectId: string; story?: StoryData; onSaved: (id: string) => void }) {
    const [draft, setDraft] = useState<Draft>(story ?? { project_id: projectId, title: "", genre: "Drama", synopsis: "", themes: [] });
    const [idea, setIdea] = useState("");
    const [setting, setSetting] = useState("");
    const save = useSave<StoryData>("stories");
    const remove = useRemove("stories");
    const set = (patch: Draft) => setDraft((d) => ({ ...d, ...patch }));

    const write = useMutation({
        mutationFn: () => apiClient.post<Draft>("/ai/generate-story", {
            idea: (draft.synopsis ? `${idea}\nCurrent story: ${draft.synopsis}` : idea).slice(0, 2000),
            genre: draft.genre,
            setting,
        }),
        onSuccess: set,
    });
    const error = write.error ?? save.error ?? remove.error;

    return (
        <div className="grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
            <section className={panel}>
                <label className="block">{draft.synopsis ? "What should change?" : "Story idea"}
                    <textarea className={box} rows={5} value={idea} onChange={(e) => setIdea(e.target.value)} />
                </label>
                <label className="block">Genre
                    <input className={box} value={draft.genre ?? ""} onChange={(e) => set({ genre: e.target.value })} />
                </label>
                <label className="block">Setting
                    <input className={box} value={setting} onChange={(e) => setSetting(e.target.value)} />
                </label>
                <Button disabled={idea.length < 10 || (draft.genre?.length ?? 0) < 2 || setting.length < 2 || write.isPending}
                    onClick={() => write.mutate()}>
                    {write.isPending ? "Writing..." : draft.synopsis ? "Rewrite story" : "Write story"}
                </Button>
            </section>

            <section className={panel}>
                <label className="block">Title
                    <input className={box} maxLength={150} value={draft.title ?? ""} onChange={(e) => set({ title: e.target.value })} />
                </label>
                <label className="block">Synopsis
                    <textarea className={box} rows={12} value={draft.synopsis ?? ""} onChange={(e) => set({ synopsis: e.target.value })} />
                </label>
                <label className="block">Themes, separated by commas
                    <input className={box} value={draft.themes?.join(",") ?? ""} onChange={(e) => set({ themes: e.target.value.split(",") })} />
                </label>
                {error && <p role="alert" className="text-destructive">{error.message}</p>}
                <div className="flex flex-wrap gap-3">
                    <Button disabled={(draft.title?.length ?? 0) < 3 || save.isPending}
                        onClick={() => save.mutate(
                            { ...draft, themes: draft.themes?.map((t) => t.trim()).filter(Boolean) },
                            { onSuccess: (saved) => { set(saved); onSaved(saved.id); } },
                        )}>
                        {save.isPending ? "Saving..." : "Save story"}
                    </Button>
                    {draft.id && (
                        <>
                            <Link className="rounded-lg border px-4 py-2 font-medium hover:bg-accent"
                                to={`/projects/${projectId}/chapters?story=${draft.id}`}>Open chapters</Link>
                            <Button variant="ghost" disabled={remove.isPending}
                                onClick={() => window.confirm("Delete this story?") && remove.mutate(draft.id!)}>
                                Delete story
                            </Button>
                        </>
                    )}
                </div>
            </section>
        </div>
    );
}

export default function Story() {
    const { id = "" } = useParams();
    const { data, isLoading, error } = useStories(id);
    const [chosen, setChosen] = useState<string>();
    const story = chosen === "" ? undefined : data?.find((s) => s.id === chosen) ?? data?.[0];

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <h1 className="font-heading text-4xl font-bold">Story</h1>
                {isLoading && <p>Loading stories...</p>}
                {error && <p role="alert" className="text-destructive">{error.message}</p>}
                {data && (
                    <>
                        <div className="flex flex-wrap gap-2">
                            {data.map((s) => (
                                <Button key={s.id} variant={s.id === story?.id ? "default" : "outline"} onClick={() => setChosen(s.id)}>{s.title}</Button>
                            ))}
                            <Button variant="ghost" onClick={() => setChosen("")}>New story</Button>
                        </div>
                        <Editor key={story?.id ?? "new"} projectId={id} story={story} onSaved={setChosen} />
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}