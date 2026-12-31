
import { useState } from "react";
import {
    NavLink,
    Outlet,
    useLocation,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import {
    BrandLogo,
    IconClose,
    IconCode,
    IconDashboard,
    IconFolder,
    IconHistory,
    IconLogout,
    IconMenu,
    IconPlus,
    IconSearch,
    IconSettings,
} from "./Icons";

const navigation = [
    {
        label: "Dashboard",
        path: "/dashboard",
        Icon: IconDashboard,
    },
    {
        label: "Code Review",
        path: "/code-review",
        Icon: IconCode,
    },
    {
        label: "Projects",
        path: "/projects",
        Icon: IconFolder,
    },
    {
        label: "Review History",
        path: "/review-history",
        Icon: IconHistory,
    },
    {
        label: "Settings",
        path: "/settings",
        Icon: IconSettings,
    },
];

const pageTitles = {
    "/dashboard": "Dashboard",
    "/code-review": "Code Review",
    "/projects": "Projects",
    "/review-history": "Review History",
    "/settings": "Settings",
};

function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const currentTitle =
        pageTitles[location.pathname] || "Workspace";

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    const handleLogout = () => {
        logout();
        closeMobileMenu();
        navigate("/login", { replace: true });
    };

    const userInitial = (user?.name || "U")
        .trim()
        .charAt(0)
        .toUpperCase();

    return (
        <div className="cp-shell min-h-screen w-full text-slate-100">

            {/* Mobile Sidebar Backdrop */}
            {mobileMenuOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
                    onClick={closeMobileMenu}
                />
            )}

            {/* Sidebar */}
            <aside
                id="app-sidebar"
                className={`cp-sidebar fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r transition-transform duration-200 md:translate-x-0 ${
                    mobileMenuOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                }`}
            >

                {/* Brand */}
                <div className="cp-brand flex h-[72px] shrink-0 items-center justify-between border-b px-5">

                    <button
                        type="button"
                        onClick={() => {
                            navigate("/dashboard");
                            closeMobileMenu();
                        }}
                        className="flex items-center gap-3 text-left"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
                            <BrandLogo className="h-5 w-5" />
                        </div>

                        <div className="leading-tight">
                            <div className="flex items-center gap-2">
                                <span className="text-[14px] font-bold tracking-tight text-white">
                                    CodePulse AI
                                </span>

                                <span className="rounded-md border border-indigo-400/20 bg-indigo-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-300">
                                    v2
                                </span>
                            </div>

                            <p className="mt-1 text-[10px] font-medium tracking-wide text-slate-500">
                                DEVELOPER WORKSPACE
                            </p>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={closeMobileMenu}
                        aria-label="Close menu"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white md:hidden"
                    >
                        <IconClose className="h-5 w-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">

                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                        Workspace
                    </p>

                    {navigation.map(({ label, path, Icon }) => (
                        <NavLink
                            key={path}
                            to={path}
                            onClick={closeMobileMenu}
                            className={({ isActive }) =>
                                `cp-nav-link group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all ${
                                    isActive
                                        ? "cp-nav-active bg-indigo-500/10 text-indigo-300"
                                        : "text-slate-400 hover:bg-white/[0.045] hover:text-slate-100"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <Icon
                                        className={`h-[18px] w-[18px] shrink-0 ${
                                            isActive
                                                ? "text-indigo-300"
                                                : "text-slate-500 group-hover:text-slate-300"
                                        }`}
                                    />

                                    <span className="flex-1 truncate">
                                        {label}
                                    </span>

                                    {isActive && (
                                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.7)]" />
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}

                    {/* Engine Section */}
                    <div className="px-3 pt-8">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                            System
                        </p>
                    </div>

                    <div className="cp-engine-card mt-3 rounded-xl border border-[#283247] p-3.5">

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                                </span>

                                <span className="text-xs font-semibold text-slate-200">
                                    Ollama Engine
                                </span>
                            </div>

                            <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-400">
                                LOCAL
                            </span>
                        </div>

                        <p className="code-font mt-2 truncate text-[10px] text-slate-400">
                            qwen2.5-coder:7b
                        </p>

                        <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-800">
                            <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300" />
                        </div>
                    </div>
                </nav>

                {/* User Profile Footer */}
                <div className="shrink-0 border-t border-[#232A38] p-3">

                    <div className="flex items-center gap-3 rounded-xl border border-transparent px-2 py-3 transition hover:border-[#283247] hover:bg-white/[0.025]">

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-md shadow-indigo-500/10">
                            {userInitial}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-slate-200">
                                {user?.name || "Developer"}
                            </p>

                            <p className="mt-1 truncate text-[10px] text-slate-500">
                                {user?.email || ""}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Logout"
                            aria-label="Logout"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                        >
                            <IconLogout className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Application */}
            <div className="min-h-screen min-w-0 w-full md:pl-64">

                {/* Topbar */}
                <header className="cp-topbar sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b px-4 backdrop-blur-xl sm:px-6 lg:px-8">

                    {/* Page Breadcrumb */}
                    <div className="flex min-w-0 items-center gap-3">

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Open navigation menu"
                            aria-expanded={mobileMenuOpen}
                            aria-controls="app-sidebar"
                            className="rounded-lg border border-[#293246] bg-[#141a25] p-2 text-slate-300 transition hover:border-[#46536a] hover:bg-[#1a2231] md:hidden"
                        >
                            <IconMenu className="h-4 w-4" />
                        </button>

                        <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[11px] text-slate-500">
                                <span className="hidden sm:inline">
                                    Workspace
                                </span>

                                <span className="hidden text-slate-700 sm:inline">
                                    /
                                </span>

                                <span className="truncate font-medium text-slate-300">
                                    {currentTitle}
                                </span>
                            </div>

                            <p className="mt-1 hidden text-[10px] text-slate-600 sm:block">
                                Code intelligence workspace
                            </p>
                        </div>
                    </div>

                    {/* Topbar Actions */}
                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">

                        {/* Review History Navigation */}
                        <button
                            type="button"
                            onClick={() => navigate("/review-history")}
                            aria-label="Open review history"
                            className="cp-search-trigger hidden items-center gap-2 rounded-lg border border-[#293246] bg-[#111722] px-3 py-2 text-xs text-slate-400 transition hover:border-[#46536a] hover:text-slate-200 sm:flex"
                        >
                            <IconSearch className="h-3.5 w-3.5" />

                            <span>
                                Search reviews...
                            </span>

                            <kbd className="ml-3 rounded border border-[#303a4d] bg-[#1a2230] px-1.5 py-0.5 text-[9px] text-slate-500">
                                ↵
                            </kbd>
                        </button>

                        {/* New Review */}
                        <button
                            type="button"
                            onClick={() => navigate("/code-review")}
                            className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/30 bg-indigo-500 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/15 transition hover:border-indigo-300/50 hover:bg-indigo-600 sm:px-4 sm:text-sm"
                        >
                            <IconPlus className="h-4 w-4" />

                            <span>
                                New Review
                            </span>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="cp-content min-w-0 w-full px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">

                    <div className="mx-auto min-w-0 w-full max-w-[1440px]">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}

export default AppLayout;
