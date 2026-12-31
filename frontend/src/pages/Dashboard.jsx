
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
                className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
                dot: "bg-emerald-400",
            };
        case "NEEDS_IMPROVEMENT":
            return {
                label: "Needs Fix",
                className: "border-amber-500/20 bg-amber-500/10 text-amber-400",
                dot: "bg-amber-400",
            };
        case "POOR":
            return {
                label: "Critical",
                className: "border-red-500/20 bg-red-500/10 text-red-400",
                dot: "bg-red-400",
            };
        default:
            return {
                label: assessment || "Reviewed",
                className: "border-slate-500/20 bg-slate-500/10 text-slate-400",
                dot: "bg-slate-400",
            };
    }
}

function formatRelative(dateStr) {
    if (!dateStr) return "—";

    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return "—";

    const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;

    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;

    const diffDays = Math.floor(diffHr / 24);
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function Panel({ children, className = "" }) {
    return (
        <section
            className={`rounded-xl border border-[#262626] bg-[#0d0d0d] ${className}`}
        >
            {children}
        </section>
    );
}

function PanelHeading({ title, description, action }) {
    return (
        <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
                <h2 className="text-[14px] font-semibold tracking-tight text-white">
                    {title}
                </h2>
                {description && (
                    <p className="mt-1 text-xs text-[#777]">
                        {description}
                    </p>
                )}
            </div>
            {action}
        </div>
    );
}

function ActivityChart({ reviews }) {
    const buckets = useMemo(() => {
        const map = new Map();

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);

            map.set(dateKey(date), {
                key: dateKey(date),
                label: date.toLocaleDateString("en-IN", {
                    weekday: "short",
                }),
                reviews: 0,
                issues: 0,
            });
        }

        reviews.forEach((review) => {
            if (!review.createdAt) return;

            const date = new Date(review.createdAt);
            if (Number.isNaN(date.getTime())) return;

            const entry = map.get(dateKey(date));
            if (!entry) return;

            entry.reviews += 1;
            entry.issues += Number(review.findingCount || 0);
        });

        return Array.from(map.values());
    }, [reviews]);

    const maxValue = Math.max(
        4,
        ...buckets.map((item) => Math.max(item.reviews, item.issues))
    );

    const chartHeight = 170;
    const chartWidth = 680;
    const left = 8;
    const right = 12;
    const top = 12;
    const bottom = 12;

    const points = buckets.map((item, index) => {
        const x =
            left +
            (index / Math.max(1, buckets.length - 1)) *
            (chartWidth - left - right);

        const y =
            chartHeight -
            bottom -
            (item.reviews / maxValue) *
            (chartHeight - top - bottom);

        return { x, y, ...item };
    });

    const line = points
        .map(
            (point, index) =>
                `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
        )
        .join(" ");

    const area = `${line} L ${points[points.length - 1].x} ${
        chartHeight - bottom
    } L ${points[0].x} ${chartHeight - bottom} Z`;

    return (
        <div className="mt-6">
            <div className="flex flex-wrap items-center gap-5 text-[11px] text-[#888]">
                <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-indigo-400" />
                    Reviews run
                </span>
                <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Issues found
                </span>
            </div>

            <div className="mt-4 w-full overflow-x-auto">
                <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight + 28}`}
                    className="h-[190px] w-full min-w-[440px]"
                    role="img"
                    aria-label="Review activity over the last seven days"
                >
                    <defs>
                        <linearGradient
                            id="dashboardActivityGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor="#818cf8"
                                stopOpacity="0.22"
                            />
                            <stop
                                offset="100%"
                                stopColor="#818cf8"
                                stopOpacity="0"
                            />
                        </linearGradient>
                    </defs>

                    {[0, 1, 2, 3].map((item) => {
                        const y =
                            top +
                            (item / 3) *
                            (chartHeight - top - bottom);

                        return (
                            <line
                                key={item}
                                x1={left}
                                x2={chartWidth - right}
                                y1={y}
                                y2={y}
                                stroke="#242424"
                                strokeDasharray="3 5"
                            />
                        );
                    })}

                    <path d={area} fill="url(#dashboardActivityGradient)" />

                    <path
                        d={line}
                        fill="none"
                        stroke="#818cf8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {points.map((point) => (
                        <g key={point.key}>
                            <circle
                                cx={point.x}
                                cy={point.y}
                                r="4"
                                fill="#818cf8"
                                stroke="#0d0d0d"
                                strokeWidth="2"
                            />
                            <text
                                x={point.x}
                                y={chartHeight + 20}
                                textAnchor="middle"
                                fill="#737373"
                                fontSize="11"
                            >
                                {point.label}
                            </text>
                        </g>
                    ))}
                </svg>
            </div>

            {reviews.length === 0 && (
                <p className="mt-1 text-center text-xs text-[#666]">
                    Activity will appear here after your first code review.
                </p>
            )}
        </div>
    );
}

function AssessmentBreakdown({ good, needs, poor, total }) {
    const safeTotal = total || 1;

    const segments = [
        {
            label: "Good",
            count: good,
            color: "#34d399",
        },
        {
            label: "Needs improvement",
            count: needs,
            color: "#fbbf24",
        },
        {
            label: "Critical",
            count: poor,
            color: "#f87171",
        },
    ];

    const radius = 48;
    const circumference = 2 * Math.PI * radius;

    let offset = 0;

    return (
        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
            <div className="relative h-36 w-36 shrink-0">
                <svg
                    viewBox="0 0 120 120"
                    className="h-full w-full -rotate-90"
                    role="img"
                    aria-label="Review assessment distribution"
                >
                    <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        fill="none"
                        stroke="#252525"
                        strokeWidth="11"
                    />

                    {total > 0 &&
                        segments.map((segment) => {
                            const length =
                                (segment.count / safeTotal) * circumference;

                            const element = (
                                <circle
                                    key={segment.label}
                                    cx="60"
                                    cy="60"
                                    r={radius}
                                    fill="none"
                                    stroke={segment.color}
                                    strokeWidth="11"
                                    strokeDasharray={`${length} ${circumference}`}
                                    strokeDashoffset={-offset}
                                />
                            );

                            offset += length;
                            return element;
                        })}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-semibold tracking-tight text-white">
                        {total}
                    </span>
                    <span className="mt-0.5 text-[10px] text-[#777]">
                        Reviews
                    </span>
                </div>
            </div>

            <div className="w-full space-y-4">
                {segments.map((segment) => {
                    const percentage =
                        total > 0
                            ? Math.round((segment.count / total) * 100)
                            : 0;

                    return (
                        <div key={segment.label}>
                            <div className="flex items-center justify-between gap-3 text-xs">
                                <span className="flex items-center gap-2 text-[#aaa]">
                                    <span
                                        className="h-2 w-2 rounded-full"
                                        style={{
                                            backgroundColor: segment.color,
                                        }}
                                    />
                                    {segment.label}
                                </span>
                                <span className="font-medium tabular-nums text-white">
                                    {segment.count}
                                    <span className="ml-2 text-[#666]">
                                        {percentage}%
                                    </span>
                                </span>
                            </div>
                            <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#222]">
                                <div
                                    className="h-full rounded-full"
                                    style={{
                                        width: `${percentage}%`,
                                        backgroundColor: segment.color,
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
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
            const response = statsResult.value;

            setStats({
                totalProjects: response?.totalProjects ?? 0,
                completedReviews: response?.completedReviews ?? 0,
                issuesDetected: response?.issuesDetected ?? 0,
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
            const response = historyResult.value;

            setRecentReviews(
                Array.isArray(response?.content) ? response.content : []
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

            if (assessment === "GOOD") good += 1;
            else if (assessment === "NEEDS_IMPROVEMENT") needs += 1;
            else if (assessment === "POOR") poor += 1;
        });

        return { good, needs, poor };
    }, [recentReviews]);

    const kpis = [
        {
            label: "Total reviews",
            value: stats.completedReviews,
            description: "AI analyses completed",
            Icon: IconCode,
            iconClass: "text-indigo-300 bg-indigo-400/10",
        },
        {
            label: "Good reviews",
            value: breakdown.good,
            description: `From latest ${recentReviews.length} reviews`,
            Icon: IconShield,
            iconClass: "text-emerald-300 bg-emerald-400/10",
        },
        {
            label: "Issues detected",
            value: stats.issuesDetected,
            description: "Bugs and code quality findings",
            Icon: IconBug,
            iconClass: "text-amber-300 bg-amber-400/10",
        },
        {
            label: "Projects",
            value: stats.totalProjects,
            description: "Uploaded codebases",
            Icon: IconFolder,
            iconClass: "text-violet-300 bg-violet-400/10",
        },
    ];

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-7">

            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-[11px] text-[#737373]">
                        <span>Workspace</span>
                        <span>/</span>
                        <span className="text-[#aaa]">Overview</span>
                    </div>

                    <h1 className="text-[26px] font-semibold tracking-[-0.04em] text-white sm:text-[30px]">
                        Dashboard
                    </h1>

                    <p className="mt-2 max-w-xl text-[13px] leading-6 text-[#858585]">
                        Monitor your code quality, review activity, and
                        project insights from one workspace.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={fetchData}
                        disabled={loading}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#303030] bg-[#111] px-3 text-xs font-medium text-[#bbb] transition hover:border-[#4a4a4a] hover:bg-[#181818] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <IconRefresh
                            className={`h-3.5 w-3.5 ${
                                loading ? "animate-spin" : ""
                            }`}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/code-review")}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-indigo-400/30 bg-indigo-500 px-3.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
                    >
                        <IconCode className="h-4 w-4" />
                        New Review
                    </button>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-xs leading-5 text-red-300">
                    <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* KPI cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {kpis.map(({ label, value, description, Icon, iconClass }) => (
                    <div
                        key={label}
                        className="group rounded-xl border border-[#262626] bg-[#0d0d0d] p-4 transition duration-200 hover:border-[#414141] hover:bg-[#101010]"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-xs font-medium text-[#929292]">
                                {label}
                            </p>
                            <span
                                className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconClass}`}
                            >
                                <Icon className="h-4 w-4" />
                            </span>
                        </div>

                        <div className="mt-5 flex items-end justify-between gap-2">
                            <p className="text-[30px] font-semibold leading-none tracking-[-0.04em] text-white tabular-nums">
                                {loading ? "—" : value}
                            </p>
                        </div>

                        <p className="mt-3 text-[11px] text-[#666]">
                            {description}
                        </p>
                    </div>
                ))}
            </div>

            {/* Analytics */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.65fr_1fr]">
                <Panel className="p-5 sm:p-6">
                    <PanelHeading
                        title="Review activity"
                        description="Code review activity over the last seven days"
                    />

                    {loading ? (
                        <div className="mt-8 flex h-[190px] items-center justify-center text-xs text-[#666]">
                            Loading activity...
                        </div>
                    ) : (
                        <ActivityChart reviews={recentReviews} />
                    )}
                </Panel>

                <Panel className="p-5 sm:p-6">
                    <PanelHeading
                        title="Assessment breakdown"
                        description="Distribution of your latest 20 reviews"
                    />

                    {loading ? (
                        <div className="mt-8 flex h-36 items-center justify-center text-xs text-[#666]">
                            Loading assessments...
                        </div>
                    ) : (
                        <AssessmentBreakdown
                            good={breakdown.good}
                            needs={breakdown.needs}
                            poor={breakdown.poor}
                            total={recentReviews.length}
                        />
                    )}
                </Panel>
            </div>

            {/* Recent reviews */}
            <Panel className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="text-[14px] font-semibold text-white">
                            Recent AI reviews
                        </h2>
                        <p className="mt-1 text-xs text-[#777]">
                            Latest code analyses in your workspace
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/review-history")}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 transition hover:text-indigo-200"
                    >
                        View all reviews
                        <IconArrowRight className="h-3.5 w-3.5" />
                    </button>
                </div>

                {loading ? (
                    <div className="px-6 py-12 text-center text-xs text-[#777]">
                        Loading recent reviews...
                    </div>
                ) : recentReviews.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-14 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#292929] bg-[#151515] text-indigo-300">
                            <IconSparkles className="h-5 w-5" />
                        </div>

                        <h3 className="mt-4 text-sm font-semibold text-white">
                            No reviews yet
                        </h3>

                        <p className="mt-2 max-w-sm text-xs leading-5 text-[#777]">
                            Start your first code review to see AI findings,
                            code quality insights, and review activity here.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/code-review")}
                            className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-xs font-semibold text-white transition hover:bg-indigo-600"
                        >
                            <IconCode className="h-4 w-4" />
                            Start first review
                        </button>
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left">
                            <thead>
                            <tr className="border-b border-[#262626] bg-[#101010] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                <th className="px-5 py-3.5 sm:px-6">
                                    Review
                                </th>
                                <th className="px-4 py-3.5">
                                    Assessment
                                </th>
                                <th className="px-4 py-3.5">
                                    Findings
                                </th>
                                <th className="px-4 py-3.5">
                                    Last activity
                                </th>
                                <th className="px-5 py-3.5 text-right sm:px-6">
                                    Details
                                </th>
                            </tr>
                            </thead>

                            <tbody>
                            {recentReviews.slice(0, 5).map((review) => {
                                const badge = assessmentBadge(
                                    review.overallAssessment
                                );

                                return (
                                    <tr
                                        key={review.reviewId}
                                        className="border-b border-[#202020] last:border-0 transition hover:bg-white/[0.025]"
                                    >
                                        <td className="max-w-[340px] px-5 py-4 sm:px-6">
                                            <p className="truncate text-xs font-medium text-[#e5e5e5]">
                                                {review.summary ||
                                                    `Code Review #${review.reviewId}`}
                                            </p>
                                            <p className="mt-1.5 font-mono text-[10px] text-[#666]">
                                                ID #{review.reviewId}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-medium ${badge.className}`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${badge.dot}`}
                                                    />
                                                    {badge.label}
                                                </span>
                                        </td>

                                        <td className="px-4 py-4 text-xs tabular-nums text-[#aaa]">
                                            {review.findingCount ?? 0}
                                        </td>

                                        <td className="px-4 py-4 text-xs text-[#888]">
                                            {formatRelative(review.createdAt)}
                                        </td>

                                        <td className="px-5 py-4 text-right sm:px-6">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigate(
                                                        "/review-history",
                                                        {
                                                            state: {
                                                                selectedReviewId:
                                                                review.reviewId,
                                                            },
                                                        }
                                                    )
                                                }
                                                className="inline-flex items-center gap-1.5 rounded-md border border-[#303030] px-2.5 py-1.5 text-[10px] font-medium text-[#bbb] transition hover:border-[#555] hover:bg-[#1a1a1a] hover:text-white"
                                            >
                                                View details
                                                <IconArrowRight className="h-3 w-3" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Panel>
        </div>
    );
}

export default Dashboard;
