import { useId } from "react";

type Props = {
    label: string;
    value: string;
    change: string;
    color: string; // any CSS color, e.g. "#ec4899"
    data: number[];
};

export default function MiniStatCard({ label, value, change, color, data }: Props) {
    const id = useId();
    const max = Math.max(...data);
    const min = Math.min(...data);
    const pts = data.map((v, i) => [
        (i * 300) / (data.length - 1),
        55 - ((v - min) / (max - min || 1)) * 50,
    ]);
    const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");

    return (
        <div className="rounded-2xl border bg-card p-6">
            <div className="flex items-center justify-between text-muted-foreground">
                <span>{label}</span>
                <span className={`font-mono text-sm font-semibold text-emerald-400`}>
                    {change}
                </span>
            </div>
            <p className="mt-3 font-heading text-4xl font-bold">{value}</p>
            <svg viewBox="0 0 300 60" preserveAspectRatio="none" className="mt-4 h-14 w-full" aria-hidden="true">
                <defs>
                    <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                        <stop stopColor={color} stopOpacity="0.35" />
                        <stop offset="1" stopColor={color} stopOpacity="0" />
                    </linearGradient>
                </defs>
                <path d={`${line} L300,60 L0,60 Z`} fill={`url(#${id})`} />
                <path d={line} fill="none" stroke={color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            </svg>
        </div>
    );
}