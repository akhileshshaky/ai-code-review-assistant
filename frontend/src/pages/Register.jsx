import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import api from "../services/api";
import PasswordInput from "../components/PasswordInput";
import { BrandLogo, IconAlert } from "../components/Icons";

const features = [
    {
        title: "Powered by AI Code Analysis",
        description:
            "Get intelligent insights to improve your code quality.",
    },
    {
        title: "Security & Performance Audits",
        description:
            "Identify potential bugs and security vulnerabilities.",
    },
    {
        title: "Review History & Reports",
        description:
            "Keep track of your code reviews and findings.",
    },
];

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
            setError(
                err.message || "Unable to create your account."
            );
        } finally {
            setLoading(false);
        }
    };

    const passwordLength = formData.password.length;

    const passwordStrength =
        passwordLength === 0
            ? null
            : passwordLength < 8
                ? "Too short"
                : passwordLength < 12
                    ? "Acceptable length"
                    : "Length requirement met";

    const strengthColor =
        passwordLength < 8
            ? "bg-red-400"
            : passwordLength < 12
                ? "bg-amber-400"
                : "bg-emerald-400";

    const strengthWidth =
        passwordLength < 8
            ? "25%"
            : passwordLength < 12
                ? "60%"
                : "100%";

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#090C12] text-white">

            {/* Background Effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-indigo-600/[0.08] blur-[130px]" />
                <div className="absolute bottom-0 right-0 h-[450px] w-[450px] rounded-full bg-violet-600/[0.06] blur-[130px]" />
            </div>

            {/* Top Navigation */}
            <header className="relative z-10 flex h-[58px] items-center justify-between border-b border-white/[0.07] px-5 sm:px-8 lg:px-10">

                <Link
                    to="/login"
                    className="flex items-center gap-2.5"
                >
                    <BrandLogo className="h-6 w-6 text-indigo-400" />

                    <span className="text-base font-bold tracking-tight text-white">
                        CodePulse AI
                    </span>

                    <span className="ml-1 hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9px] font-medium text-slate-400 sm:inline-block">
                        v1.4.0
                    </span>
                </Link>

                <div className="flex items-center gap-5">
                    <span className="hidden text-xs text-slate-500 sm:inline">
                        Already have an account?
                    </span>

                    <Link
                        to="/login"
                        className="rounded-lg border border-white/[0.10] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-400/30 hover:bg-indigo-500/10 hover:text-white"
                    >
                        Sign In
                    </Link>
                </div>
            </header>

            <main className="relative grid min-h-[calc(100vh-58px)] grid-cols-1 lg:grid-cols-2">

                {/* LEFT BRAND PANEL */}
                <section className="relative hidden overflow-hidden border-r border-white/[0.06] lg:flex lg:items-center">

                    {/* Grid Background */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-70"
                        style={{
                            backgroundImage:
                                "linear-gradient(rgba(148,163,184,0.075) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.075) 1px, transparent 1px)",
                            backgroundSize: "42px 42px",
                        }}
                    />

                    <div className="pointer-events-none absolute right-0 top-0 h-[450px] w-[450px] rounded-full bg-indigo-500/[0.08] blur-[120px]" />

                    <div className="relative z-10 mx-auto w-full max-w-[570px] px-10 py-14 xl:px-16">

                        {/* Brand */}
                        <div className="mb-8 flex items-center gap-3">
                            <BrandLogo className="h-9 w-9 text-indigo-400" />

                            <span className="text-xl font-bold tracking-tight text-white">
                                CodePulse AI
                            </span>
                        </div>

                        {/* Hero */}
                        <h1 className="max-w-[500px] text-4xl font-bold leading-[1.16] tracking-[-0.04em] text-white xl:text-[46px]">
                            Review every line
                            <br />
                            with{" "}
                            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                                confidence.
                            </span>
                        </h1>

                        <p className="mt-5 max-w-[440px] text-sm leading-7 text-slate-400">
                            Start improving your software development
                            workflow with AI-powered code reviews,
                            security analysis, and actionable insights.
                        </p>

                        {/* Features */}
                        <div className="mt-8 space-y-5">
                            {features.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="flex items-start gap-3.5"
                                >
                                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-400/15 bg-emerald-400/[0.08]">
                                        <span className="text-xs font-bold text-emerald-400">
                                            ✓
                                        </span>
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-100">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-1 text-xs leading-5 text-slate-500">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Analytics Preview */}
                        <div className="mt-9 max-w-[390px] rounded-xl border border-white/[0.09] bg-[#111620]/95 p-4 shadow-2xl shadow-black/30">

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-semibold text-slate-200">
                                        Code Quality Overview
                                    </p>

                                    <p className="mt-1 text-[10px] text-slate-500">
                                        Illustrative dashboard preview
                                    </p>
                                </div>

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400">
                                    <span className="text-sm">↗</span>
                                </div>
                            </div>

                            <div className="mt-5 flex items-end justify-between gap-4">
                                <div>
                                    <p className="text-2xl font-bold tracking-tight text-white">
                                        AI Review
                                    </p>
                                    <p className="mt-1 text-[10px] text-slate-500">
                                        Analyze. Improve. Repeat.
                                    </p>
                                </div>

                                <div className="flex h-12 items-end gap-1.5">
                                    {[25, 38, 30, 48, 42, 62, 75, 90].map(
                                        (height, index) => (
                                            <div
                                                key={index}
                                                className="w-2 rounded-t-sm bg-gradient-to-t from-indigo-600/50 to-violet-400"
                                                style={{
                                                    height: `${height}%`,
                                                }}
                                            />
                                        )
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* RIGHT REGISTER PANEL */}
                <section className="flex min-h-[calc(100vh-58px)] items-center justify-center px-5 py-10 sm:px-8">

                    <div className="w-full max-w-[410px]">

                        <div className="rounded-2xl border border-white/[0.09] bg-[#131822]/95 p-6 shadow-2xl shadow-black/30 sm:p-7">

                            {/* Form Header */}
                            <div className="mb-7 text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/15 to-violet-500/10 text-indigo-300">
                                    <BrandLogo className="h-6 w-6" />
                                </div>

                                <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
                                    Create your account
                                </h2>

                                <p className="mt-2 text-xs text-slate-400">
                                    Get started with CodePulse AI in seconds
                                </p>
                            </div>

                            {/* Error */}
                            {error && (
                                <div
                                    role="alert"
                                    className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/[0.07] px-3.5 py-3 text-xs leading-5 text-red-300"
                                >
                                    <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Registration Form */}
                            <form
                                onSubmit={handleSubmit}
                                className="space-y-4"
                            >

                                {/* Full Name */}
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="mb-2 block text-xs font-medium text-slate-200"
                                    >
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
                                        className="w-full rounded-lg border border-white/[0.10] bg-[#0B0F16] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/[0.16] focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10"
                                    />
                                </div>

                                {/* Email */}
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-xs font-medium text-slate-200"
                                    >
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
                                        className="w-full rounded-lg border border-white/[0.10] bg-[#0B0F16] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/[0.16] focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10"
                                    />
                                </div>

                                {/* Password */}
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-2 block text-xs font-medium text-slate-200"
                                    >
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
                                        className="w-full rounded-lg border border-white/[0.10] bg-[#0B0F16] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/[0.16] focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10"
                                    />

                                    {/* Password Length Indicator */}
                                    {formData.password.length > 0 && (
                                        <div className="mt-2">
                                            <div className="h-1 overflow-hidden rounded-full bg-white/[0.07]">
                                                <div
                                                    className={`h-full rounded-full transition-all ${strengthColor}`}
                                                    style={{
                                                        width: strengthWidth,
                                                    }}
                                                />
                                            </div>

                                            <p
                                                className={`mt-1.5 text-[10px] ${
                                                    passwordLength < 8
                                                        ? "text-red-400"
                                                        : passwordLength < 12
                                                            ? "text-amber-400"
                                                            : "text-emerald-400"
                                                }`}
                                            >
                                                {passwordStrength}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label
                                        htmlFor="confirmPassword"
                                        className="mb-2 block text-xs font-medium text-slate-200"
                                    >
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
                                        className="w-full rounded-lg border border-white/[0.10] bg-[#0B0F16] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/[0.16] focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10"
                                    />

                                    {formData.confirmPassword.length > 0 && (
                                        <p
                                            className={`mt-1.5 text-[10px] ${
                                                formData.password === formData.confirmPassword
                                                    ? "text-emerald-400"
                                                    : "text-amber-400"
                                            }`}
                                        >
                                            {formData.password === formData.confirmPassword
                                                ? "Passwords match"
                                                : "Passwords do not match"}
                                        </p>
                                    )}
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-600 py-3 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {loading ? (
                                        <>
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            Creating account...
                                        </>
                                    ) : (
                                        <>
                                            Create Account
                                            <span className="text-base">→</span>
                                        </>
                                    )}
                                </button>
                            </form>

                            {/* Login Link */}
                            <div className="mt-5 border-t border-white/[0.07] pt-5 text-center">
                                <p className="text-xs text-slate-400">
                                    Already have an account?{" "}
                                    <Link
                                        to="/login"
                                        className="font-semibold text-indigo-400 transition hover:text-indigo-300"
                                    >
                                        Sign in
                                    </Link>
                                </p>
                            </div>

                            {/* Terms */}
                            <p className="mt-4 text-center text-[9px] leading-5 text-slate-600">
                                By creating an account, you agree to use
                                CodePulse AI responsibly and securely.
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Register;