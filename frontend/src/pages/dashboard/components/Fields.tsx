import { box } from "../StudioLayout";

export default function Fields<T extends object>({ value, onChange }: { value: T; onChange: (v: T) => void }) {
    return (
        <div className="space-y-3">
            {Object.entries(value).filter(([key]) => key !== "image_url").map(([key, v]) => (
                <label key={key} className="block capitalize">
                    {key}
                    <textarea
                        className={box}
                        rows={Array.isArray(v) ? 3 : String(v).length > 80 ? 4 : 1}
                        value={Array.isArray(v) ? v.join("\n") : String(v)}
                        onChange={(e) => onChange({
                            ...value,
                            [key]: Array.isArray(v) ? e.target.value.split("\n")
                                : typeof v === "number" ? Number(e.target.value) || 0
                                    : e.target.value,
                        })}
                    />
                </label>
            ))}
        </div>
    );
}