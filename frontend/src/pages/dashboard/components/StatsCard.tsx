import type { LucideIcon } from "lucide-react";

type StatsCardProps = {
    label: string;
    value: number;
    change: string;
    icon: LucideIcon;
    color: string;
};

export default function StatsCard({
    label,
    value,
    change,
    icon: Icon,
    color,
}: StatsCardProps) {
    return (
        <div className="rounded-2xl border bg-card p-7">
            <span className={`grid size-16 place-items-center rounded-2xl bg-gradient-to-br text-white ${color}`}>
                <Icon className="size-7" />
            </span>

            <p className="mt-6 text-muted-foreground">{label}</p>

            <div className="mt-2 flex items-end justify-between">
                <span className="font-heading text-4xl font-bold">
                    {value}
                </span>

                <span className="font-mono font-semibold text-emerald-400">
                    {change}
                </span>
            </div>
        </div>
    );
}