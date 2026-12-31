import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/services/api";
import { box, useStudio, type Character, type SavedCharacter } from "../StudioLayout";
import Fields from "./Fields";

function Card({ character, index }: { character: SavedCharacter; index: number }) {
    const { data, update } = useStudio();
    const [changes, setChanges] = useState("");
    const [ref, setRef] = useState<File | null>(null);

    const set = (patch: Partial<SavedCharacter>) =>
        update((d) => ({ characters: d.characters.map((c, i) => (i === index ? { ...c, ...patch } : c)) }));

    const rewrite = useMutation({
        mutationFn: () => apiClient.post<Character>("/ai/generate-character", {
            role: character.role, gender: character.gender, age: character.age, genre: data.genre,
            concept: `Name: ${character.name}. Change: ${changes}. Current: ${character.appearance} ${character.personality}`.slice(0, 1000),
        }),
        onSuccess: (result) => { set({ ...result, name: character.name }); setChanges(""); },
    });

    const draw = useMutation({
        mutationFn: () => {
            const { image_url, ...details } = character;
            if (!ref) return apiClient.post<{ image_url: string }>("/ai/generate-character-image", details);
            const form = new FormData();
            form.append("prompt", `${character.name}, ${character.appearance}. ${changes}`);
            form.append("reference_image", ref);
            return apiClient.post<{ image_url: string }>("/ai/generate-reference-image", form);
        },
        onSuccess: (result) => set({ image_url: result.image_url }),
    });

    const busy = rewrite.isPending || draw.isPending;
    const error = rewrite.error ?? draw.error;

    return (
        <div className="space-y-3 rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">{character.name}</h2>
            {character.image_url && <img src={character.image_url} alt={character.name} className="max-h-80 rounded-xl" />}
            <Fields<SavedCharacter> value={character} onChange={set} />
            <input className={box} placeholder="Re-prompt: what should change?" value={changes}
                onChange={(e) => setChanges(e.target.value)} />
            <label className="block">Reference image (optional)
                <input type="file" accept="image/png,image/jpeg,image/webp" className={box}
                    onChange={(e) => setRef(e.target.files?.[0] ?? null)} />
            </label>
            {error && <p role="alert" className="text-destructive">{error.message}</p>}
            <div className="flex flex-wrap gap-3">
                <Button disabled={!changes || busy} onClick={() => rewrite.mutate()}>
                    {rewrite.isPending ? "Rewriting..." : "Rewrite details"}
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => draw.mutate()}>
                    {draw.isPending ? "Drawing..." : "Generate image"}
                </Button>
                <Button variant="ghost" disabled={busy}
                    onClick={() => update((d) => ({ characters: d.characters.filter((_, i) => i !== index) }))}>
                    Remove
                </Button>
            </div>
        </div>
    );
}

export default function Characters() {
    const { data, update } = useStudio();
    const [form, setForm] = useState({ name: "", role: "Protagonist", gender: "Male", age: 17, hint: "" });

    const add = useMutation({
        mutationFn: () => apiClient.post<Character>("/ai/generate-character", {
            role: form.role, gender: form.gender, age: form.age, genre: data.genre,
            concept: `Name: ${form.name}. Look and personality: ${form.hint}. Story: ${data.story?.synopsis}`.slice(0, 1000),
        }),
        onSuccess: (c) => {
            update((d) => ({ characters: [...d.characters, { ...c, name: form.name }] }));
            setForm((f) => ({ ...f, name: "", hint: "" }));
        },
    });

    if (!data.story) return <p>Write a story first.</p>;

    return (
        <div className="space-y-4">
            <input className={box} placeholder="Character name" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className={box} placeholder="Role" value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })} />
            <input className={box} placeholder="Gender" value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })} />
            <input className={box} placeholder="Age" type="number" min={1} max={120} value={form.age}
                onChange={(e) => setForm({ ...form, age: Number(e.target.value) })} />
            <textarea className={box} rows={3} placeholder="Describe the look and personality" value={form.hint}
                onChange={(e) => setForm({ ...form, hint: e.target.value })} />
            {add.error && <p role="alert" className="text-destructive">{add.error.message}</p>}
            <Button disabled={!form.name || !form.hint || add.isPending} onClick={() => add.mutate()}>
                {add.isPending ? "Creating..." : "Add character"}
            </Button>
            {data.characters.map((c, i) => <Card key={i} index={i} character={c} />)}
        </div>
    );
}