import { useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { useChapters, useRemove, useSave, useStories } from "@/hooks/useStories";
import DashboardLayout from "@/pages/dashboard/DashboardLayout";
import type { Chapter } from "@/types/Story.types";
import ChapterCharacters from "./ChapterCharacters";

const box = "w-full rounded-xl border bg-background p-3";
type Draft = Partial<Chapter>;

function Editor({ initial, onSaved }: { initial: Draft; onSaved: (id: string) => void }) {
    const [draft, setDraft] = useState(initial);
    const save = useSave<Chapter>("chapters");
    const remove = useRemove("chapters");
    const set = (patch: Draft) => setDraft((d) => ({ ...d, ...patch }));
    const error = save.error ?? remove.error;

    const area = (label: string, key: "objective" | "summary" | "content", rows: number) => (
        <label className="block">{label}
            <textarea className={box} rows={rows} value={draft[key] ?? ""} onChange={(e) => set({ [key]: e.target.value })} />
        </label>
    );

    return (
        <section className="space-y-4 rounded-2xl border bg-card p-6">
            <label className="block">Title
                <input className={box} maxLength={150} value={draft.title ?? ""} onChange={(e) => set({ title: e.target.value })} />
            </label>
            {area("Objective", "objective", 2)}
            {/* The create route only accepts title, number and objective */}
            {draft.id && (
                <>
                    {area("Summary", "summary", 4)}
                    {area("Content", "content", 14)}
                    <label className="block">Status
                        <select className={box} value={draft.status} onChange={(e) => set({ status: e.target.value as Chapter["status"] })}>
                            <option value="draft">Draft</option>
                            <option value="review">In review</option>
                            <option value="published">Published</option>
                        </select>
                    </label>
                </>
            )}
            {draft.id && <ChapterCharacters chapterId={draft.id} />}
            {error && <p role="alert" className="text-destructive">{error.message}</p>}
            <div className="flex gap-3">
                <Button disabled={(draft.title?.length ?? 0) < 3 || save.isPending}
                    onClick={() => save.mutate(draft, { onSuccess: (saved) => { setDraft(saved); onSaved(saved.id); } })}>
                    {save.isPending ? "Saving..." : "Save chapter"}
                </Button>
                {draft.id && (
                    <Button variant="ghost" disabled={remove.isPending}
                        onClick={() => window.confirm("Delete this chapter?") && remove.mutate(draft.id!)}>
                        Delete chapter
                    </Button>
                )}
            </div>
        </section>
    );
}

export default function Chapters() {
    const { id = "" } = useParams();
    const [params, setParams] = useSearchParams();
    const stories = useStories(id);
    const storyId = params.get("story") ?? stories.data?.[0]?.id ?? "";
    const chapters = useChapters(storyId);
    const [chosen, setChosen] = useState<string>();

    const list = [...(chapters.data ?? [])].sort((a, b) => a.chapter_number - b.chapter_number);
    const current = chosen === "" ? undefined : list.find((c) => c.id === chosen) ?? list[0];
    const next = Math.max(0, ...list.map((c) => c.chapter_number)) + 1;
    const error = stories.error ?? chapters.error;

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <h1 className="font-heading text-4xl font-bold">Chapters</h1>
                {error && <p role="alert" className="text-destructive">{error.message}</p>}
                {stories.data?.length === 0 && <p>Create a story first, then add chapters to it.</p>}
                {storyId && (
                    <>
                        <select aria-label="Story" className={box} value={storyId}
                            onChange={(e) => { setParams({ story: e.target.value }); setChosen(undefined); }}>
                            {stories.data?.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                        </select>
                        {chapters.data && (
                            <div className="grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
                                <nav className="flex flex-col gap-2">
                                    {list.map((c) => (
                                        <Button key={c.id} variant={c.id === current?.id ? "default" : "outline"} onClick={() => setChosen(c.id)}>
                                            {c.chapter_number}. {c.title}
                                        </Button>
                                    ))}
                                    <Button variant="ghost" onClick={() => setChosen("")}>New chapter</Button>
                                </nav>
                                <Editor onSaved={setChosen} key={`${storyId}-${current?.id ?? "new"}`}
                                    initial={current ?? { story_id: storyId, chapter_number: next, title: "", objective: "" }} />
                            </div>
                        )}
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}