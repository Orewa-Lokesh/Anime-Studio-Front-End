import { useMutation, useQueryClient } from "@tanstack/react-query";
import { projectService } from "@/services/projectService";
import { projectKeys } from "@/hooks/useProjects";
import type { ProjectCreate } from "@/types/project.types";

export function useCreateProject() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: ProjectCreate) =>
            projectService.createProject(data),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: projectKeys.lists(),
            });
        },
    });
}