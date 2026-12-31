import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/services/api";

type Character = { id: number; name: string };

export default function ChapterCharacters({ chapterId }: { chapterId: string }) {
    const { id: projectId } = useParams();
    const client = useQueryClient();
    const key = ["chapter-characters", chapterId];

    const all = useQuery({
        queryKey: ["project-characters", projectId],
        queryFn: () => apiClient.get<Character[]>(`/projects/${projectId}/characters`),
    });
    const chosen = useQuery({
        queryKey: key,
        queryFn: () => apiClient.get<Character[]>(`/chapters/${chapterId}/characters`),
    });
    const save = useMutation({
        mutationFn: (character_ids: number[]) =>
            apiClient.put<Character[]>(`/chapters/${chapterId}/characters`, { character_ids }),
        onSuccess: (result) => client.setQueryData(key, result),
    });

    const ids = chosen.data?.map((c) => c.id) ?? [];
    const toggle = (id: number) =>
        save.mutate(ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]);
    const error = all.error ?? chosen.error ?? save.error;

    return (
        <fieldset className="space-y-2">
            <legend className="mb-2">Characters in this chapter</legend>
            <div className="flex flex-wrap gap-2">
                {all.data?.map((c) => (
                    <Button key={c.id} type="button" aria-pressed={ids.includes(c.id)}
                        variant={ids.includes(c.id) ? "default" : "outline"}
                        disabled={!chosen.data || save.isPending} onClick={() => toggle(c.id)}>
                        {c.name}
                    </Button>
                ))}
            </div>
            {all.data?.length === 0 && <p className="text-muted-foreground">This project has no saved characters yet.</p>}
            {error && <p role="alert" className="text-destructive">{error.message}</p>}
        </fieldset>
    );
}