import { apiClient } from "./api";
import type {
    Project,
    ProjectCreate,
    ProjectUpdate
} from "@/types/project.types";

export const projectService = {

    async getProjects(): Promise<Project[]> {
        return apiClient.get<Project[]>("/projects/");
    },

    async getProjectById(id: string): Promise<Project> {
        return apiClient.get<Project>(`/projects/${id}`);
    },

    async createProject(data: ProjectCreate): Promise<Project> {
        return apiClient.post<Project>("/projects/", data);
    },

    async updateProject(id: string, data: ProjectUpdate): Promise<Project> {
        return apiClient.patch<Project>(`/projects/${id}`, data);
    },

    async deleteProject(id: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`/projects/${id}`);
    },
    async getRecentProjects(limit: number = 5): Promise<Project[]> {
        return apiClient.get<Project[]>(`/projects/recent?limit=${limit}`);
    },


};