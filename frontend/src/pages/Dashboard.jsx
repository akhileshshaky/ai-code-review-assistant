
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import {
    IconAlert,
    IconArrowRight,
    IconBug,
    IconCode,
    IconFolder,
    IconRefresh,
    IconShield,
    IconSparkles,
} from "../components/Icons";

function assessmentBadge(assessment) {
    switch ((assessment || "").toUpperCase()) {
        case "GOOD":
            return {
                label: "Passed",
                cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
            };
        case "NEEDS_IMPROVEMENT":
            return {
                label: "Needs Fix",
                cls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
            };
        case "POOR":
            return {
                label: "Critical",
                cls: "bg-red-500/15 text-red-300 border-red-500/30",
            };
        default:
            return {
                label: assessment || "Reviewed",
                cls: "bg-slate-500/15 text-slate-300 border-slate-500/30",
            };
    }
}

function formatRelative(dateStr) {
    if (!dateStr) return "—";

    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return "—";

    const diffMin = Math.floor(
        (Date.now() - date.getTime()) / 60000
    );

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;

    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
    });
}

function getLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function DonutChart({ good, needs, poor, total }) {
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const safeTotal = total > 0 ? total : 1;

    const segments = [
        { label: "Good", count: good, color: "#10B981" },
        { label: "Needs Fix", count: needs, color: "#F59E0B" },
        { label: "Poor / Critical", count: poor, color: "#EF4444" },
    ];

    let offset = 0;

    return (
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative h-36 w-36 shrink-0">
                <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                    <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="#1E2433"
                        strokeWidth="14"
                    />

                    {total > 0 &&
                        segments.map((segment) => {
                            const fraction = segment.count / safeTotal;
                            const dash = fraction * circumference;

                            const element = (
                                <circle
                                    key={segment.label}
                                    cx="70"
                                    cy="70"
                                    r={radius}
                                    fill="none"
                                    stroke={segment.color}
                                    strokeWidth="14"
                                    strokeDasharray={`${dash} ${circumference}`}
                                    strokeDashoffset={-offset}
                                    strokeLinecap="butt"
                                />
                            );

                            offset += dash;
                            return element;
                        })}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-white">
                        {total}
                    </span>
                    <span className="text-[11px] text-slate-400">
                        Reviews
                    </span>
                </div>
            </div>

            <div className="w-full space-y-3">
                {segments.map((segment) => {
                    const percentage =
                        total > 0
                            ? Math.round((segment.count / total) * 100)
                            : 0;

                    return (
                        <div
                            key={segment.label}
                            className="flex items-center justify-between text-xs"
                        >
                            <div className="flex items-center gap-2.5">
                                <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{
                                        backgroundColor: segment.color,
                                    }}
                                />
                                <span className="text-slate-300">
                                    {segment.label}
                                </span>
                            </div>

                            <div className="flex items-center gap-2 tabular-nums">
                                <span className="font-semibold text-white">
                                    {segment.count}
                                </span>
                                <span className="w-8 text-right text-slate-500">
                                    {percentage}%
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function ActivityAreaChart({ reviews }) {
    const buckets = useMemo(() => {
        const map = new Map();

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);

            const key = getLocalDateKey(date);
            const label = date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
            });

            map.set(key, {
                key,
                label,
                count: 0,
                issues: 0,
            });
        }

        reviews.forEach((review) => {
            if (!review.createdAt) return;

            const reviewDate = new Date(review.createdAt);

            if (Number.isNaN(reviewDate.getTime())) return;

            const key = getLocalDateKey(reviewDate);

            if (map.has(key)) {
                const entry = map.get(key);
                entry.count += 1;
                entry.issues += Number(review.findingCount || 0);
            }
        });

        return Array.from(map.values());
    }, [reviews]);

    const maxValue = Math.max(
        1,
        ...buckets.map((bucket) =>
            Math.max(bucket.count, bucket.issues)
        )
    );

    const width = 560;
    const height = 180;
    const paddingX = 26;
    const paddingY = 18;

    const toCoordinates = (values) =>
        values.map((value, index) => {
            const x =
                paddingX +
                (index / (buckets.length - 1)) *
                (width - paddingX * 2);

            const y =
                height -
                paddingY -
                (value / maxValue) *
                (height - paddingY * 2);

            return [x, y];
        });

    const reviewPoints = toCoordinates(
        buckets.map((bucket) => bucket.count)
    );

    const issuePoints = toCoordinates(
        buckets.map((bucket) => bucket.issues)
    );

    const linePath = (points) =>
        points
            .map(
                (point, index) =>
                    `${index === 0 ? "M" : "L"}${point[0]},${point[1]}`
            )
            .join(" ");

    const areaPath = (points) =>
        `${linePath(points)} L${points[points.length - 1][0]},${height - paddingY} L${points[0][0]},${height - paddingY} Z`;

    return (
        <div className="w-full overflow-x-auto">
            <svg
                viewBox={`0 0 ${width} ${height + 24}`}
                className="h-52 w-full min-w-[320px]"
            >
                <defs>
                    <linearGradient
                        id="indigoGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="#6366F1"
                            stopOpacity="0.38"
                        />
                        <stop
                            offset="100%"
                            stopColor="#6366F1"
                            stopOpacity="0.01"
                        />
                    </linearGradient>
                </defs>

                {[0, 0.5, 1].map((value) => {
                    const y =
                        height -
                        paddingY -
                        value * (height - paddingY * 2);

                    return (
                        <line
                            key={value}
                            x1={paddingX}
                            x2={width - paddingX}
                            y1={y}
                            y2={y}
                            stroke="#232A38"
                            strokeDasharray="4 4"
                        />
                    );
                })}

                <path
                    d={areaPath(reviewPoints)}
                    fill="url(#indigoGrad)"
                />

                <path
                    d={linePath(reviewPoints)}
                    fill="none"
                    stroke="#6366F1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                <path
                    d={linePath(issuePoints)}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    strokeLinecap="round"
                />

                {reviewPoints.map(([x, y], index) => (
                    <g key={buckets[index].key}>
                        <circle
                            cx={x}
                            cy={y}
                            r="3.5"
                            fill="#6366F1"
                            stroke="#0B0D12"
                            strokeWidth="1.5"
                        />

                        <text
                            x={x}
                            y={height + 16}
                            textAnchor="middle"
                            fill="#64748B"
                            fontSize="11"
                        >
                            {buckets[index].label}
                        </text>
                    </g>
                ))}
            </svg>

            <div className="mt-2 flex items-center gap-5 text-xs text-slate-400">
                <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#6366F1]" />
                    Reviews Run
                </span>

                <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Issues Found
                </span>
            </div>
        </div>
    );
}

function Dashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalProjects: 0,
        completedReviews: 0,
        issuesDetected: 0,
    });

    const [recentReviews, setRecentReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");

        const [statsResult, historyResult] = await Promise.allSettled([
            api.getDashboardStats(),
            api.getReviewHistory(0, 20),
        ]);

        const errors = [];

        if (statsResult.status === "fulfilled") {
            const statsResponse = statsResult.value;

            setStats({
                totalProjects: statsResponse?.totalProjects ?? 0,
                completedReviews: statsResponse?.completedReviews ?? 0,
                issuesDetected: statsResponse?.issuesDetected ?? 0,
            });
        } else {
            errors.push(
                `Dashboard statistics: ${
                    statsResult.reason?.message ||
                    "Unable to load statistics."
                }`
            );
        }

        if (historyResult.status === "fulfilled") {
            const historyResponse = historyResult.value;

            setRecentReviews(
                Array.isArray(historyResponse?.content)
                    ? historyResponse.content
                    : []
            );
        } else {
            errors.push(
                `Review history: ${
                    historyResult.reason?.message ||
                    "Unable to load reviews."
                }`
            );
        }

        setError(errors.join(" "));
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const breakdown = useMemo(() => {
        let good = 0;
        let needs = 0;
        let poor = 0;

        recentReviews.forEach((review) => {
            const assessment = (
                review.overallAssessment || ""
            ).toUpperCase();

            if (assessment === "GOOD") {
                good += 1;
            } else if (assessment === "NEEDS_IMPROVEMENT") {
                needs += 1;
            } else if (assessment === "POOR") {
                poor += 1;
            }
        });

        return { good, needs, poor };
    }, [recentReviews]);

    const kpiCards = [
        {
            label: "Total Reviews",
            value: loading ? "—" : stats.completedReviews,
            hint: "AI analyses completed",
            Icon: IconCode,
            accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
        },
        {
            label: "Good Reviews",
            value: loading ? "—" : breakdown.good,
            hint: `Out of latest ${recentReviews.length} reviews`,
            Icon: IconShield,
            accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
        },
        {
            label: "Issues Caught",
            value: loading ? "—" : stats.issuesDetected,
            hint: "Bugs, security & performance",
            Icon: IconBug,
            accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
        },
        {
            label: "Projects Uploaded",
            value: loading ? "—" : stats.totalProjects,
            hint: "Uploaded codebases",
            Icon: IconFolder,
            accent: "text-violet-400 bg-violet-500/10 border-violet-500/20",
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Overview
                    </h1>

                    <p className="mt-1 text-sm text-slate-400">
                        Track your code reviews, AI findings, and uploaded projects.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchData}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#232A38] bg-[#121620] px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-[#333E54] hover:text-white disabled:opacity-50"
                >
                    <IconRefresh
                        className={`h-3.5 w-3.5 ${
                            loading ? "animate-spin" : ""
                        }`}
                    />
                    Refresh
                </button>
            </div>

            {/* Error Banner */}
            {error && (
                <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <IconAlert className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kpiCards.map(
                    ({ label, value, hint, Icon, accent }) => (
                        <div
                            key={label}
                            className="rounded-2xl border border-[#232A38] bg-[#121620] p-5 transition hover:border-[#333E54]"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-400">
                                    {label}
                                </span>

                                <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg border ${accent}`}
                                >
                                    <Icon className="h-4 w-4" />
                                </span>
                            </div>

                            <p className="mt-3 text-3xl font-bold tracking-tight text-white tabular-nums">
                                {value}
                            </p>

                            <p className="mt-1.5 text-xs text-slate-500">
                                {hint}
                            </p>
                        </div>
                    )
                )}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-[#232A38] bg-[#121620] p-5 lg:col-span-2">
                    <div className="mb-4">
                        <h2 className="text-sm font-semibold text-white">
                            Review Activity (Last 7 Days)
                        </h2>

                        <p className="text-xs text-slate-500">
                            Activity from the latest 20 reviews
                        </p>
                    </div>

                    <ActivityAreaChart reviews={recentReviews} />
                </div>

                <div className="rounded-2xl border border-[#232A38] bg-[#121620] p-5">
                    <div className="mb-4">
                        <h2 className="text-sm font-semibold text-white">
                            Assessment Breakdown
                        </h2>

                        <p className="text-xs text-slate-500">
                            Latest 20 reviews distribution
                        </p>
                    </div>

                    <DonutChart
                        good={breakdown.good}
                        needs={breakdown.needs}
                        poor={breakdown.poor}
                        total={recentReviews.length}
                    />
                </div>
            </div>

            {/* Recent Reviews */}
            <div className="rounded-2xl border border-[#232A38] bg-[#121620]">
                <div className="flex items-center justify-between border-b border-[#232A38] px-5 py-4">
                    <div>
                        <h2 className="text-sm font-semibold text-white">
                            Recent AI Reviews
                        </h2>

                        <p className="text-xs text-slate-500">
                            Latest code analyses stored in your workspace
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/review-history")}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 transition hover:text-indigo-300"
                    >
                        View all
                        <IconArrowRight className="h-3.5 w-3.5" />
                    </button>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-sm text-slate-400">
                        Loading recent reviews...
                    </div>
                ) : recentReviews.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-10 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#232A38] bg-[#171C28] text-indigo-400">
                            <IconSparkles className="h-5 w-5" />
                        </div>

                        <p className="mt-3 text-sm font-medium text-white">
                            No reviews yet
                        </p>

                        <p className="mt-1 max-w-sm text-xs text-slate-400">
                            Paste your Java code or upload a file to get AI feedback on bugs, security, and performance.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/code-review")}
                            className="mt-4 rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4F46E5]"
                        >
                            Start First Review
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left text-sm">
                            <thead>
                            <tr className="border-b border-[#232A38]/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                <th className="px-5 py-3">Review</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3">Findings</th>
                                <th className="px-5 py-3">Updated</th>
                                <th className="px-5 py-3 text-right">
                                    Action
                                </th>
                            </tr>
                            </thead>

                            <tbody className="divide-y divide-[#232A38]/60">
                            {recentReviews.slice(0, 5).map((review) => {
                                const badge = assessmentBadge(
                                    review.overallAssessment
                                );

                                return (
                                    <tr
                                        key={review.reviewId}
                                        className="transition hover:bg-[#171C28]/70"
                                    >
                                        <td className="px-5 py-3.5">
                                            <p className="max-w-md truncate font-medium text-slate-100">
                                                {review.summary ||
                                                    `Code Review #${review.reviewId}`}
                                            </p>

                                            <p className="text-[11px] text-slate-500 code-font">
                                                #{review.reviewId}
                                            </p>
                                        </td>

                                        <td className="px-5 py-3.5">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.cls}`}
                                                >
                                                    {badge.label}
                                                </span>
                                        </td>

                                        <td className="px-5 py-3.5 text-xs text-slate-300 tabular-nums">
                                            {review.findingCount ?? 0}{" "}
                                            {(review.findingCount ?? 0) === 1
                                                ? "issue"
                                                : "issues"}
                                        </td>

                                        <td className="px-5 py-3.5 text-xs text-slate-400">
                                            {formatRelative(review.createdAt)}
                                        </td>

                                        <td className="px-5 py-3.5 text-right">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigate("/review-history", {
                                                        state: {
                                                            selectedReviewId: review.reviewId,
                                                        },
                                                    })
                                                }
                                                className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
