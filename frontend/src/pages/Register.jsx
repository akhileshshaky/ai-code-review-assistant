
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import api from "../services/api";
import PasswordInput from "../components/PasswordInput";
import { BrandLogo, IconAlert } from "../components/Icons";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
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
        setError("");

        const name = formData.name.trim();
        const email = formData.email.trim().toLowerCase();

        if (!name || !email || !formData.password) {
            setError("Please complete all required fields.");
            return;
        }

        if (formData.password.length < 8 || formData.password.length > 72) {
            setError("Password must contain 8 to 72 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.register({
                name,
                email,
                password: formData.password,
            });

            navigate("/login", {
                replace: true,
                state: {
                    registrationMessage:
                        response?.message ||
                        "Registration successful. Please login.",
                },
            });
        } catch (err) {
            setError(err.message || "Unable to create your account.");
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
                        Create your CodePulse AI account
                    </h1>

                    <p className="mt-1 text-xs text-slate-400">
                        Start reviewing code with AI-powered insights.
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
                    >
                        <IconAlert className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-slate-300">
                            Full Name
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Your full name"
                            autoComplete="name"
                            maxLength={100}
                            required
                            className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-[#6366F1]"
                        />
                    </div>

                    <div>
                        <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-slate-300">
                            Email Address
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            autoComplete="email"
                            maxLength={255}
                            required
                            className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-[#6366F1]"
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-slate-300">
                            Password
                        </label>
                        <PasswordInput
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="8 to 72 characters"
                            autoComplete="new-password"
                            minLength={8}
                            maxLength={72}
                            required
                            className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-[#6366F1]"
                        />
                    </div>

                    <div>
                        <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-medium text-slate-300">
                            Confirm Password
                        </label>
                        <PasswordInput
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Re-enter your password"
                            autoComplete="new-password"
                            required
                            className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-[#6366F1]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-[#6366F1] py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:bg-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Creating account..." : "Create Account"}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-slate-400">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
