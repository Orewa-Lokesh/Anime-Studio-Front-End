export interface Project {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    project_type: string;
    status: string;
    thumbnail_url: string | null;
    created_at: string;
    updated_at: string;
    logline?: string;
    synopsis?: string;
    genre?: string;
    format?: string;
    aspect_ratio?: string;
    characters_count?: number;
    chapters_count?: number;
}

export interface ProjectCreate {
    title: string;
    logline?: string;
    synopsis?: string;
    genre?: string;
    format?: string;
    status?: string;
    aspect_ratio?: string;
    characters_count?: number;
    chapters_count?: number;

}

export interface ProjectUpdate {
    title?: string;
    logline?: string;
    synopsis?: string;
    genre?: string;
    format?: string;
    status?: string;
    aspect_ratio?: string;
    characters_count?: number;
    chapters_count?: number;

}