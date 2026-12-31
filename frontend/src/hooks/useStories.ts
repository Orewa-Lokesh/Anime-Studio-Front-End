import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/services/api";
import type { Chapter, Story } from "@/types/Story.types";

export const useStories = (projectId: string) => useQuery({
    queryKey: ["stories", projectId],
    queryFn: () => apiClient.get<Story[]>(`/stories/project/${projectId}`),
    enabled: Boolean(projectId),
});

export const useChapters = (storyId: string) => useQuery({
    queryKey: ["chapters", storyId],
    queryFn: () => apiClient.get<Chapter[]>(`/chapters/story/${storyId}`),
    enabled: Boolean(storyId),
});

// Creates when there is no id, otherwise updates.
export function useSave<T extends { id?: string }>(resource: "stories" | "chapters") {
    const client = useQueryClient();
    return useMutation({
        mutationFn: ({ id, ...body }: Partial<T>) =>
            id ? apiClient.patch<T>(`/${resource}/${id}`, body) : apiClient.post<T>(`/${resource}/`, body),
        onSuccess: () => client.invalidateQueries({ queryKey: [resource] }),
    });
}

export function useRemove(resource: "stories" | "chapters") {
    const client = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => apiClient.delete(`/${resource}/${id}`),
        onSuccess: () => client.invalidateQueries({ queryKey: [resource] }),
    });
}