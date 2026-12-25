
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const successMessage = location.state?.message;

    const handleChange = (e) => {
        setFormData((previous) => ({
            ...previous,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!formData.email.trim() || !formData.password) {
            setError("Email and password are required.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: formData.email.trim(),
                    password: formData.password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Invalid email or password."
                );
            }

            if (!data.token) {
                throw new Error(
                    "Login response did not contain a JWT token."
                );
            }

            login(data);
            navigate("/dashboard", { replace: true });
        } catch (err) {
            setError(err.message || "Unable to connect to server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-[100svh] w-full items-center justify-center overflow-y-auto bg-slate-950 px-3 py-6 sm:px-5 sm:py-10">
            <div className="my-auto w-full min-w-0 max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-4 shadow-xl sm:p-6 md:p-8">
                <div className="mb-6 text-center sm:mb-8">
                    <h1 className="break-words text-2xl font-bold text-violet-400 sm:text-3xl">
                        CodeReview AI
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">
                        Welcome back! Login to your account.
                    </p>
                </div>

                {successMessage && (
                    <p
                        role="status"
                        className="mb-5 break-words rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm leading-6 text-green-400"
                    >
                        {successMessage}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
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
                            autoComplete="email"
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
                            autoComplete="current-password"
                            required
                            placeholder="Enter your password"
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

                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm leading-6 text-slate-400 sm:text-base">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="font-medium text-violet-400 hover:text-violet-300"
                    >
                        Register
                    </Link>
                </p>
            </div>
        </main>
    );
}

export default Login;
