import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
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
    { label: "Dashboard", path: "/dashboard", Icon: IconDashboard },
    { label: "Code Review", path: "/code-review", Icon: IconCode },
    { label: "Projects", path: "/projects", Icon: IconFolder },
    { label: "Review History", path: "/review-history", Icon: IconHistory },
    { label: "Settings", path: "/settings", Icon: IconSettings },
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

    const currentTitle = pageTitles[location.pathname] || "Workspace";

    const handleLogout = () => {
        logout();
        setMobileMenuOpen(false);
        navigate("/login", { replace: true });
    };

    const closeMobileMenu = () => setMobileMenuOpen(false);

    return (
        <div className="min-h-screen w-full bg-[#0B0D12] text-slate-100">
            {/* Mobile Backdrop */}
            {mobileMenuOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs md:hidden"
                    onClick={closeMobileMenu}
                />
            )}

            {/* Fixed Sidebar */}
            <aside
                id="app-sidebar"
                className={`fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-[#232A38] bg-[#0F1219] transition-transform duration-200 md:translate-x-0 ${
                    mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                {/* Brand Header */}
                <div className="flex h-16 items-center justify-between border-b border-[#232A38]/80 px-5">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6366F1] text-white shadow-lg shadow-indigo-500/25">
                            <BrandLogo className="h-4.5 w-4.5" />
                        </div>
                        <div className="leading-tight">
              <span className="text-sm font-bold tracking-tight text-white">
                CodePulse AI
              </span>
                            <span className="ml-1.5 rounded bg-[#1E2433] px-1.5 py-0.5 text-[10px] font-medium text-indigo-300">
                v2
              </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1A202E] hover:text-white md:hidden"
                        onClick={closeMobileMenu}
                        aria-label="Close menu"
                    >
                        <IconClose className="h-5 w-5" />
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Workspace
                    </p>
                    {navigation.map(({ label, path, Icon }) => (
                        <NavLink
                            key={path}
                            to={path}
                            onClick={closeMobileMenu}
                            className={({ isActive }) =>
                                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                                    isActive
                                        ? "bg-[#6366F1]/15 text-indigo-300 ring-1 ring-inset ring-[#6366F1]/30"
                                        : "text-slate-400 hover:bg-[#171C28] hover:text-slate-100"
                                }`
                            }
                        >
                            <Icon className="h-[18px] w-[18px] shrink-0" />
                            <span className="truncate">{label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* AI Engine Status Card */}
                <div className="mx-3 mb-3 rounded-xl border border-[#232A38] bg-[#121620] p-3">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
                        <span className="text-xs font-medium text-slate-200">
              Ollama Engine
            </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-slate-400 code-font">
                        qwen2.5-coder:7b
                    </p>
                </div>

                {/* User Footer */}
                <div className="border-t border-[#232A38] p-3">
                    <div className="flex items-center gap-3 rounded-lg px-2 py-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white">
                            {(user?.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-slate-100">
                                {user?.name || "Developer"}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                                {user?.email || ""}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Logout"
                            aria-label="Logout"
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                        >
                            <IconLogout className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Column */}
            <div className="min-h-screen w-full min-w-0 md:pl-64">
                {/* Sticky Top Header */}
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#232A38] bg-[#0B0D12]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            className="rounded-lg border border-[#232A38] bg-[#121620] p-2 text-slate-300 hover:bg-[#171C28] md:hidden"
                            aria-label="Open navigation menu"
                        >
                            <IconMenu className="h-4.5 w-4.5" />
                        </button>

                        <div className="flex items-center gap-2 text-sm min-w-0">
                            <span className="hidden text-slate-500 sm:inline">Workspace</span>
                            <span className="hidden text-slate-600 sm:inline">/</span>
                            <span className="truncate font-semibold text-white">
                {currentTitle}
              </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <button
                            type="button"
                            onClick={() => navigate("/review-history")}
                            className="hidden items-center gap-2 rounded-lg border border-[#232A38] bg-[#121620] px-3 py-1.5 text-xs text-slate-400 transition hover:border-[#333E54] hover:text-slate-200 sm:flex"
                        >
                            <IconSearch className="h-3.5 w-3.5" />
                            <span>Search reviews...</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/code-review")}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-3 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:bg-[#4F46E5] sm:px-3.5 sm:text-sm"
                        >
                            <IconPlus className="h-4 w-4" />
                            <span>New Review</span>
                        </button>
                    </div>
                </header>

                {/* Page Container */}
                <main className="min-w-0 w-full p-4 sm:p-6 lg:p-8">
                    <div className="mx-auto w-full max-w-7xl min-w-0">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}

export default AppLayout;