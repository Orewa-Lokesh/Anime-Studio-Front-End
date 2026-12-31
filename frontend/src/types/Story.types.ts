export type Story = {
    id: string; project_id: string; title: string;
    genre: string | null; synopsis: string | null; themes: string[];
};
export type Chapter = {
    id: string; story_id: string; title: string; chapter_number: number;
    objective: string | null; summary: string | null; content: string | null;
    status: "draft" | "review" | "published"; version: number;
};