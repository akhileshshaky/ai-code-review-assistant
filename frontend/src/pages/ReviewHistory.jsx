import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { useLocation } from "react-router-dom";
import api from "../services/api";

import {
    IconAlert,
    IconArrowRight,
    IconClose,
    IconDownload,
    IconHistory,
    IconRefresh,
    IconSearch,
} from "../components/Icons";

function formatDate(dateString) {
    if (!dateString) return "—";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getAssessmentMeta(assessment) {
    switch ((assessment || "").toUpperCase()) {
        case "GOOD":
            return {
                label: "Approved",
                pill: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
                dot: "bg-emerald-400",
            };

        case "NEEDS_IMPROVEMENT":
            return {
                label: "Needs Fix",
                pill: "border-amber-500/20 bg-amber-500/10 text-amber-400",
                dot: "bg-amber-400",
            };

        case "POOR":
            return {
                label: "Blocked",
                pill: "border-red-500/20 bg-red-500/10 text-red-400",
                dot: "bg-red-400",
            };

        default:
            return {
                label: assessment || "Reviewed",
                pill: "border-slate-500/20 bg-slate-500/10 text-slate-400",
                dot: "bg-slate-400",
            };
    }
}

function getSeverityStyle(severity) {
    switch ((severity || "").toUpperCase()) {
        case "CRITICAL":
            return "border-red-500/20 bg-red-500/10 text-red-400";

        case "HIGH":
            return "border-orange-500/20 bg-orange-500/10 text-orange-400";

        case "MEDIUM":
            return "border-amber-500/20 bg-amber-500/10 text-amber-400";

        case "LOW":
            return "border-sky-500/20 bg-sky-500/10 text-sky-400";

        default:
            return "border-slate-500/20 bg-slate-500/10 text-slate-400";
    }
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function ReviewHistory() {
    const location = useLocation();
    const selectedReviewId = location.state?.selectedReviewId;

    const [reviews, setReviews] = useState([]);
    const [page, setPage] = useState(0);
    const [pageData, setPageData] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const detailRequestId = useRef(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedReview, setSelectedReview] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState("");

    const pageSize = 10;

    useEffect(() => {
        let active = true;

        async function loadReviews() {
            setLoading(true);
            setError("");

            try {
                const data = await api.getReviewHistory(page, pageSize);

                if (!active) return;

                setReviews(
                    Array.isArray(data?.content) ? data.content : []
                );

                setPageData(data);
            } catch (err) {
                if (!active) return;

                setError(
                    err.message || "Failed to load review history."
                );
            } finally {
                if (active) setLoading(false);
            }
        }

        loadReviews();

        return () => {
            active = false;
        };
    }, [page, refreshKey]);

    const filteredReviews = useMemo(() => {
        const query = search.trim().toLowerCase();

        return reviews.filter((review) => {
            const assessment = (
                review.overallAssessment || ""
            ).toUpperCase();

            if (
                statusFilter !== "ALL" &&
                assessment !== statusFilter
            ) {
                return false;
            }

            if (!query) return true;

            return (
                (review.summary || "").toLowerCase().includes(query) ||
                String(review.reviewId).includes(query)
            );
        });
    }, [reviews, search, statusFilter]);

    const openReviewDetails = useCallback(async (reviewId) => {
        if (reviewId === undefined || reviewId === null) return;

        const requestId = ++detailRequestId.current;

        setSelectedReview({ reviewId });
        setDetailLoading(true);
        setDetailError("");

        try {
            const data = await api.getReviewDetails(reviewId);

            if (requestId !== detailRequestId.current) return;

            setSelectedReview(data);
        } catch (err) {
            if (requestId !== detailRequestId.current) return;

            setDetailError(
                err.message || "Failed to load review details."
            );
        } finally {
            if (requestId === detailRequestId.current) {
                setDetailLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        if (
            selectedReviewId !== undefined &&
            selectedReviewId !== null
        ) {
            openReviewDetails(selectedReviewId);
        }
    }, [selectedReviewId, openReviewDetails]);

    const closeDetails = () => {
        detailRequestId.current += 1;
        setSelectedReview(null);
        setDetailError("");
        setDetailLoading(false);
    };

    // Export the currently filtered page as CSV.
    const exportCsv = () => {
        if (!filteredReviews.length) return;

        const header = [
            "Review ID",
            "Summary",
            "Assessment",
            "Findings",
            "Date",
        ];

        const rows = filteredReviews.map((review) => [
            review.reviewId,
            `"${(review.summary || "").replace(/"/g, '""')}"`,
            review.overallAssessment || "",
            review.findingCount ?? 0,
            review.createdAt || "",
        ]);

        const csv = [
            header.join(","),
            ...rows.map((row) => row.join(",")),
        ].join("\n");

        const blob = new Blob(["\uFEFF", csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "code-review-history.csv";
        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    };

    // Export only the currently inspected review and its complete details.
    const exportSelectedReviewPdf = () => {
        if (!selectedReview || detailLoading || detailError) return;

        const findings = Array.isArray(selectedReview.findings)
            ? selectedReview.findings
            : [];

        const findingsHtml = findings.length
            ? findings.map((finding, index) => `
                <section class="finding">
                    <div class="finding-meta">
                        <span class="severity">
                            ${escapeHtml(finding.severity || "UNSPECIFIED")}
                        </span>
                        <span class="category">
                            ${escapeHtml(
                (finding.category || "General").replace(/_/g, " ")
            )}
                        </span>
                    </div>

                    <h2>${index + 1}. ${escapeHtml(finding.title || "Untitled finding")}</h2>

                    <h3>Description</h3>
                    <p>${escapeHtml(finding.description || "No description available.")}</p>

                    ${finding.suggestedFix ? `
                        <h3>Suggested fix</h3>
                        <p>${escapeHtml(finding.suggestedFix)}</p>
                    ` : ""}

                    ${finding.correctedCode ? `
                        <h3>Corrected code</h3>
                        <pre>${escapeHtml(finding.correctedCode)}</pre>
                    ` : ""}
                </section>
            `).join("")
            : `<p class="empty">No issues were reported for this review.</p>`;

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            window.alert(
                "Pop-up blocked. Please allow pop-ups to export the review PDF."
            );
            return;
        }

        const reviewDate = formatDate(selectedReview.createdAt);
        const generatedAt = new Date().toLocaleString("en-IN");

        printWindow.document.write(`
            <!doctype html>
            <html lang="en">
            <head>
                <meta charset="UTF-8" />
                <title>Code Review #${escapeHtml(selectedReview.reviewId)}</title>

                <style>
                    * {
                        box-sizing: border-box;
                    }

                    body {
                        margin: 0;
                        padding: 34px;
                        color: #171717;
                        background: #fff;
                        font-family: Arial, sans-serif;
                        font-size: 12px;
                        line-height: 1.6;
                    }

                    .header {
                        display: flex;
                        justify-content: space-between;
                        gap: 20px;
                        padding-bottom: 18px;
                        border-bottom: 2px solid #242424;
                    }

                    h1 {
                        margin: 0;
                        font-size: 25px;
                    }

                    .subtitle {
                        color: #666;
                    }

                    .brand {
                        color: #4f46e5;
                        font-weight: bold;
                    }

                    .meta {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 30px;
                        margin: 20px 0;
                        color: #666;
                        font-size: 10px;
                    }

                    .meta strong {
                        display: block;
                        margin-top: 4px;
                        color: #171717;
                        font-size: 13px;
                    }

                    h2 {
                        font-size: 15px;
                    }

                    h3 {
                        margin: 13px 0 4px;
                        color: #555;
                        font-size: 10px;
                        text-transform: uppercase;
                    }

                    p {
                        white-space: pre-wrap;
                        overflow-wrap: anywhere;
                    }

                    .summary,
                    .source,
                    .finding {
                        margin: 18px 0;
                        padding: 15px;
                        border: 1px solid #ddd;
                        border-radius: 7px;
                    }

                    .section-title {
                        margin-top: 24px;
                        color: #555;
                        font-size: 11px;
                        text-transform: uppercase;
                    }

                    pre {
                        padding: 12px;
                        white-space: pre-wrap;
                        overflow-wrap: anywhere;
                        word-break: break-word;
                        color: #222;
                        background: #f5f5f5;
                        border: 1px solid #e5e5e5;
                        border-radius: 5px;
                        font-family: Consolas, monospace;
                        font-size: 10px;
                    }

                    .finding-meta {
                        display: flex;
                        gap: 9px;
                        align-items: center;
                    }

                    .severity {
                        padding: 3px 8px;
                        border-radius: 4px;
                        background: #fee2e2;
                        color: #b91c1c;
                        font-size: 9px;
                        font-weight: bold;
                    }

                    .category {
                        color: #666;
                        font-size: 10px;
                    }

                    .empty {
                        color: #666;
                    }

                    .footer {
                        margin-top: 28px;
                        padding-top: 10px;
                        border-top: 1px solid #ddd;
                        color: #777;
                        font-size: 9px;
                    }

                    @page {
                        size: A4;
                        margin: 14mm;
                    }

                    @media print {
                        body {
                            padding: 0;
                        }

                        .finding,
                        .summary,
                        .source {
                            break-inside: avoid;
                        }
                    }
                </style>
            </head>

            <body>
                <header class="header">
                    <div>
                        <h1>Code Review Report</h1>
                        <p class="subtitle">
                            AI-powered code analysis report
                        </p>
                    </div>

                    <div class="brand">CodePulse AI</div>
                </header>

                <div class="meta">
                    <div>
                        Review ID
                        <strong>#${escapeHtml(selectedReview.reviewId)}</strong>
                    </div>

                    <div>
                        Review Date
                        <strong>${escapeHtml(reviewDate)}</strong>
                    </div>

                    <div>
                        Findings
                        <strong>${findings.length}</strong>
                    </div>
                </div>

                <h2 class="section-title">Review Summary</h2>

                <section class="summary">
                    <p>${escapeHtml(selectedReview.summary || "No summary available.")}</p>
                </section>

                ${selectedReview.sourceCode ? `
                    <h2 class="section-title">Submitted Source Code</h2>
                    <section class="source">
                        <pre>${escapeHtml(selectedReview.sourceCode)}</pre>
                    </section>
                ` : ""}

                <h2 class="section-title">Findings (${findings.length})</h2>

                ${findingsHtml}

                <footer class="footer">
                    Generated by CodePulse AI on ${escapeHtml(generatedAt)}.
                    Report for review #${escapeHtml(selectedReview.reviewId)}.
                </footer>

                <script>
                    window.onload = function () {
                        window.focus();
                        window.print();
                    };
                <\/script>
            </body>
            </html>
        `);

        printWindow.document.close();
    };

    const totalPages = pageData?.totalPages || 0;
    const totalReviews = pageData?.totalElements || 0;

    const filterOptions = [
        ["ALL", "All reviews"],
        ["GOOD", "Approved"],
        ["NEEDS_IMPROVEMENT", "Needs fix"],
        ["POOR", "Blocked"],
    ];

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-7">

            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-[11px] text-[#737373]">
                        <span>Workspace</span>
                        <span>/</span>
                        <span className="text-[#aaa]">
                            Review History
                        </span>
                    </div>

                    <h1 className="text-[26px] font-semibold tracking-[-0.04em] text-white sm:text-[30px]">
                        Review History
                    </h1>

                    <p className="mt-2 text-[13px] text-[#858585]">
                        Track, inspect and export your previous AI code reviews.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={exportCsv}
                        disabled={!filteredReviews.length || loading}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#303030] bg-[#111] px-3 text-xs font-medium text-[#bbb] transition hover:border-[#505050] hover:bg-[#181818] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <IconDownload className="h-3.5 w-3.5" />
                        Export CSV
                    </button>

                    <button
                        type="button"
                        onClick={() => setRefreshKey((key) => key + 1)}
                        disabled={loading}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#303030] bg-[#111] px-3 text-xs font-medium text-[#bbb] transition hover:border-[#505050] hover:bg-[#181818] disabled:opacity-40"
                    >
                        <IconRefresh
                            className={`h-3.5 w-3.5 ${
                                loading ? "animate-spin" : ""
                            }`}
                        />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#262626] bg-[#0d0d0d] p-4">
                    <p className="text-xs text-[#858585]">Total reviews</p>
                    <p className="mt-3 text-2xl font-semibold text-white tabular-nums">
                        {loading ? "—" : totalReviews}
                    </p>
                    <p className="mt-1 text-[10px] text-[#666]">
                        Saved in your account
                    </p>
                </div>

                <div className="rounded-xl border border-[#262626] bg-[#0d0d0d] p-4">
                    <p className="text-xs text-[#858585]">Reviews on this page</p>
                    <p className="mt-3 text-2xl font-semibold text-white tabular-nums">
                        {loading ? "—" : reviews.length}
                    </p>
                    <p className="mt-1 text-[10px] text-[#666]">
                        Reviews loaded
                    </p>
                </div>

                <div className="rounded-xl border border-[#262626] bg-[#0d0d0d] p-4">
                    <p className="text-xs text-[#858585]">Filtered results</p>
                    <p className="mt-3 text-2xl font-semibold text-white tabular-nums">
                        {loading ? "—" : filteredReviews.length}
                    </p>
                    <p className="mt-1 text-[10px] text-[#666]">
                        Matching current filters
                    </p>
                </div>
            </div>

            {/* Search and filters */}
            <section className="rounded-xl border border-[#262626] bg-[#0d0d0d] p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                    <div className="relative w-full lg:max-w-md">
                        <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666]" />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setPage(0);
                            }}
                            placeholder="Search summary or review ID..."
                            aria-label="Search review history"
                            className="h-10 w-full rounded-lg border border-[#303030] bg-[#090909] pl-10 pr-3 text-xs text-white outline-none transition placeholder:text-[#666] focus:border-indigo-500"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {filterOptions.map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => {
                                    setStatusFilter(key);
                                    setPage(0);
                                }}
                                aria-pressed={statusFilter === key}
                                className={`rounded-lg border px-3 py-2 text-[11px] font-medium transition ${
                                    statusFilter === key
                                        ? "border-indigo-400/30 bg-indigo-500/10 text-indigo-300"
                                        : "border-transparent bg-[#151515] text-[#929292] hover:border-[#333] hover:text-white"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Error */}
            {error && (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-xs leading-5 text-red-300">
                    <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Review table */}
            <section className="overflow-hidden rounded-xl border border-[#262626] bg-[#0d0d0d]">

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="text-sm font-semibold text-white">
                            All code reviews
                        </h2>
                        <p className="mt-1 text-[11px] text-[#777]">
                            Review records and assessment details
                        </p>
                    </div>

                    <span className="rounded-md border border-[#303030] bg-[#151515] px-2.5 py-1 text-[10px] text-[#999]">
                        {filteredReviews.length} shown
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-52 items-center justify-center text-xs text-[#777]">
                        <IconRefresh className="mr-2 h-4 w-4 animate-spin" />
                        Loading review history...
                    </div>
                ) : filteredReviews.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#292929] bg-[#151515] text-indigo-300">
                            <IconHistory className="h-5 w-5" />
                        </div>

                        <h3 className="mt-4 text-sm font-semibold text-white">
                            No reviews found
                        </h3>

                        <p className="mt-2 max-w-sm text-xs leading-5 text-[#777]">
                            No records match the current search or assessment
                            filter. Try changing your filters or start a new
                            code review.
                        </p>

                        {(search || statusFilter !== "ALL") && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setStatusFilter("ALL");
                                    setPage(0);
                                }}
                                className="mt-4 text-xs font-medium text-indigo-300 hover:text-indigo-200"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left">
                            <thead>
                            <tr className="border-b border-[#262626] bg-[#111] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                                <th className="px-5 py-3.5 sm:px-6">Review</th>
                                <th className="px-4 py-3.5">Assessment</th>
                                <th className="px-4 py-3.5">Findings</th>
                                <th className="px-4 py-3.5">Date</th>
                                <th className="px-5 py-3.5 text-right sm:px-6">Action</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredReviews.map((review) => {
                                const meta = getAssessmentMeta(
                                    review.overallAssessment
                                );

                                return (
                                    <tr
                                        key={review.reviewId}
                                        className="border-b border-[#202020] last:border-0 transition hover:bg-white/[0.025]"
                                    >
                                        <td className="max-w-[360px] px-5 py-4 sm:px-6">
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
                                                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-medium ${meta.pill}`}
                                                >
                                                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                                                    {meta.label}
                                                </span>
                                        </td>

                                        <td className="px-4 py-4 text-xs tabular-nums text-[#aaa]">
                                            {review.findingCount ?? 0}
                                        </td>

                                        <td className="px-4 py-4 text-xs text-[#888]">
                                            {formatDate(review.createdAt)}
                                        </td>

                                        <td className="px-5 py-4 text-right sm:px-6">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openReviewDetails(review.reviewId)
                                                }
                                                className="inline-flex items-center gap-1.5 rounded-md border border-[#303030] px-2.5 py-1.5 text-[10px] font-medium text-[#bbb] transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-300"
                                            >
                                                Inspect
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

                {/* Corrected pagination */}
                {!loading && filteredReviews.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-[#262626] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">

                        <p className="text-[11px] text-[#777]">
                            {(search.trim() || statusFilter !== "ALL") ? (
                                <>
                                    Showing{" "}
                                    <span className="font-medium text-[#ddd]">
                        {filteredReviews.length}
                    </span>{" "}
                                    matching{" "}
                                    {filteredReviews.length === 1 ? "review" : "reviews"}
                                    {" "}on this page
                                </>
                            ) : totalReviews > 0 ? (
                                <>
                                    Showing{" "}
                                    <span className="font-medium text-[#ddd]">
                        {page * pageSize + 1}
                                        {"–"}
                                        {Math.min(
                                            page * pageSize + reviews.length,
                                            totalReviews
                                        )}
                    </span>
                                    {" "}of{" "}
                                    <span className="font-medium text-[#ddd]">
                        {totalReviews}
                    </span>
                                    {" "}reviews
                                </>
                            ) : (
                                "No review records"
                            )}
                        </p>

                        {totalPages > 0 && (
                            <div className="flex items-center gap-2">

                <span className="mr-2 text-[11px] text-[#777]">
                    Page {page + 1} of {totalPages}
                </span>

                                <button
                                    type="button"
                                    disabled={page === 0 || loading}
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(0, current - 1)
                                        )
                                    }
                                    className="rounded-lg border border-[#303030] bg-[#151515] px-3 py-2 text-[11px] font-medium text-[#bbb] transition hover:border-[#505050] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    disabled={
                                        page + 1 >= totalPages || loading
                                    }
                                    onClick={() =>
                                        setPage((current) => current + 1)
                                    }
                                    className="rounded-lg border border-[#303030] bg-[#151515] px-3 py-2 text-[11px] font-medium text-[#bbb] transition hover:border-[#505050] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                    Next
                                </button>

                            </div>
                        )}
                    </div>
                )}
            </section>

            {/* Review details modal */}
            {selectedReview && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeDetails();
                        }
                    }}
                >
                    <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#303030] bg-[#101010] shadow-2xl">

                        <div className="flex items-center justify-between border-b border-[#292929] px-5 py-4 sm:px-6">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#777]">
                                    Review details
                                </p>

                                <h2 className="mt-1 text-sm font-semibold text-white">
                                    Review #{selectedReview.reviewId}
                                </h2>

                                {selectedReview.createdAt && (
                                    <p className="mt-1 text-[10px] text-[#777]">
                                        {formatDate(selectedReview.createdAt)}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={exportSelectedReviewPdf}
                                    disabled={detailLoading || !!detailError}
                                    className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/30 bg-indigo-500 px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <IconDownload className="h-3.5 w-3.5" />
                                    Export PDF
                                </button>

                                <button
                                    type="button"
                                    onClick={closeDetails}
                                    aria-label="Close review details"
                                    className="rounded-lg border border-transparent p-2 text-[#888] transition hover:border-[#333] hover:bg-[#1b1b1b] hover:text-white"
                                >
                                    <IconClose className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
                            {detailLoading ? (
                                <div className="flex min-h-48 items-center justify-center text-xs text-[#777]">
                                    <IconRefresh className="mr-2 h-4 w-4 animate-spin" />
                                    Loading review details...
                                </div>
                            ) : detailError ? (
                                <div className="rounded-lg border border-red-500/20 bg-red-500/[0.06] p-4 text-xs text-red-300">
                                    {detailError}
                                </div>
                            ) : (
                                <>
                                    <div className="rounded-lg border border-[#303030] bg-[#151515] p-4">
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#777]">
                                            Summary
                                        </p>

                                        <p className="mt-2 text-sm leading-6 text-[#ddd]">
                                            {selectedReview.summary ||
                                                "No summary available."}
                                        </p>
                                    </div>

                                    {selectedReview.sourceCode && (
                                        <div>
                                            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#888]">
                                                Submitted source code
                                            </h3>

                                            <pre className="max-h-60 overflow-auto rounded-lg border border-[#292929] bg-[#080808] p-4 text-xs leading-relaxed text-[#ccc] code-font">
                                                {selectedReview.sourceCode}
                                            </pre>
                                        </div>
                                    )}

                                    <div>
                                        <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#888]">
                                            Findings (
                                            {selectedReview.findings?.length || 0}
                                            )
                                        </h3>

                                        {Array.isArray(selectedReview.findings) &&
                                        selectedReview.findings.length > 0 ? (
                                            <div className="space-y-3">
                                                {selectedReview.findings.map(
                                                    (finding, index) => (
                                                        <div
                                                            key={
                                                                finding.findingId ||
                                                                index
                                                            }
                                                            className="rounded-lg border border-[#292929] bg-[#141414] p-4"
                                                        >
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span
                                                                    className={`rounded-md border px-2 py-1 text-[10px] font-semibold uppercase ${getSeverityStyle(
                                                                        finding.severity
                                                                    )}`}
                                                                >
                                                                    {finding.severity}
                                                                </span>

                                                                <span className="text-[10px] text-[#888]">
                                                                    {finding.category?.replace(
                                                                        /_/g,
                                                                        " "
                                                                    )}
                                                                </span>
                                                            </div>

                                                            <h4 className="mt-3 text-sm font-semibold text-white">
                                                                {finding.title}
                                                            </h4>

                                                            <p className="mt-2 text-xs leading-5 text-[#999]">
                                                                {finding.description}
                                                            </p>

                                                            {finding.suggestedFix && (
                                                                <div className="mt-3 rounded-md border border-emerald-500/15 bg-emerald-500/[0.05] p-3">
                                                                    <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
                                                                        Suggested fix
                                                                    </p>
                                                                    <p className="mt-1 text-xs leading-5 text-[#bbb]">
                                                                        {finding.suggestedFix}
                                                                    </p>
                                                                </div>
                                                            )}

                                                            {finding.correctedCode && (
                                                                <pre className="mt-3 overflow-x-auto rounded-lg border border-[#292929] bg-[#090909] p-3 text-[11px] leading-5 text-emerald-300 code-font">
                                                                    {finding.correctedCode}
                                                                </pre>
                                                            )}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <div className="rounded-lg border border-[#292929] bg-[#141414] px-4 py-8 text-center text-xs text-[#777]">
                                                No issues were reported for this review.
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ReviewHistory;