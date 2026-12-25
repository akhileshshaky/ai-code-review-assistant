
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PasswordInput from "../components/PasswordInput";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setError("All fields are required.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password.length > 72) {
            setError("Password cannot exceed 72 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            setSuccess(
                "Account created successfully! Redirecting to login..."
            );

            setTimeout(() => {
                navigate("/login");
            }, 1500);
        } catch (err) {
            setError(err.message || "Unable to connect to server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-[100svh] w-full items-center justify-center overflow-y-auto bg-slate-950 px-3 py-6 sm:px-5 sm:py-10">
            <div className="my-auto w-full min-w-0 max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-4 shadow-xl sm:p-6 md:p-8">
                <div className="mb-6 text-center sm:mb-8">
                    <h1 className="break-words text-2xl font-bold text-violet-400 sm:text-3xl">
                        CodeReview AI
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">
                        Create your account to get started.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                    <div className="min-w-0">
                        <label
                            htmlFor="name"
                            className="mb-2 block text-sm font-medium text-slate-300"
                        >
                            Full Name
                        </label>

                        <input
                            id="name"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            maxLength={100}
                            required
                            placeholder="Enter your full name"
                            className="block min-h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none transition focus:border-violet-500 sm:px-4 sm:text-base"
                        />
                    </div>

                    <div className="min-w-0">
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-medium text-slate-300"
                        >
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            maxLength={255}
                            required
                            placeholder="Enter your email"
                            className="block min-h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none transition focus:border-violet-500 sm:px-4 sm:text-base"
                        />
                    </div>

                    <div className="min-w-0">
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium text-slate-300"
                        >
                            Password
                        </label>

                        <PasswordInput
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            maxLength={72}
                            required
                            autoComplete="new-password"
                            placeholder="Create a password"
                            className="block min-h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none transition focus:border-violet-500 sm:px-4 sm:text-base"
                        />
                    </div>

                    <div className="min-w-0">
                        <label
                            htmlFor="confirmPassword"
                            className="mb-2 block text-sm font-medium text-slate-300"
                        >
                            Confirm Password
                        </label>

                        <PasswordInput
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            maxLength={72}
                            required
                            autoComplete="new-password"
                            placeholder="Confirm your password"
                            className="block min-h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none transition focus:border-violet-500 sm:px-4 sm:text-base"
                        />
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="break-words rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm leading-6 text-red-400"
                        >
                            {error}
                        </p>
                    )}

                    {success && (
                        <p
                            role="status"
                            className="break-words rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm leading-6 text-green-400"
                        >
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm leading-6 text-slate-400 sm:text-base">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-medium text-violet-400 hover:text-violet-300"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </main>
    );
}

export default Register;