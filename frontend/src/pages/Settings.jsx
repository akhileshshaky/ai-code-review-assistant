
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

    // Load the latest authenticated user profile.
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
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            active = false;
        };
    }, [updateUser]);

    // Keep the profile form synchronized with the authenticated user.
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
            // Backend UpdateProfileRequest accepts only name.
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

            // Backend invalidates previous JWT sessions.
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

    const tabs = [
        { id: "profile", label: "Profile", Icon: IconUser },
        { id: "security", label: "Security", Icon: IconLock },
        { id: "engine", label: "AI Engine", Icon: IconSparkles },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">
                    Settings
                </h1>

                <p className="mt-1 text-sm text-slate-400">
                    Manage your developer profile, password security, and AI engine configuration.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Sub Navigation */}
                <nav className="flex flex-row gap-1 overflow-x-auto lg:col-span-3 lg:flex-col">
                    {tabs.map(({ id, label, Icon }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setActiveTab(id)}
                            className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                                activeTab === id
                                    ? "bg-[#6366F1]/15 text-indigo-300 ring-1 ring-inset ring-[#6366F1]/30"
                                    : "text-slate-400 hover:bg-[#121620] hover:text-slate-200"
                            }`}
                        >
                            <Icon className="h-4 w-4" />
                            <span>{label}</span>
                        </button>
                    ))}
                </nav>

                {/* Main Content */}
                <div className="lg:col-span-9">
                    {activeTab === "profile" && (
                        <form
                            onSubmit={handleProfileSubmit}
                            className="rounded-2xl border border-[#232A38] bg-[#121620] p-6"
                        >
                            <div className="border-b border-[#232A38] pb-4">
                                <h2 className="text-base font-semibold text-white">
                                    Profile Information
                                </h2>

                                <p className="mt-1 text-xs text-slate-400">
                                    Member since {loading ? "…" : formattedDate}
                                </p>
                            </div>

                            {profileError && (
                                <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                                    <IconAlert className="h-4 w-4 shrink-0" />
                                    <span>{profileError}</span>
                                </div>
                            )}

                            {profileMessage && (
                                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
                                    <IconCheck className="h-4 w-4 shrink-0" />
                                    <span>{profileMessage}</span>
                                </div>
                            )}

                            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="profileName"
                                        className="mb-1.5 block text-xs font-medium text-slate-300"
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
                                        className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-[#6366F1] disabled:opacity-50"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="profileEmail"
                                        className="mb-1.5 block text-xs font-medium text-slate-300"
                                    >
                                        Email Address
                                    </label>

                                    <input
                                        id="profileEmail"
                                        type="email"
                                        value={profile.email}
                                        readOnly
                                        disabled={loading}
                                        className="w-full cursor-not-allowed rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-slate-400 outline-none disabled:opacity-70"
                                    />

                                    <p className="mt-1.5 text-[11px] text-slate-500">
                                        Email address cannot be changed.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end border-t border-[#232A38] pt-4">
                                <button
                                    type="submit"
                                    disabled={
                                        savingProfile ||
                                        loading ||
                                        !profileLoaded
                                    }
                                    className="rounded-lg bg-[#6366F1] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:bg-[#4F46E5] disabled:opacity-60"
                                >
                                    {savingProfile
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    )}

                    {activeTab === "security" && (
                        <form
                            onSubmit={handlePasswordSubmit}
                            className="rounded-2xl border border-[#232A38] bg-[#121620] p-6"
                        >
                            <div className="border-b border-[#232A38] pb-4">
                                <h2 className="text-base font-semibold text-white">
                                    Change Password
                                </h2>

                                <p className="mt-1 text-xs text-slate-400">
                                    Updating your password invalidates active JWT sessions and signs you out.
                                </p>
                            </div>

                            {passwordError && (
                                <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                                    <IconAlert className="h-4 w-4 shrink-0" />
                                    <span>{passwordError}</span>
                                </div>
                            )}

                            {passwordMessage && (
                                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
                                    <IconCheck className="h-4 w-4 shrink-0" />
                                    <span>{passwordMessage}</span>
                                </div>
                            )}

                            <div className="mt-5 max-w-md space-y-4">
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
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
                                        className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-[#6366F1]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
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
                                        placeholder="At least 8 characters"
                                        autoComplete="new-password"
                                        required
                                        minLength={8}
                                        maxLength={72}
                                        className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-[#6366F1]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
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
                                        className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-[#6366F1]"
                                    />
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end border-t border-[#232A38] pt-4">
                                <button
                                    type="submit"
                                    disabled={changingPassword}
                                    className="rounded-lg bg-[#6366F1] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:bg-[#4F46E5] disabled:opacity-60"
                                >
                                    {changingPassword
                                        ? "Updating..."
                                        : "Update Password"}
                                </button>
                            </div>
                        </form>
                    )}

                    {activeTab === "engine" && (
                        <div className="space-y-5 rounded-2xl border border-[#232A38] bg-[#121620] p-6">
                            <div className="border-b border-[#232A38] pb-4">
                                <h2 className="text-base font-semibold text-white">
                                    AI Review Engine Configuration
                                </h2>

                                <p className="mt-1 text-xs text-slate-400">
                                    Active backend analyzer settings from{" "}
                                    <span className="code-font text-slate-300">
                                        application.properties
                                    </span>.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="rounded-xl border border-[#232A38] bg-[#0F1219] p-4">
                                    <p className="text-[11px] uppercase tracking-wider text-slate-500">
                                        Active Model
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-white code-font">
                                        qwen2.5-coder:7b
                                    </p>
                                </div>

                                <div className="rounded-xl border border-[#232A38] bg-[#0F1219] p-4">
                                    <p className="text-[11px] uppercase tracking-wider text-slate-500">
                                        Endpoint
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-white code-font">
                                        localhost:11434
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Enabled Analysis Categories
                                </p>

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
                                        className="flex items-center justify-between rounded-xl border border-[#232A38] bg-[#0F1219] px-4 py-3"
                                    >
                                        <div>
                                            <p className="text-sm font-medium text-white">
                                                {title}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {description}
                                            </p>
                                        </div>

                                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                                            Active
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Settings;
