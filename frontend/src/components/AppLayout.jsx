
import { useState } from "react";
import {
    NavLink,
    Outlet,
    useNavigate
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navigation = [
    { label: "Dashboard", path: "/dashboard", icon: "⌂" },
    { label: "Projects", path: "/projects", icon: "▣" },
    { label: "Code Review", path: "/code-review", icon: "⌘" },
    { label: "Review History", path: "/review-history", icon: "◷" },
    { label: "Settings", path: "/settings", icon: "⚙" }
];

function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setMobileMenuOpen(false);
        navigate("/login", { replace: true });
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    return (
        <div className="app-shell min-h-screen w-full min-w-0 bg-slate-950 text-white">

            {/* Mobile Overlay */}
            {mobileMenuOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    className="fixed inset-0 z-40 bg-black/60 md:hidden"
                    onClick={closeMobileMenu}
                />
            )}

            {/* Sidebar */}
            <aside
                id="app-sidebar"
                className={`fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-slate-800 bg-slate-900 p-4 sm:p-5 transition-transform duration-200 md:translate-x-0 ${
                    mobileMenuOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                }`}
            >
                <div className="flex items-center justify-between gap-2">
                    <h1 className="text-lg font-bold text-violet-400 sm:text-xl">
                        CodeReview AI
                    </h1>

                    <button
                        type="button"
                        className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-800 md:hidden"
                        onClick={closeMobileMenu}
                        aria-label="Close menu"
                    >
                        ×
                    </button>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                    AI-powered Java Code Review
                </p>

                <nav className="mt-8 flex-1 space-y-2 overflow-y-auto">
                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={closeMobileMenu}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition sm:px-4 ${
                                    isActive
                                        ? "bg-violet-600 text-white"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                }`
                            }
                        >
                            <span className="w-5 shrink-0 text-center text-lg">
                                {item.icon}
                            </span>

                            <span className="truncate">{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* User Profile */}
                <div className="border-t border-slate-800 pt-4 sm:pt-5">
                    <div className="mb-4 flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-600 font-semibold sm:h-10 sm:w-10">
                            {(user?.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                                {user?.name || "User"}
                            </p>

                            <p className="truncate text-xs text-slate-400">
                                {user?.email || ""}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full rounded-lg border border-red-500/30 px-4 py-2.5 text-left text-sm text-red-400 transition hover:bg-red-500/10"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="min-h-screen min-w-0 w-full md:pl-64">

                {/* Header */}
                <header className="sticky top-0 z-30 flex h-14 min-w-0 items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/95 px-3 backdrop-blur sm:h-16 sm:px-5 md:px-8">

                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            className="shrink-0 rounded-lg border border-slate-700 px-3 py-2 text-slate-300 hover:bg-slate-800 md:hidden"
                            aria-label="Open navigation menu"
                            aria-controls="app-sidebar"
                            aria-expanded={mobileMenuOpen}
                        >
                            ☰
                        </button>

                        <span className="truncate text-xs font-medium text-slate-300 sm:text-sm">
                            AI Code Review Assistant
                        </span>
                    </div>

                    <span className="hidden max-w-48 truncate text-sm text-slate-400 sm:block">
                        Welcome, {user?.name || "User"}
                    </span>
                </header>

                {/* Responsive Page Container */}
                <main className="min-w-0 w-full p-3 sm:p-5 md:p-6 lg:p-8">
                    <div className="mx-auto w-full min-w-0 max-w-7xl">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}

export default AppLayout;
