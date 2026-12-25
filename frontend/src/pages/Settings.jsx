
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import PasswordInput from "../components/PasswordInput";

const inputClass =
    "block min-h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none transition focus:border-violet-500 sm:px-4 sm:text-base";

const readOnlyInputClass =
    "block min-h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-3 text-sm text-slate-400 outline-none sm:px-4 sm:text-base";

const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

const buttonClass =
    "inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-base";

function Settings() {
    const { user, updateUser, logout } = useAuth();
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        name: user?.name || "",
        email: user?.email || "",
        createdAt: "",
    });

    const [password, setPassword] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");
    const [passwordError, setPasswordError] = useState("");

    useEffect(() => {
        let active = true;

        const loadProfile = async () => {
            try {
                setLoading(true);

                const data = await api.getCurrentUser();

                if (!active) return;

                setProfile({
                    name: data.name || "",
                    email: data.email || "",
                    createdAt: data.createdAt || "",
                });

                updateUser(data);
            } catch (error) {
                if (active) {
                    setProfileError(error.message);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadProfile();

        return () => {
            active = false;
        };
    }, []);

    const handleProfileChange = (event) => {
        setProfile((previous) => ({
            ...previous,
            [event.target.name]: event.target.value,
        }));
    };

    const handlePasswordChange = (event) => {
        setPassword((previous) => ({
            ...previous,
            [event.target.name]: event.target.value,
        }));
    };

    const handleProfileSubmit = async (event) => {
        event.preventDefault();

        setProfileMessage("");
        setProfileError("");

        const trimmedName = profile.name.trim();

        if (!trimmedName) {
            setProfileError("Name is required.");
            return;
        }

        if (trimmedName.length > 100) {
            setProfileError("Name cannot exceed 100 characters.");
            return;
        }

        try {
            setSavingProfile(true);

            const data = await api.updateProfile({
                name: trimmedName,
            });

            setProfile((previous) => ({
                ...previous,
                name: data.name,
                email: data.email,
                createdAt: data.createdAt,
            }));

            updateUser(data);
            setProfileMessage("Profile updated successfully.");
        } catch (error) {
            setProfileError(error.message);
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();

        setPasswordError("");

        if (
            !password.currentPassword ||
            !password.newPassword ||
            !password.confirmPassword
        ) {
            setPasswordError("All password fields are required.");
            return;
        }

        if (password.newPassword.length < 8) {
            setPasswordError(
                "New password must contain at least 8 characters."
            );
            return;
        }

        if (password.newPassword.length > 72) {
            setPasswordError(
                "New password cannot exceed 72 characters."
            );
            return;
        }

        if (password.newPassword !== password.confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        if (password.currentPassword === password.newPassword) {
            setPasswordError(
                "New password must be different from current password."
            );
            return;
        }

        try {
            setChangingPassword(true);

            const data = await api.changePassword({
                currentPassword: password.currentPassword,
                newPassword: password.newPassword,
            });

            logout();

            navigate("/login", {
                replace: true,
                state: {
                    message:
                        data?.message ||
                        "Password changed successfully. Please login again.",
                },
            });
        } catch (error) {
            setPasswordError(error.message);
        } finally {
            setChangingPassword(false);
        }
    };

    const formattedDate = profile.createdAt
        ? new Date(profile.createdAt).toLocaleDateString()
        : "Not available";

    if (loading) {
        return (
            <div className="flex min-h-64 w-full items-center justify-center px-4 text-center text-sm text-slate-400 sm:text-base">
                Loading account settings...
            </div>
        );
    }

    return (
        <div className="mx-auto w-full min-w-0 max-w-5xl space-y-6 sm:space-y-8">
            <section className="min-w-0">
                <p className="text-xs font-semibold tracking-wider text-violet-400 sm:text-sm">
                    ACCOUNT MANAGEMENT
                </p>

                <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
                    Settings
                </h1>

                <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">
                    Manage your profile and account security.
                </p>
            </section>

            <section className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6 md:p-8">
                <div className="mb-5 sm:mb-6">
                    <h2 className="text-lg font-semibold text-white sm:text-xl">
                        Profile Information
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-slate-400">
                        Update your personal account information.
                    </p>
                </div>

                {profileError && (
                    <p
                        role="alert"
                        className="mb-5 break-words rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
                    >
                        {profileError}
                    </p>
                )}

                {profileMessage && (
                    <p
                        role="status"
                        className="mb-5 break-words rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400"
                    >
                        {profileMessage}
                    </p>
                )}

                <form onSubmit={handleProfileSubmit} className="space-y-5">
                    <div className="min-w-0">
                        <label htmlFor="name" className={labelClass}>
                            Full Name
                        </label>

                        <input
                            id="name"
                            type="text"
                            name="name"
                            value={profile.name}
                            onChange={handleProfileChange}
                            maxLength={100}
                            required
                            placeholder="Enter your name"
                            className={inputClass}
                        />
                    </div>

                    <div className="min-w-0">
                        <label htmlFor="email" className={labelClass}>
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            value={profile.email}
                            readOnly
                            className={`${readOnlyInputClass} cursor-not-allowed`}
                        />

                        <p className="mt-2 text-xs leading-5 text-slate-500">
                            Email address cannot currently be changed.
                        </p>
                    </div>

                    <div className="min-w-0">
                        <label className={labelClass}>
                            Account Created
                        </label>

                        <input
                            type="text"
                            value={formattedDate}
                            readOnly
                            className={`${readOnlyInputClass} cursor-not-allowed`}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={savingProfile}
                        className={buttonClass}
                    >
                        {savingProfile ? "Saving..." : "Save Changes"}
                    </button>
                </form>
            </section>

            <section className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6 md:p-8">
                <div className="mb-5 sm:mb-6">
                    <h2 className="text-lg font-semibold text-white sm:text-xl">
                        Change Password
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-slate-400">
                        Update your password to keep your account secure.
                    </p>
                </div>

                {passwordError && (
                    <p
                        role="alert"
                        className="mb-5 break-words rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
                    >
                        {passwordError}
                    </p>
                )}

                <form onSubmit={handlePasswordSubmit} className="space-y-5">
                    <div className="min-w-0">
                        <label
                            htmlFor="currentPassword"
                            className={labelClass}
                        >
                            Current Password
                        </label>

                        <PasswordInput
                            id="currentPassword"
                            name="currentPassword"
                            value={password.currentPassword}
                            onChange={handlePasswordChange}
                            autoComplete="current-password"
                            required
                            placeholder="Enter current password"
                            className={inputClass}
                        />
                    </div>

                    <div className="min-w-0">
                        <label htmlFor="newPassword" className={labelClass}>
                            New Password
                        </label>

                        <PasswordInput
                            id="newPassword"
                            name="newPassword"
                            value={password.newPassword}
                            onChange={handlePasswordChange}
                            autoComplete="new-password"
                            minLength={8}
                            maxLength={72}
                            required
                            placeholder="Enter new password"
                            className={inputClass}
                        />
                    </div>

                    <div className="min-w-0">
                        <label
                            htmlFor="confirmPassword"
                            className={labelClass}
                        >
                            Confirm New Password
                        </label>

                        <PasswordInput
                            id="confirmPassword"
                            name="confirmPassword"
                            value={password.confirmPassword}
                            onChange={handlePasswordChange}
                            autoComplete="new-password"
                            required
                            placeholder="Confirm new password"
                            className={inputClass}
                        />
                    </div>

                    <p className="text-xs leading-5 text-slate-500">
                        Password must contain 8 to 72 characters.
                        You will need to log in again after changing it.
                    </p>

                    <button
                        type="submit"
                        disabled={changingPassword}
                        className={buttonClass}
                    >
                        {changingPassword
                            ? "Updating Password..."
                            : "Update Password"}
                    </button>
                </form>
            </section>
        </div>
    );
}

export default Settings;
