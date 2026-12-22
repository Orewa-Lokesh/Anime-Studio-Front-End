import {
    BookOpen,
    Clapperboard,
    FolderKanban,
    Images,
    LayoutDashboard,
    MessageSquare,
    Settings,
    Users,
} from "lucide-react";

import { NavLink } from "react-router";

const nav = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/projects", label: "My Projects", icon: FolderKanban },
    { to: "/characters", label: "Characters", icon: Users },
    { to: "/story", label: "Story Studio", icon: BookOpen },
    { to: "/scenes", label: "Scene Studio", icon: Clapperboard },
    { to: "/assistant", label: "AI Assistant", icon: MessageSquare },
    { to: "/media", label: "Media Library", icon: Images },
    { to: "/settings", label: "Settings", icon: Settings },
];

export default function DashboardNav() {
    return (
        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
            {nav.map(({ to, label, icon: Icon }) => (
                <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                        `flex h-13 items-center gap-4 rounded-xl border px-4 font-medium ${isActive
                            ? "border-primary/40 bg-primary/10 text-foreground"
                            : "border-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
                        }`
                    }
                >
                    <Icon className="size-5" />
                    {label}
                </NavLink>
            ))}
        </nav>
    );
}