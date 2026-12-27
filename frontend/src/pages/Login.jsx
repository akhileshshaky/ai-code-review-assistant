
import { useState } from "react";
import {
    Link,
    useLocation,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";
import { BrandLogo, IconAlert } from "../components/Icons";
import api from "../services/api";

function Login() {
    const { login } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const registrationMessage =
        location.state?.registrationMessage || "";

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        setFormData((previous) => ({
            ...previous,
            [event.target.name]: event.target.value,
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setLoading(true);
        setError("");

        if (
            !formData.email.trim() ||
            !formData.password
        ) {
            setError("Email and password are required.");
            setLoading(false);
            return;
        }

        try {
            const data = await api.login({
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
            });

            if (!data?.token) {
                throw new Error(
                    "Login response did not contain an authentication token."
                );
            }

            login(data);

            const destination =
                location.state?.from?.pathname || "/dashboard";

            navigate(destination, {
                replace: true,
            });
        } catch (err) {
            setError(
                err.message ||
                "Unable to sign in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-subtle-grid flex min-h-screen w-full items-center justify-center bg-[#0B0D12] px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-[#232A38] bg-[#121620] p-7 shadow-2xl shadow-black/50 sm:p-8">

                <div className="flex flex-col items-center text-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6366F1] text-white shadow-lg shadow-indigo-500/30">
                        <BrandLogo className="h-6 w-6" />
                    </div>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-white">
                        Sign in to CodePulse AI
                    </h1>

                    <p className="mt-1 text-xs text-slate-400">
                        AI-powered code reviews, security insights, and project analytics.
                    </p>
                </div>

                {registrationMessage && (
                    <div
                        role="status"
                        className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300"
                    >
                        {registrationMessage}
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
                    >
                        <IconAlert className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="mt-6 space-y-4"
                >
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                            className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-[#6366F1]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                            Password
                        </label>

                        <PasswordInput
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                            className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-[#6366F1]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-[#6366F1] py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:bg-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-slate-400">
                    Don&apos;t have an account?{" "}
                    <Link
                        to="/register"
                        className="font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                        Create one
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Login;
