import { createBrowserRouter } from "react-router";

import Login from "@/pages/auth/Login";
import Signup from "@/pages/auth/Signup";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import VerifyEmail from "@/pages/auth/VerifyEmail";

import Dashboard from "@/pages/dashboard/Dashboard";
import Projects from "@/pages/dashboard/components/Projects";
import ProjectDetails from "@/pages/dashboard/components/ProjectDetails";

import ProtectedRoute from "@/components/ProtectedRoute";

import Story from "@/pages/dashboard/components/Story";
import Characters from "@/pages/dashboard/components/Characters";
import Scenes from "@/pages/dashboard/components/Scenes";
import StudioLayout from "@/pages/dashboard/StudioLayout";
import Chapters from "@/pages/dashboard/components/Chapters";

export const router = createBrowserRouter([
    { path: "/", element: <Login /> },
    { path: "/login", element: <Login /> },
    { path: "/signup", element: <Signup /> },
    { path: "/forgot-password", element: <ForgotPassword /> },
    { path: "/verify-email", element: <VerifyEmail /> },

    {
        element: <ProtectedRoute />,
        children: [
            { path: "/dashboard", element: <Dashboard /> },
            { path: "/projects", element: <Projects /> },

            {
                path: "/projects/:id",
                children: [
                    { index: true, element: <ProjectDetails /> },
                    { path: "story", element: <Story /> },
                    { path: "chapters", element: <Chapters /> },
                    { path: "characters", element: <Characters /> },
                    {
                        element: <StudioLayout />,
                        children: [
                            { path: "scenes", element: <Scenes /> },
                        ],
                    },
                ],
            },
        ],
    },
]);