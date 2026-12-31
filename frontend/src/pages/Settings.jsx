import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";
import {
    IconAlert,
    IconCheck,
    IconLock,
    IconSparkles,
    IconUser,
} from "../components/Icons";

const tabs = [
    {
        id: "profile",
        label: "Profile",
        description: "Personal information",
        Icon: IconUser,
    },
    {
        id: "security",
        label: "Security",
        description: "Password and account security",
        Icon: IconLock,
    },
    {
        id: "engine",
        label: "AI Engine",
        description: "Analyzer configuration",
        Icon: IconSparkles,
    },
];

function Settings() {
    const { updateUser, logout, user } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("profile");

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        createdAt: "",
    });

    const [password, setPassword] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [loading, setLoading] = useState(true);
    const [profileLoaded, setProfileLoaded] = useState(false);
    const [savingProfile, setSavingProfile] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadProfile() {
            setLoading(true);
            setProfileError("");

            try {
                const data = await api.getCurrentUser();

                if (!active) return;

                setProfile({
                    name: data?.name || "",
                    email: data?.email || "",
                    createdAt: data?.createdAt || "",
                });

                updateUser(data);
                setProfileLoaded(true);
            } catch (err) {
                if (!active) return;

                setProfileError(
                    err.message || "Failed to load profile."
                );
            } finally {
                if (active) setLoading(false);
            }
        }

        loadProfile();

        return () => {
            active = false;
        };
    }, [updateUser]);

    useEffect(() => {
        if (profileLoaded || !user) return;

        setProfile((previous) => ({
            ...previous,
            name: previous.name || user.name || "",
            email: previous.email || user.email || "",
        }));
    }, [user, profileLoaded]);

    const handleProfileSubmit = async (event) => {
        event.preventDefault();

        setProfileMessage("");
        setProfileError("");

        const trimmedName = profile.name.trim();

        if (!trimmedName) {
            setProfileError("Name cannot be empty.");
            return;
        }

        if (trimmedName.length > 100) {
            setProfileError("Name cannot exceed 100 characters.");
            return;
        }

        setSavingProfile(true);

        try {
            const data = await api.updateProfile({
                name: trimmedName,
            });

            updateUser(data);

            setProfile((previous) => ({
                ...previous,
                name: data?.name || trimmedName,
                email: data?.email || previous.email,
                createdAt: data?.createdAt || previous.createdAt,
            }));

            setProfileMessage("Profile updated successfully.");
        } catch (err) {
            setProfileError(
                err.message || "Failed to update profile."
            );
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();

        setPasswordError("");
        setPasswordMessage("");

        if (
            password.newPassword.length < 8 ||
            password.newPassword.length > 72
        ) {
            setPasswordError(
                "New password must contain 8 to 72 characters."
            );
            return;
        }

        if (
            password.newPassword !== password.confirmPassword
        ) {
            setPasswordError(
                "New password and confirmation do not match."
            );
            return;
        }

        if (
            password.currentPassword === password.newPassword
        ) {
            setPasswordError(
                "New password must be different from your current password."
            );
            return;
        }

        setChangingPassword(true);

        try {
            await api.changePassword({
                currentPassword: password.currentPassword,
                newPassword: password.newPassword,
            });

            setPasswordMessage(
                "Password changed successfully. Please log in again."
            );

            setPassword({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });

            logout();
            navigate("/login", { replace: true });
        } catch (err) {
            setPasswordError(
                err.message || "Failed to change password."
            );
        } finally {
            setChangingPassword(false);
        }
    };

    const formattedDate = profile.createdAt
        ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        })
        : "—";

    const currentTab = tabs.find(
        (tab) => tab.id === activeTab
    );

    return (
        <div className="mx-auto w-full max-w-[1200px] space-y-7 pb-10">

            {/* Page Header */}
            <div className="flex flex-col gap-4 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                        <span>Workspace</span>
                        <span>/</span>
                        <span className="text-slate-300">Settings</span>
                    </div>

                    <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                        Settings
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                        Manage your account, security preferences and
                        AI code review engine configuration.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start rounded-lg border border-emerald-500/20 bg-emerald-500/[0.07] px-3 py-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                    <span className="text-xs font-medium text-emerald-300">
                        Account active
                    </span>
                </div>
            </div>

            {/* Settings Layout */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[245px_minmax(0,1fr)]">

                {/* Sidebar Navigation */}
                <aside className="h-fit rounded-xl border border-white/[0.07] bg-[#10141D] p-3">
                    <div className="px-3 pb-3 pt-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                            Preferences
                        </p>
                    </div>

                    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
                        {tabs.map(({ id, label, description, Icon }) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => setActiveTab(id)}
                                className={`group flex min-w-0 shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-left transition-all lg:w-full ${
                                    activeTab === id
                                        ? "border border-indigo-500/20 bg-indigo-500/[0.11] text-white"
                                        : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                                }`}
                            >
                                <span
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                                        activeTab === id
                                            ? "bg-indigo-500/15 text-indigo-300"
                                            : "bg-white/[0.04] text-slate-500 group-hover:text-slate-300"
                                    }`}
                                >
                                    <Icon className="h-[17px] w-[17px]" />
                                </span>

                                <span className="min-w-0">
                                    <span className="block text-sm font-medium">
                                        {label}
                                    </span>
                                    <span className="mt-0.5 hidden text-[10px] text-slate-500 lg:block">
                                        {description}
                                    </span>
                                </span>

                                {activeTab === id && (
                                    <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-indigo-400 lg:block" />
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="mt-4 hidden border-t border-white/[0.06] px-3 pb-2 pt-4 lg:block">
                        <p className="text-[10px] leading-5 text-slate-600">
                            Account settings are securely managed
                            through your authenticated session.
                        </p>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="min-w-0">

                    {/* Section Heading */}
                    <div className="mb-4 flex items-center gap-3">
                        {currentTab && (
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10 text-indigo-300">
                                <currentTab.Icon className="h-[17px] w-[17px]" />
                            </div>
                        )}

                        <div>
                            <h2 className="text-base font-semibold text-white">
                                {currentTab?.label}
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {currentTab?.description}
                            </p>
                        </div>
                    </div>

                    {/* PROFILE TAB */}
                    {activeTab === "profile" && (
                        <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#10141D]">

                            <div className="border-b border-white/[0.07] px-5 py-5 sm:px-6">
                                <h3 className="text-sm font-semibold text-white">
                                    Profile Information
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Update the personal information associated
                                    with your account.
                                </p>
                            </div>

                            <form onSubmit={handleProfileSubmit}>
                                <div className="px-5 py-6 sm:px-6">

                                    {/* Avatar */}
                                    <div className="mb-7 flex items-center gap-4">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/20 to-violet-500/10 text-xl font-semibold text-indigo-200">
                                            {profile.name
                                                ? profile.name.charAt(0).toUpperCase()
                                                : "U"}
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium text-white">
                                                {profile.name || "Your profile"}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                CodePulse AI account
                                            </p>
                                        </div>
                                    </div>

                                    {profileError && (
                                        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-xs text-red-300">
                                            <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
                                            <span>{profileError}</span>
                                        </div>
                                    )}

                                    {profileMessage && (
                                        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.07] px-4 py-3 text-xs text-emerald-300">
                                            <IconCheck className="mt-0.5 h-4 w-4 shrink-0" />
                                            <span>{profileMessage}</span>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                        <div>
                                            <label
                                                htmlFor="profileName"
                                                className="mb-2 block text-xs font-medium text-slate-300"
                                            >
                                                Full Name
                                            </label>

                                            <input
                                                id="profileName"
                                                type="text"
                                                value={profile.name}
                                                onChange={(event) => {
                                                    setProfile((previous) => ({
                                                        ...previous,
                                                        name: event.target.value,
                                                    }));
                                                    setProfileMessage("");
                                                    setProfileError("");
                                                }}
                                                disabled={loading || !profileLoaded}
                                                maxLength={100}
                                                required
                                                placeholder="Enter your full name"
                                                className="w-full rounded-lg border border-white/[0.09] bg-[#0B0F16] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/[0.15] focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="profileEmail"
                                                className="mb-2 block text-xs font-medium text-slate-300"
                                            >
                                                Email Address
                                            </label>

                                            <input
                                                id="profileEmail"
                                                type="email"
                                                value={profile.email}
                                                readOnly
                                                disabled={loading}
                                                className="w-full cursor-not-allowed rounded-lg border border-white/[0.07] bg-[#0B0F16] px-3.5 py-3 text-sm text-slate-500 outline-none disabled:opacity-70"
                                            />

                                            <p className="mt-2 text-[11px] text-slate-600">
                                                Email address cannot be changed.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-6 rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                                        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                                            Member since
                                        </p>
                                        <p className="mt-1 text-sm text-slate-300">
                                            {loading ? "Loading..." : formattedDate}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] bg-white/[0.015] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                    <p className="text-[11px] text-slate-600">
                                        Changes are saved to your account.
                                    </p>

                                    <button
                                        type="submit"
                                        disabled={
                                            savingProfile ||
                                            loading ||
                                            !profileLoaded
                                        }
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-400/20 bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/10 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {savingProfile ? (
                                            <>
                                                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                Saving...
                                            </>
                                        ) : (
                                            "Save Changes"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* SECURITY TAB */}
                    {activeTab === "security" && (
                        <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#10141D]">

                            <div className="border-b border-white/[0.07] px-5 py-5 sm:px-6">
                                <h3 className="text-sm font-semibold text-white">
                                    Change Password
                                </h3>
                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                    Update your password to keep your account secure.
                                </p>
                            </div>

                            <form onSubmit={handlePasswordSubmit}>
                                <div className="max-w-xl space-y-5 px-5 py-6 sm:px-6">

                                    <div className="rounded-lg border border-amber-500/15 bg-amber-500/[0.05] px-4 py-3">
                                        <div className="flex items-start gap-3">
                                            <IconAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                                            <p className="text-xs leading-5 text-amber-200/80">
                                                Updating your password invalidates
                                                active JWT sessions. You will be
                                                signed out and asked to log in again.
                                            </p>
                                        </div>
                                    </div>

                                    {passwordError && (
                                        <div className="flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-xs text-red-300">
                                            <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
                                            <span>{passwordError}</span>
                                        </div>
                                    )}

                                    {passwordMessage && (
                                        <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.07] px-4 py-3 text-xs text-emerald-300">
                                            <IconCheck className="mt-0.5 h-4 w-4 shrink-0" />
                                            <span>{passwordMessage}</span>
                                        </div>
                                    )}

                                    <div>
                                        <label className="mb-2 block text-xs font-medium text-slate-300">
                                            Current Password
                                        </label>

                                        <PasswordInput
                                            id="currentPassword"
                                            name="currentPassword"
                                            value={password.currentPassword}
                                            onChange={(event) =>
                                                setPassword((previous) => ({
                                                    ...previous,
                                                    currentPassword: event.target.value,
                                                }))
                                            }
                                            placeholder="Enter current password"
                                            autoComplete="current-password"
                                            required
                                            className="w-full rounded-lg border border-white/[0.09] bg-[#0B0F16] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-medium text-slate-300">
                                            New Password
                                        </label>

                                        <PasswordInput
                                            id="newPassword"
                                            name="newPassword"
                                            value={password.newPassword}
                                            onChange={(event) =>
                                                setPassword((previous) => ({
                                                    ...previous,
                                                    newPassword: event.target.value,
                                                }))
                                            }
                                            placeholder="Enter new password"
                                            autoComplete="new-password"
                                            required
                                            minLength={8}
                                            maxLength={72}
                                            className="w-full rounded-lg border border-white/[0.09] bg-[#0B0F16] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10"
                                        />

                                        <p className="mt-2 text-[11px] text-slate-600">
                                            Password must contain 8 to 72 characters.
                                        </p>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-medium text-slate-300">
                                            Confirm New Password
                                        </label>

                                        <PasswordInput
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            value={password.confirmPassword}
                                            onChange={(event) =>
                                                setPassword((previous) => ({
                                                    ...previous,
                                                    confirmPassword: event.target.value,
                                                }))
                                            }
                                            placeholder="Re-enter new password"
                                            autoComplete="new-password"
                                            required
                                            minLength={8}
                                            maxLength={72}
                                            className="w-full rounded-lg border border-white/[0.09] bg-[#0B0F16] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end border-t border-white/[0.07] bg-white/[0.015] px-5 py-4 sm:px-6">
                                    <button
                                        type="submit"
                                        disabled={changingPassword}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-400/20 bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/10 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {changingPassword ? (
                                            <>
                                                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                Updating...
                                            </>
                                        ) : (
                                            "Update Password"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* AI ENGINE TAB */}
                    {activeTab === "engine" && (
                        <div className="space-y-5">

                            <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#10141D]">
                                <div className="border-b border-white/[0.07] px-5 py-5 sm:px-6">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-300">
                                            <IconSparkles className="h-[17px] w-[17px]" />
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-semibold text-white">
                                                AI Review Engine
                                            </h3>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Current analyzer configuration
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">

                                    <div className="rounded-lg border border-white/[0.07] bg-[#0B0F16] p-4">
                                        <div className="mb-3 flex items-center justify-between">
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">
                                                Active Model
                                            </p>
                                            <IconSparkles className="h-4 w-4 text-violet-400" />
                                        </div>

                                        <p className="code-font text-sm font-semibold text-white">
                                            qwen2.5-coder:7b
                                        </p>

                                        <p className="mt-2 text-[11px] text-slate-600">
                                            Code analysis language model
                                        </p>
                                    </div>

                                    <div className="rounded-lg border border-white/[0.07] bg-[#0B0F16] p-4">
                                        <div className="mb-3 flex items-center justify-between">
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">
                                                Endpoint
                                            </p>
                                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                        </div>

                                        <p className="code-font break-all text-sm font-semibold text-white">
                                            localhost:11434
                                        </p>

                                        <p className="mt-2 text-[11px] text-slate-600">
                                            Local model service endpoint
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#10141D]">
                                <div className="border-b border-white/[0.07] px-5 py-5 sm:px-6">
                                    <h3 className="text-sm font-semibold text-white">
                                        Analysis Capabilities
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Categories shown in the current engine configuration.
                                    </p>
                                </div>

                                <div className="space-y-2 p-4 sm:p-5">
                                    {[
                                        [
                                            "Bugs & Runtime Errors",
                                            "Detects null checks, logic bugs, and crash risks",
                                        ],
                                        [
                                            "Security Vulnerabilities",
                                            "Flags injection risks, weak auth checks, and leaks",
                                        ],
                                        [
                                            "Performance Issues",
                                            "Spots unnecessary loops, memory waste, and slow patterns",
                                        ],
                                        [
                                            "Code Quality & Maintainability",
                                            "Suggests clean refactors and naming improvements",
                                        ],
                                    ].map(([title, description]) => (
                                        <div
                                            key={title}
                                            className="flex flex-col gap-3 rounded-lg border border-white/[0.06] bg-[#0B0F16] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="flex items-start gap-3">
                                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />

                                                <div>
                                                    <p className="text-xs font-medium text-slate-200">
                                                        {title}
                                                    </p>
                                                    <p className="mt-1 text-[11px] leading-5 text-slate-500">
                                                        {description}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="w-fit rounded-md border border-emerald-500/20 bg-emerald-500/[0.07] px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                                                Active
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-lg border border-amber-500/15 bg-amber-500/[0.04] px-4 py-3">
                                <IconAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                                <p className="text-[11px] leading-5 text-slate-400">
                                    These values are displayed configuration
                                    information. They are not editable from
                                    this screen.
                                </p>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default Settings;