import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DashboardLayout from "@/pages/dashboard/DashboardLayout";
import { apiClient } from "@/services/api";

type Character = { name: string } & Record<string, unknown>;
type Picture = { character_name: string; image_url: string };
type Job = { status: string; video_url?: string };
type Who = { role: string; gender: string; age: string; concept: string };
type Saved = Partial<{
    idea: string; genre: string; setting: string; story: string; who: Who;
    pictures: Picture[]; picked: string; scene: string; jobId: string; videoUrl: string;
}>;

const box = "w-full rounded-xl border bg-background p-3";
const card = "space-y-4 rounded-2xl border bg-card p-6";
const finished = ["done", "failed", "error"];

const toText = (data: object) =>
    Object.entries(data)
        .map(([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`)
        .join("\n\n");

export default function Studio() {
    const { id = "" } = useParams();

    const [idea, setIdea] = useState("");
    const [genre, setGenre] = useState("Drama");
    const [setting, setSetting] = useState("");
    const [story, setStory] = useState("");
    const [changes, setChanges] = useState("");

    const [who, setWho] = useState<Who>({ role: "Protagonist", gender: "Female", age: "20", concept: "" });
    const [pictures, setPictures] = useState<Picture[]>([]);
    const [picked, setPicked] = useState("");

    const [scene, setScene] = useState("");
    const [jobId, setJobId] = useState("");
    const [savedVideo, setSavedVideo] = useState("");

    const saved = useQuery({
        queryKey: ["studio", id],
        queryFn: () => apiClient.get<Saved>(`/projects/${id}/studio`),
        enabled: Boolean(id),
        staleTime: Infinity,
        gcTime: 0,
    });

    useEffect(() => {
        const s = saved.data;
        if (!s) return;
        setIdea(s.idea ?? "");
        setGenre(s.genre ?? "Drama");
        setSetting(s.setting ?? "");
        setStory(s.story ?? "");
        if (s.who) setWho(s.who);
        setPictures(s.pictures ?? []);
        setPicked(s.picked ?? "");
        setScene(s.scene ?? "");
        setJobId(s.jobId ?? "");
        setSavedVideo(s.videoUrl ?? "");
    }, [saved.data]);

    const writeStory = useMutation({
        mutationFn: () => apiClient.post<object>("/ai/generate-story", {
            idea: story ? `${idea}\n\nCurrent story:\n${story}\n\nChanges wanted: ${changes}` : idea,
            genre,
            setting,
        }),
        onSuccess: (data) => { setStory(toText(data)); setChanges(""); },
    });

    const makeCharacter = useMutation({
        mutationFn: async () => {
            const character = await apiClient.post<Character>("/ai/generate-character", {
                ...who, genre, concept: `${who.concept}\n\nStory:\n${story}`,
            });
            // two options to choose from
            for (let i = 0; i < 2; i++) {
                const picture = await apiClient.post<Picture>("/ai/generate-character-image", character);
                setPictures((list) => [...list, picture]);
            }
        },
    });

    const makeVideo = useMutation({
        mutationFn: async (continueFrom: string) => {
            const form = new FormData();
            form.append("prompt", scene);
            if (continueFrom) form.append("continue_job_id", continueFrom);
            const blob = await (await fetch(picked)).blob();
            form.append("reference_images", blob, "character.png");
            return apiClient.post<{ job_id: string }>("/ai/videos", form);
        },
        onSuccess: (data) => { setSavedVideo(""); setJobId(data.job_id); },
    });

    const job = useQuery({
        queryKey: ["video", jobId],
        queryFn: () => apiClient.get<Job>(`/ai/videos/${jobId}`),
        enabled: Boolean(jobId) && !savedVideo,
        refetchInterval: (query) =>
            query.state.status === "error" || finished.includes(query.state.data?.status ?? "") ? false : 5000,
    });

    const status = job.data?.status;
    const videoUrl = savedVideo || job.data?.video_url;
    const failed = status === "failed" || status === "error" || Boolean(job.error);
    const rendering = makeVideo.isPending || (Boolean(jobId) && !videoUrl && !failed);

    const save = useMutation({
        mutationFn: () => apiClient.put(`/projects/${id}/studio`, {
            idea, genre, setting, story, who, pictures, picked, scene, jobId, videoUrl,
        } satisfies Saved),
    });

    const error = saved.error ?? save.error ?? writeStory.error ?? makeCharacter.error ?? makeVideo.error ?? job.error;

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-4xl space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="font-heading text-4xl font-bold">Studio</h1>
                    <Button disabled={!saved.isSuccess || save.isPending} onClick={() => save.mutate()}>
                        {save.isPending ? "Saving..." : "Save"}
                    </Button>
                </div>
                {error && <p role="alert" className="text-destructive">{error.message}</p>}

                <section className={card}>
                    <h2 className="text-xl font-semibold">1. Story</h2>
                    <textarea className={box} rows={3} placeholder="Your story idea" value={idea} onChange={(e) => setIdea(e.target.value)} />
                    <Input placeholder="Genre" value={genre} onChange={(e) => setGenre(e.target.value)} />
                    <Input placeholder="Setting" value={setting} onChange={(e) => setSetting(e.target.value)} />
                    {story && (
                        <>
                            <textarea className={box} rows={12} value={story} onChange={(e) => setStory(e.target.value)} />
                            <Input placeholder="What should change?" value={changes} onChange={(e) => setChanges(e.target.value)} />
                        </>
                    )}
                    <Button disabled={!idea || !setting || writeStory.isPending} onClick={() => writeStory.mutate()}>
                        {writeStory.isPending ? "Writing..." : story ? "Rewrite story" : "Write story"}
                    </Button>
                </section>

                {story && (
                    <section className={card}>
                        <h2 className="text-xl font-semibold">2. Character</h2>
                        {(["role", "gender", "age"] as const).map((key) => (
                            <Input key={key} aria-label={key} placeholder={key} value={who[key]}
                                onChange={(e) => setWho({ ...who, [key]: e.target.value })} />
                        ))}
                        <textarea className={box} rows={3} placeholder="Describe the character" value={who.concept}
                            onChange={(e) => setWho({ ...who, concept: e.target.value })} />
                        <Button disabled={!who.concept || makeCharacter.isPending} onClick={() => makeCharacter.mutate()}>
                            {makeCharacter.isPending ? "Creating..." : "Create character"}
                        </Button>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            {pictures.map((p) => (
                                <button key={p.image_url} aria-pressed={picked === p.image_url} onClick={() => setPicked(p.image_url)}
                                    className={`overflow-hidden rounded-xl border-4 ${picked === p.image_url ? "border-primary" : "border-transparent"}`}>
                                    <img src={p.image_url} alt={p.character_name} />
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {picked && (
                    <section className={card}>
                        <h2 className="text-xl font-semibold">3. Video</h2>
                        <textarea className={box} rows={4} placeholder="What happens in this scene?" value={scene} onChange={(e) => setScene(e.target.value)} />
                        <div className="flex gap-3">
                            <Button disabled={!scene || rendering} onClick={() => makeVideo.mutate("")}>New video</Button>
                            <Button variant="outline" disabled={!scene || !jobId || !videoUrl || rendering}
                                onClick={() => makeVideo.mutate(jobId)}>
                                Continue video
                            </Button>
                        </div>
                        {rendering && <p className="text-muted-foreground">Rendering: {status ?? "starting"}...</p>}
                        {(status === "failed" || status === "error") && <p className="text-destructive">Video generation failed.</p>}
                        {videoUrl && <video src={videoUrl} controls className="w-full rounded-xl" />}
                    </section>
                )}
            </div>
        </DashboardLayout>
    );
}