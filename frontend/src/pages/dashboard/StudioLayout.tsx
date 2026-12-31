import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Outlet, useOutletContext } from "react-router";
import { Button } from "@/components/ui/button";
import { useProjects } from "@/hooks/useProjects";
import DashboardLayout from "@/pages/dashboard/DashboardLayout";
import { apiClient } from "@/services/api";

export type Story = { title: string; genre: string; synopsis: string; themes: string[] };
export type Character = {
    name: string; role: string; gender: string; age: number; appearance: string; personality: string;
    background: string; abilities: string[]; strengths: string[]; weaknesses: string[]; motivation: string;
};
export type SavedCharacter = Character & { image_url?: string };

const initial = {
    idea: "", genre: "Drama", setting: "", story: null as Story | null,
    characters: [] as SavedCharacter[],
    scene: "", prompt: "", selected: [] as string[], jobId: "", videoUrl: "",
};
type Data = typeof initial;
type Studio = { data: Data; update: (patch: Partial<Data> | ((d: Data) => Partial<Data>)) => void };

export const useStudio = () => useOutletContext<Studio>();
export const box = "w-full rounded-xl border bg-background p-3";

function Workspace({ id, loaded }: { id: string; loaded: Data }) {
    const [data, setData] = useState(loaded);
    const update: Studio["update"] = (patch) =>
        setData((d) => ({ ...d, ...(typeof patch === "function" ? patch(d) : patch) }));
    const save = useMutation({ mutationFn: () => apiClient.put(`/projects/${id}/studio`, data) });

    return (
        <div className="space-y-4">
            <Button disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? "Saving..." : "Save"}</Button>
            {save.error && <p role="alert" className="text-destructive">{save.error.message}</p>}
            <Outlet context={{ data, update } satisfies Studio} />
        </div>
    );
}

export default function StudioLayout() {
    const { data: projects = [] } = useProjects();
    const [chosen, setChosen] = useState("");
    const id = chosen || projects[0]?.id || "";
    const saved = useQuery({
        queryKey: ["studio", id],
        queryFn: () => apiClient.get<Partial<Data>>(`/projects/${id}/studio`),
        enabled: Boolean(id), staleTime: Infinity, gcTime: 0,
    });

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-4xl space-y-6">
                <select aria-label="Project" className={box} value={id} onChange={(e) => setChosen(e.target.value)}>
                    {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
                {saved.error && <p role="alert" className="text-destructive">{saved.error.message}</p>}
                {saved.data && <Workspace key={id} id={id} loaded={{ ...initial, ...saved.data }} />}
            </div>
        </DashboardLayout>
    );
}