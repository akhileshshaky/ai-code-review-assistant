
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalProjects: 0,
        completedReviews: 0,
        issuesDetected: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardStats = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await api.getDashboardStats();

            setStats({
                totalProjects: data.totalProjects ?? 0,
                completedReviews: data.completedReviews ?? 0,
                issuesDetected: data.issuesDetected ?? 0,
            });
        } catch (err) {
            setError(err.message || "Unable to load dashboard statistics.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardStats();
    }, [fetchDashboardStats]);

    const statCards = [
        {
            title: "Total Projects",
            value: stats.totalProjects,
            description: "Projects created",
        },
        {
            title: "Code Reviews",
            value: stats.completedReviews,
            description: "Reviews completed",
        },
        {
            title: "Issues Detected",
            value: stats.issuesDetected,
            description: "Issues identified",
        },
    ];

    return (
        <div className="mx-auto w-full min-w-0 max-w-7xl space-y-7 sm:space-y-8">

            {/* Page Header */}
            <section className="min-w-0">
                <p className="text-xs font-semibold tracking-wider text-violet-400 sm:text-sm">
                    OVERVIEW
                </p>

                <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                    Dashboard
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base sm:leading-7">
                    Monitor your Java code quality and manage
                    your code reviews from one place.
                </p>
            </section>

            {/* Statistics */}
            <section className="grid min-w-0 grid-cols-1 gap-3 min-[375px]:grid-cols-2 sm:gap-5 xl:grid-cols-3">

                {statCards.map((stat) => (
                    <div
                        key={stat.title}
                        className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6"
                    >
                        <p className="break-words text-xs font-medium text-slate-400 sm:text-sm">
                            {stat.title}
                        </p>

                        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                            {loading ? (
                                <span className="text-slate-500">...</span>
                            ) : (
                                stat.value.toLocaleString()
                            )}
                        </h2>

                        <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                            {stat.description}
                        </p>
                    </div>
                ))}

            </section>

            {/* API Error */}
            {error && (
                <section className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-red-300">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={fetchDashboardStats}
                        disabled={loading}
                        className="min-h-10 shrink-0 rounded-lg bg-red-500/20 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Retry
                    </button>
                </section>
            )}

            {/* Main Action */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/60 to-slate-900 p-4 sm:p-7 md:p-10">

                <div className="w-full min-w-0 max-w-2xl">

                    <span className="inline-block max-w-full break-words rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[10px] font-medium text-violet-300 sm:text-xs">
                        AI-POWERED CODE ANALYSIS
                    </span>

                    <h2 className="mt-4 text-xl font-bold leading-tight sm:mt-5 sm:text-2xl md:text-3xl">
                        Improve your Java code quality
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base sm:leading-7">
                        Submit Java source code and identify potential
                        bugs, security vulnerabilities, performance
                        issues and code quality problems.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate("/code-review")}
                        className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-700 sm:mt-6 sm:w-auto sm:px-6"
                    >
                        Start Code Review →
                    </button>

                </div>
            </section>

            {/* Quick Actions */}
            <section className="min-w-0">

                <h2 className="text-lg font-semibold sm:text-xl">
                    Quick Actions
                </h2>

                <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-5">

                    <button
                        type="button"
                        onClick={() => navigate("/projects")}
                        className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-violet-500/50 sm:p-6"
                    >
                        <h3 className="text-sm font-semibold sm:text-base">
                            Manage Projects
                        </h3>

                        <p className="mt-2 text-xs leading-5 text-slate-400 sm:text-sm sm:leading-6">
                            View and manage your code review projects.
                        </p>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/review-history")}
                        className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-violet-500/50 sm:p-6"
                    >
                        <h3 className="text-sm font-semibold sm:text-base">
                            Review History
                        </h3>

                        <p className="mt-2 text-xs leading-5 text-slate-400 sm:text-sm sm:leading-6">
                            Access your previous code reviews.
                        </p>
                    </button>

                </div>
            </section>

            {/* Recent Activity */}
            <section className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">

                <h2 className="text-base font-semibold sm:text-lg">
                    Recent Activity
                </h2>

                <div className="flex min-w-0 flex-col items-center justify-center py-8 text-center sm:py-10">

                    <p className="text-sm text-slate-400">
                        No recent activity available.
                    </p>

                    <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
                        Your completed code reviews will appear here.
                    </p>

                </div>
            </section>

        </div>
    );
}

export default Dashboard;
