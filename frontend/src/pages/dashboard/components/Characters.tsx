import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { useStories } from "@/hooks/useStories";
import DashboardLayout from "@/pages/dashboard/DashboardLayout";
import { apiClient } from "@/services/api";

type Character = { id: number; name: string; appearance: string | null; personality: string | null };
type Draft = Partial<Character>;

const box = "w-full rounded-xl border bg-background p-3";
const panel = "space-y-4 rounded-2xl border bg-card p-6";

function Editor({ projectId, character }: { projectId: string; character?: Character }) {
    const client = useQueryClient();
    const story = useStories(projectId).data?.[0];
    const [draft, setDraft] = useState<Draft>(character ?? { name: "", appearance: "", personality: "" });
    const [form, setForm] = useState({ role: "Protagonist", gender: "Male", age: 17, hint: "" });
    const [image, setImage] = useState("");
    const set = (patch: Draft) => setDraft((d) => ({ ...d, ...patch }));
    const refresh = () => client.invalidateQueries({ queryKey: ["project-characters", projectId] });

    const write = useMutation({
        mutationFn: () => apiClient.post<Character>("/ai/generate-character", {
            role: form.role, gender: form.gender, age: form.age, genre: story?.genre ?? "Drama",
            concept: `Name: ${draft.name}. Look and personality: ${form.hint}. Story: ${story?.synopsis ?? ""}`.slice(0, 1000),
        }),
        onSuccess: ({ appearance, personality }) => set({ appearance, personality }),
    });
    const draw = useMutation({
        mutationFn: () => apiClient.post<{ image_url: string }>("/ai/generate-image", {
            prompt: `Anime character portrait of ${draft.name}. ${draft.appearance}`,
        }),
        onSuccess: (result) => setImage(result.image_url),
    });
    const save = useMutation({
        mutationFn: () => {
            const body = { name: draft.name, appearance: draft.appearance, personality: draft.personality };
            return draft.id
                ? apiClient.patch<Character>(`/characters/${draft.id}`, body)
                : apiClient.post<Character>(`/projects/${projectId}/characters`, body);
        },
        onSuccess: (saved) => { set(saved); refresh(); },
    });
    const remove = useMutation({
        mutationFn: () => apiClient.delete(`/characters/${draft.id}`),
        onSuccess: () => { setDraft({ name: "", appearance: "", personality: "" }); setImage(""); refresh(); },
    });
    const error = write.error ?? draw.error ?? save.error ?? remove.error;

    return (
        <section className={panel}>
            <label className="block">Name
                <input className={box} maxLength={100} value={draft.name ?? ""} onChange={(e) => set({ name: e.target.value })} />
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
                {(["role", "gender", "age"] as const).map((key) => (
                    <label key={key} className="block capitalize">{key}
                        <input className={box} type={key === "age" ? "number" : "text"} value={form[key]}
                            onChange={(e) => setForm({ ...form, [key]: key === "age" ? Number(e.target.value) : e.target.value })} />
                    </label>
                ))}
            </div>
            <label className="block">Describe the look and personality for AI
                <textarea className={box} rows={2} value={form.hint} onChange={(e) => setForm({ ...form, hint: e.target.value })} />
            </label>
            <Button variant="outline" disabled={!draft.name || !form.hint || write.isPending} onClick={() => write.mutate()}>
                {write.isPending ? "Writing..." : "Write details"}
            </Button>
            {(["appearance", "personality"] as const).map((key) => (
                <label key={key} className="block capitalize">{key}
                    <textarea className={box} rows={4} value={draft[key] ?? ""} onChange={(e) => set({ [key]: e.target.value })} />
                </label>
            ))}
            {image && <img src={image} alt={draft.name} className="max-h-80 rounded-xl" />}
            {error && <p role="alert" className="text-destructive">{error.message}</p>}
            <div className="flex flex-wrap gap-3">
                <Button disabled={!draft.name || save.isPending} onClick={() => save.mutate()}>
                    {save.isPending ? "Saving..." : "Save character"}
                </Button>
                <Button variant="outline" disabled={!draft.appearance || draw.isPending} onClick={() => draw.mutate()}>
                    {draw.isPending ? "Drawing..." : "Generate image"}
                </Button>
                {draft.id && (
                    <Button variant="ghost" disabled={remove.isPending}
                        onClick={() => window.confirm("Delete this character?") && remove.mutate()}>
                        Delete character
                    </Button>
                )}
            </div>
        </section>
    );
}

export default function Characters() {
    const { id = "" } = useParams();
    const { data, error } = useQuery({
        queryKey: ["project-characters", id],
        queryFn: () => apiClient.get<Character[]>(`/projects/${id}/characters`),
    });
    // A number is a saved character, "new" is the blank form
    const [chosen, setChosen] = useState<number | "new">("new");
    const [blank, setBlank] = useState(0);
    const character = data?.find((c) => c.id === chosen);

    // Temporary: copies characters from the old studio data. Remove after one use.
    const client = useQueryClient();
    const importOld = useMutation({
        mutationFn: async () => {
            const old = await apiClient.get<{ characters?: Character[] }>(`/projects/${id}/studio`);
            const names = new Set(data?.map((c) => c.name));
            for (const { name, appearance, personality } of old.characters ?? []) {
                if (!names.has(name)) {
                    await apiClient.post(`/projects/${id}/characters`, { name, appearance, personality });
                }
            }
        },
        onSettled: () => client.invalidateQueries({ queryKey: ["project-characters", id] }),
    });

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-4xl space-y-6">
                <h1 className="font-heading text-4xl font-bold">Characters</h1>
                <Button variant="outline" disabled={!data || importOld.isPending} onClick={() => importOld.mutate()}>
                    {importOld.isPending ? "Importing..." : "Import old characters"}
                </Button>
                {importOld.error && <p role="alert" className="text-destructive">{importOld.error.message}</p>}
                {error && <p role="alert" className="text-destructive">{error.message}</p>}
                <div className="flex flex-wrap gap-2">
                    {data?.map((c) => (
                        <Button key={c.id} variant={c.id === chosen ? "default" : "outline"} onClick={() => setChosen(c.id)}>{c.name}</Button>
                    ))}
                    <Button variant="ghost" onClick={() => { setChosen("new"); setBlank(blank + 1); }}>New character</Button>
                </div>
                <Editor key={`${chosen}-${blank}`} projectId={id} character={character} />
            </div>
        </DashboardLayout>
    );
}