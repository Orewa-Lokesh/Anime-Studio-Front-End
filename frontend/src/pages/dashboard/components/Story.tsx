import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/services/api";
import { box, useStudio, type Story as StoryData } from "../StudioLayout";
import Fields from "./Fields";

export default function Story() {
    const { data, update } = useStudio();
    const [changes, setChanges] = useState("");
    const write = useMutation({
        mutationFn: () => apiClient.post<StoryData>("/ai/generate-story", {
            idea: (data.story ? `${data.idea}\nChange: ${changes}\nCurrent: ${data.story.synopsis}` : data.idea).slice(0, 2000),
            genre: data.genre,
            setting: data.setting,
        }),
        onSuccess: (story) => { update({ story }); setChanges(""); },
    });

    return (
        <div className="space-y-4">
            <textarea className={box} placeholder="Story idea (at least 10 characters)" value={data.idea} onChange={(e) => update({ idea: e.target.value })} />
            <input className={box} placeholder="Genre" value={data.genre} onChange={(e) => update({ genre: e.target.value })} />
            <input className={box} placeholder="Setting" value={data.setting} onChange={(e) => update({ setting: e.target.value })} />
            {data.story && (
                <>
                    <Fields value={data.story} onChange={(story) => update({ story })} />
                    <input className={box} placeholder="What should change?" value={changes} onChange={(e) => setChanges(e.target.value)} />
                </>
            )}
            {write.error && <p role="alert" className="text-destructive">{write.error.message}</p>}
            <Button disabled={data.idea.length < 10 || data.genre.length < 2 || data.setting.length < 2 || write.isPending}
                onClick={() => write.mutate()}>
                {write.isPending ? "Writing..." : data.story ? "Rewrite story" : "Write story"}
            </Button>
        </div>
    );
}