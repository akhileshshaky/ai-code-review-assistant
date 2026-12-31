import { useState } from "react";
import {
    Link,
    useLocation,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";
import {
    BrandLogo,
    IconAlert,
    IconShield,
    IconCode,
    IconSparkles,
} from "../components/Icons";
import api from "../services/api";

const features = [
    {
        Icon: IconShield,
        title: "Automated Bug & Security Detection",
        description:
            "Detect vulnerabilities, memory leaks, and code flaws.",
    },
    {
        Icon: IconCode,
        title: "AI-Powered Code Analysis",
        description:
            "Get actionable insights and intelligent fix suggestions.",
    },
    {
        Icon: IconSparkles,
        title: "Code Quality Insights",
        description:
            "Improve maintainability, performance, and reliability.",
    },
];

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
        <div className="relative min-h-screen overflow-hidden bg-[#090C12] text-white">

            {/* Background Effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-indigo-600/[0.08] blur-[130px]" />
                <div className="absolute bottom-0 right-0 h-[450px] w-[450px] rounded-full bg-violet-600/[0.06] blur-[130px]" />
            </div>

            <div className="relative grid min-h-screen grid-cols-1 lg:grid-cols-2">

                {/* LEFT BRAND PANEL */}
                <section className="relative hidden min-h-screen overflow-hidden border-r border-white/[0.06] lg:flex lg:flex-col">

                    {/* Grid Background */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-70"
                        style={{
                            backgroundImage:
                                "linear-gradient(rgba(148,163,184,0.075) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.075) 1px, transparent 1px)",
                            backgroundSize: "42px 42px",
                        }}
                    />

                    <div className="pointer-events-none absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-indigo-500/[0.08] blur-[120px]" />

                    {/* Brand Header */}
                    <div className="relative z-10 flex items-center gap-3 px-10 py-8 xl:px-14">
                        <div className="flex h-9 w-9 items-center justify-center text-indigo-400">
                            <BrandLogo className="h-8 w-8" />
                        </div>

                        <span className="text-xl font-bold tracking-tight text-white">
                            CodePulse AI
                        </span>

                        <span className="ml-1 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-2.5 py-1 text-[10px] font-medium tracking-wide text-emerald-300">
                            AI-Powered
                        </span>
                    </div>

                    {/* Hero Content */}
                    <div className="relative z-10 mx-auto flex w-full max-w-[620px] flex-1 flex-col justify-center px-10 pb-16 xl:px-14">

                        <div className="max-w-[530px]">
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                Intelligent Code Analysis
                            </div>

                            <h1 className="text-4xl font-bold leading-[1.14] tracking-[-0.04em] text-white xl:text-[48px]">
                                Ship cleaner code
                                <br />
                                faster with{" "}
                                <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                                    AI.
                                </span>
                            </h1>

                            <p className="mt-5 max-w-[460px] text-sm leading-7 text-slate-400 xl:text-[15px]">
                                Automated code reviews, intelligent
                                security analysis, and actionable
                                suggestions to help you write better
                                software.
                            </p>
                        </div>

                        {/* Feature List */}
                        <div className="mt-9 space-y-6">
                            {features.map(({ Icon, title, description }) => (
                                <div
                                    key={title}
                                    className="flex items-start gap-4"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-400/[0.08] text-indigo-300">
                                        <Icon className="h-5 w-5" />
                                    </div>

                                    <div className="pt-0.5">
                                        <h3 className="text-sm font-semibold text-slate-100">
                                            {title}
                                        </h3>
                                        <p className="mt-1 text-xs leading-5 text-slate-500">
                                            {description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Code Review Preview */}
                        <div className="mt-9 max-w-[440px] overflow-hidden rounded-xl border border-white/[0.09] bg-[#111620]/95 shadow-2xl shadow-black/30">

                            <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-300">
                                        <IconCode className="h-4 w-4" />
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold text-slate-200">
                                            Code Review
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-slate-500">
                                            AI analysis preview
                                        </p>
                                    </div>
                                </div>

                                <span className="rounded-md border border-emerald-500/20 bg-emerald-500/[0.07] px-2 py-1 text-[9px] font-semibold text-emerald-300">
                                    ANALYZED
                                </span>
                            </div>

                            <div className="space-y-2 px-4 py-4 font-mono text-[11px]">
                                <div className="flex gap-4 text-slate-600">
                                    <span className="w-4 text-right">12</span>
                                    <span className="text-slate-300">
                                        public void process() {"{"}
                                    </span>
                                </div>

                                <div className="flex gap-4 rounded-md bg-red-500/[0.09] px-2 py-1 text-red-300">
                                    <span className="w-4 text-right text-red-400/60">
                                        13
                                    </span>
                                    <span>
                                        &nbsp; user.getName().trim();
                                    </span>
                                </div>

                                <div className="flex gap-4 rounded-md bg-emerald-500/[0.09] px-2 py-1 text-emerald-300">
                                    <span className="w-4 text-right text-emerald-400/60">
                                        14
                                    </span>
                                    <span>
                                        &nbsp; if (user != null) {"{"}
                                    </span>
                                </div>

                                <div className="flex gap-4 text-slate-600">
                                    <span className="w-4 text-right">15</span>
                                    <span className="text-slate-300">
                                        {"}"}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 border-t border-white/[0.07] bg-emerald-500/[0.04] px-4 py-3">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                                    <IconShield className="h-3 w-3" />
                                </span>

                                <div>
                                    <p className="text-[10px] font-medium text-emerald-300">
                                        AI review insights generated
                                    </p>
                                    <p className="mt-0.5 text-[9px] text-slate-500">
                                        Example preview · Not a live analysis
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Left Footer */}
                    <div className="relative z-10 px-10 pb-7 xl:px-14">
                        <p className="text-[10px] text-slate-600">
                            © {new Date().getFullYear()} CodePulse AI. Built for better code.
                        </p>
                    </div>
                </section>

                {/* RIGHT LOGIN PANEL */}
                <section className="relative flex min-h-screen flex-col">

                    {/* Top Header */}
                    <div className="flex items-center justify-between px-6 py-6 sm:px-10 lg:justify-end">
                        <div className="flex items-center gap-2 lg:hidden">
                            <BrandLogo className="h-6 w-6 text-indigo-400" />
                            <span className="text-sm font-bold text-white">
                                CodePulse AI
                            </span>
                        </div>

                        <p className="text-xs text-slate-500">
                            Need help?{" "}
                            <a
                                href="mailto:support@codepulse.ai"
                                className="font-medium text-indigo-400 transition hover:text-indigo-300"
                            >
                                Contact support
                            </a>
                        </p>
                    </div>

                    {/* Login Card Wrapper */}
                    <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">

                        <div className="w-full max-w-[410px]">

                            <div className="rounded-2xl border border-white/[0.09] bg-[#131822]/95 p-6 shadow-2xl shadow-black/30 sm:p-8">

                                {/* Card Header */}
                                <div className="mb-7 text-center">
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/15 to-violet-500/10 text-indigo-300 shadow-lg shadow-indigo-500/[0.08]">
                                        <BrandLogo className="h-7 w-7" />
                                    </div>

                                    <h2 className="mt-5 text-2xl font-bold tracking-tight text-white">
                                        Welcome back
                                    </h2>

                                    <p className="mt-2 text-sm text-slate-400">
                                        Sign in to your workspace to continue
                                    </p>
                                </div>

                                {/* Registration Success */}
                                {registrationMessage && (
                                    <div
                                        role="status"
                                        className="mb-5 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.07] px-3.5 py-3 text-xs leading-5 text-emerald-300"
                                    >
                                        {registrationMessage}
                                    </div>
                                )}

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

                                {/* Login Form */}
                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-5"
                                >
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-2 block text-xs font-medium text-slate-200"
                                        >
                                            Email address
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
                                            className="w-full rounded-lg border border-white/[0.10] bg-[#0B0F16] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/[0.16] focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10"
                                        />
                                    </div>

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
                                            placeholder="Enter your password"
                                            autoComplete="current-password"
                                            required
                                            className="w-full rounded-lg border border-white/[0.10] bg-[#0B0F16] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/[0.16] focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {loading ? (
                                            <>
                                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                Signing in...
                                            </>
                                        ) : (
                                            "Sign In"
                                        )}
                                    </button>
                                </form>

                                {/* Registration Link */}
                                <div className="mt-7 border-t border-white/[0.07] pt-6 text-center">
                                    <p className="text-xs text-slate-400">
                                        Don&apos;t have an account?{" "}
                                        <Link
                                            to="/register"
                                            className="font-semibold text-indigo-400 transition hover:text-indigo-300"
                                        >
                                            Create one
                                        </Link>
                                    </p>
                                </div>
                            </div>

                            {/* Legal Footer */}
                            <p className="mx-auto mt-6 max-w-[360px] text-center text-[10px] leading-5 text-slate-600">
                                By signing in, you agree to use CodePulse AI
                                responsibly and securely.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Login;