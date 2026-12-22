import { useQuery } from "@tanstack/react-query";
import { projectService } from "@/services/projectService";

export const projectKeys = {
    all: ["projects"] as const,
    lists: () => [...projectKeys.all, "list"] as const,
    detail: (id: string) => [...projectKeys.all, "detail", id] as const,
};

export function useProjects() {
    return useQuery({
        queryKey: projectKeys.lists(),
        queryFn: projectService.getProjects,
    });
}

export function useProject(id: string) {
    return useQuery({
        queryKey: projectKeys.detail(id),
        queryFn: () => projectService.getProjectById(id),
        enabled: Boolean(id),
    });
}

export function useRecentProjects(limit: number = 5) {
    return useQuery({
        queryKey: [...projectKeys.all, "recent", limit],
        queryFn: () => projectService.getRecentProjects(limit),
    });
}