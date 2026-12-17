import React, { useEffect } from "react";
import { useNavigate, useRoutes } from "react-router-dom";
import CreateRepository from "./components/auth/dash/CreateRepository";
import RepositoryDetails from "./components/auth/dash/RepositoryDetails";

import Dashboard from "./components/auth/dash/Dashboard";
import Profile from "./components/auth/dash/issue/user/Profile";
import Login from "./components/auth/Login";
import Signup from "./components/auth/dash/issue/user/Signup";

// Auth Context
import { useAuth } from "./authContext";

const ProjectRoutes = () => {
    const { currentUser, setCurrentUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const userIdFromStorage = localStorage.getItem("userId");

        if (userIdFromStorage && !currentUser) {
            setCurrentUser(userIdFromStorage);
        }

        if (
            !userIdFromStorage &&
            !["/auth", "/signup"].includes(window.location.pathname)
        ) {
            navigate("/auth");
        }

        if (userIdFromStorage && window.location.pathname === "/auth") {
            navigate("/");
        }
    }, [currentUser, navigate, setCurrentUser]);

    const element = useRoutes([
        {
            path: "/",
            element: <Dashboard />,
        },
        {
            path: "/create",
            element: <CreateRepository />,
        },
        {
            path: "/repo/:id",
            element: <RepositoryDetails />,
        },
        {
            path: "/auth",
            element: <Login />,
        },
        {
            path: "/signup",
            element: <Signup />,
        },
        {
            path: "/profile",
            element: <Profile />,
        },
        {
            path: "/profile/:userId",
            element: <Profile />,
        },
    ]);

    return element;
};

export default ProjectRoutes;
