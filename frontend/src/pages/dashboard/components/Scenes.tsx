import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/services/api";
import { box, useStudio } from "../StudioLayout";

export default function Scenes() {
    const { data, update } = useStudio();
    const { scene, prompt, selected, jobId, videoUrl, characters } = data;

    const write = useMutation({
        mutationFn: () => {
            const chosen = characters.find((c) => c.image_url && selected.includes(c.image_url));
            const { image_url, ...character } = chosen ?? {};
            return apiClient.post<{ final_prompt: string }>("/ai/generate-video-prompt", {
                scene, character: chosen ? character : null, previous_prompt: prompt || null,
            });
        },
        onSuccess: (result) => update({ prompt: result.final_prompt }),
    });

    const make = useMutation({
        mutationFn: async (continueFrom: string) => {
            const form = new FormData();
            form.append("prompt", prompt);
            if (continueFrom) form.append("continue_job_id", continueFrom);
            for (const url of selected) form.append("reference_images", await (await fetch(url)).blob(), "ref.png");
            return apiClient.post<{ job_id: string }>("/ai/videos", form);
        },
        onSuccess: (result) => update({ jobId: result.job_id, videoUrl: "" }),
    });

    const job = useQuery({
        queryKey: ["video", jobId],
        queryFn: async () => {
            const result = await apiClient.get<{ status: string; video_url?: string; error?: string }>(`/ai/videos/${jobId}`);
            if (result.video_url) update({ videoUrl: result.video_url });
            return result;
        },
        enabled: Boolean(jobId) && !videoUrl,
        refetchInterval: (q) => q.state.status === "error" || ["done", "failed"].includes(q.state.data?.status ?? "") ? false : 5000,
    });

    const failed = Boolean(job.error) || job.data?.status === "failed";
    const rendering = make.isPending || (Boolean(jobId) && !videoUrl && !failed);
    const error = write.error ?? make.error ?? job.error;
    const toggle = (url: string) => update({
        selected: selected.includes(url) ? selected.filter((u) => u !== url) : [...selected, url].slice(0, 4),
    });

    return (
        <div className="space-y-4">
            <p>Pick up to 4 reference images</p>
            <div className="grid grid-cols-4 gap-3">
                {characters.map((c, i) => c.image_url && (
                    <button key={i} aria-pressed={selected.includes(c.image_url)} onClick={() => toggle(c.image_url!)}
                        className={`rounded-xl border-4 ${selected.includes(c.image_url) ? "border-primary" : "border-transparent"}`}>
                        <img src={c.image_url} alt={c.name} /> {c.name}
                    </button>
                ))}
            </div>
            <textarea className={box} rows={3} placeholder="Describe the scene, or what should change" value={scene} onChange={(e) => update({ scene: e.target.value })} />
            <Button variant="outline" disabled={scene.length < 10 || write.isPending} onClick={() => write.mutate()}>
                {write.isPending ? "Writing..." : "Write video prompt"}
            </Button>
            <label className="block">Video prompt
                <textarea className={box} rows={6} value={prompt} onChange={(e) => update({ prompt: e.target.value })} />
            </label>
            <div className="flex gap-3">
                <Button disabled={!prompt || rendering} onClick={() => make.mutate("")}>New video</Button>
                <Button variant="outline" disabled={!prompt || !videoUrl || rendering} onClick={() => make.mutate(jobId)}>Continue video</Button>
            </div>
            {rendering && <p>Rendering: {job.data?.status ?? "starting"}...</p>}
            {failed && <p className="text-destructive">{job.data?.error ?? "Video generation failed."}</p>}
            {error && <p role="alert" className="text-destructive">{error.message}</p>}
            {videoUrl && <video src={videoUrl} controls className="w-full rounded-xl" />}
        </div>
    );
}