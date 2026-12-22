import { Link, Outlet } from "react-router";

function DashboardLayout() {
    return (
        <div>
            <h1>AI Creator Studio</h1>

            <nav>
                <Link to="/dashboard/projects">Projects</Link>
                {" | "}
                <Link to="/dashboard/characters">Characters</Link>
                {" | "}
                <Link to="/dashboard/settings">Settings</Link>
            </nav>

            <hr />

            <Outlet />
        </div>
    );
}

export default DashboardLayout;