import { Bell, Sparkles, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const notifications: {
    title: string;
    text: string;
    icon: LucideIcon;
    color: string;
}[] = [
        {
            title: "SC-004 Untitled Scene Frame",
            text: "You created scene",
            icon: Sparkles,
            color: "bg-emerald-500",
        },
        {
            title: "SC-012 Backstreet Return",
            text: "You updated scene frame",
            icon: Users,
            color: "bg-indigo-500",
        },
    ];

export default function Notifications() {
    return (
        <section className="rounded-2xl border bg-card p-7">
            <div className="mb-5 flex items-center gap-4">
                <span className="grid size-14 place-items-center rounded-2xl bg-primary text-white">
                    <Bell />
                </span>

                <div>
                    <h2 className="font-heading text-xl font-semibold">
                        Notifications
                    </h2>

                    <p className="text-sm text-muted-foreground">
                        Recent studio activity
                    </p>
                </div>
            </div>

            <ul className="space-y-4">
                {notifications.map(({ title, text, icon: Icon, color }) => (
                    <li
                        key={title}
                        className="flex gap-4 rounded-2xl border p-5"
                    >
                        <span className={`grid size-13 shrink-0 place-items-center rounded-xl text-white ${color}`}>
                            <Icon className="size-5" />
                        </span>

                        <div className="min-w-0">
                            <p className="truncate font-semibold">{title}</p>
                            <p className="text-sm text-muted-foreground">{text}</p>
                            <p className="mt-1 font-mono text-xs text-muted-foreground">
                                Just now
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}