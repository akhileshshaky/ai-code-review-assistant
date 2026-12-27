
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
                pill: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
            };

        case "NEEDS_IMPROVEMENT":
            return {
                label: "Needs Fix",
                pill: "bg-amber-500/15 text-amber-300 border-amber-500/30",
            };

        case "POOR":
            return {
                label: "Blocked",
                pill: "bg-red-500/15 text-red-300 border-red-500/30",
            };

        default:
            return {
                label: assessment || "Reviewed",
                pill: "bg-slate-500/15 text-slate-300 border-slate-500/30",
            };
    }
}

function getSeverityStyle(severity) {
    switch ((severity || "").toUpperCase()) {
        case "CRITICAL":
            return "bg-red-500/15 text-red-300 border-red-500/30";

        case "HIGH":
            return "bg-orange-500/15 text-orange-300 border-orange-500/30";

        case "MEDIUM":
            return "bg-amber-500/15 text-amber-300 border-amber-500/30";

        case "LOW":
            return "bg-sky-500/15 text-sky-300 border-sky-500/30";

        default:
            return "bg-slate-500/15 text-slate-300 border-slate-500/30";
    }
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

    // Load paginated review history.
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
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadReviews();

        return () => {
            active = false;
        };
    }, [page, refreshKey]);

    // Filter reviews by search query and assessment.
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

    // Load a specific review and open the details modal.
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

    // Automatically open the review selected from Dashboard.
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

    // Export the currently filtered reviews as CSV.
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

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "code-review-history.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    const totalPages = pageData?.totalPages || 0;
    const totalReviews = pageData?.totalElements || 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Review History
                    </h1>

                    <p className="mt-1 text-sm text-slate-400">
                        {totalReviews} automated AI{" "}
                        {totalReviews === 1 ? "review" : "reviews"}{" "}
                        saved in your account
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={exportCsv}
                        disabled={!filteredReviews.length}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#232A38] bg-[#121620] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-[#333E54] disabled:opacity-40"
                    >
                        <IconDownload className="h-3.5 w-3.5" />
                        Export CSV
                    </button>

                    <button
                        type="button"
                        onClick={() => setRefreshKey((key) => key + 1)}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#232A38] bg-[#121620] px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-[#333E54] disabled:opacity-50"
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

            {/* Filter Bar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#232A38] bg-[#121620] p-3.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1 lg:max-w-sm">
                    <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by summary or review ID..."
                        className="w-full rounded-lg border border-[#232A38] bg-[#0B0D12] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-[#6366F1]"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                    {[
                        ["ALL", "All"],
                        ["GOOD", "Approved"],
                        ["NEEDS_IMPROVEMENT", "Needs Fix"],
                        ["POOR", "Blocked"],
                    ].map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setStatusFilter(key)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                statusFilter === key
                                    ? "bg-[#6366F1]/20 text-indigo-300 ring-1 ring-inset ring-[#6366F1]/40"
                                    : "text-slate-400 hover:bg-[#171C28] hover:text-slate-200"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <IconAlert className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* History Data Table */}
            <div className="overflow-hidden rounded-2xl border border-[#232A38] bg-[#121620]">
                {loading ? (
                    <div className="p-10 text-center text-sm text-slate-400">
                        Loading review history...
                    </div>
                ) : filteredReviews.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#232A38] bg-[#171C28] text-indigo-400">
                            <IconHistory className="h-5 w-5" />
                        </div>

                        <p className="mt-3 text-sm font-semibold text-white">
                            No reviews found
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Adjust your filters or run a new AI code review.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left text-sm">
                            <thead>
                            <tr className="border-b border-[#232A38] bg-[#0F1219] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                <th className="px-5 py-3">Review</th>
                                <th className="px-5 py-3">Assessment</th>
                                <th className="px-5 py-3">Issues Found</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3">Date</th>
                                <th className="px-5 py-3 text-right">
                                    Action
                                </th>
                            </tr>
                            </thead>

                            <tbody className="divide-y divide-[#232A38]/60">
                            {filteredReviews.map((review) => {
                                const meta = getAssessmentMeta(
                                    review.overallAssessment
                                );

                                return (
                                    <tr
                                        key={review.reviewId}
                                        className="transition hover:bg-[#171C28]/70"
                                    >
                                        <td className="px-5 py-3.5">
                                            <p className="max-w-sm truncate font-medium text-white">
                                                {review.summary ||
                                                    `Code Review #${review.reviewId}`}
                                            </p>

                                            <p className="text-[11px] text-slate-500 code-font">
                                                #{review.reviewId}
                                            </p>
                                        </td>

                                        <td className="px-5 py-3.5 text-xs text-slate-300">
                                            {meta.label}
                                        </td>

                                        <td className="px-5 py-3.5 text-xs text-slate-300 tabular-nums">
                                            {review.findingCount ?? 0}{" "}
                                            {(review.findingCount ?? 0) === 1
                                                ? "issue"
                                                : "issues"}
                                        </td>

                                        <td className="px-5 py-3.5">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.pill}`}
                                                >
                                                    {meta.label}
                                                </span>
                                        </td>

                                        <td className="px-5 py-3.5 text-xs text-slate-400">
                                            {formatDate(review.createdAt)}
                                        </td>

                                        <td className="px-5 py-3.5 text-right">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openReviewDetails(
                                                        review.reviewId
                                                    )
                                                }
                                                className="rounded-lg border border-[#232A38] bg-[#171C28] px-3 py-1.5 text-xs font-medium text-indigo-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10"
                                            >
                                                Inspect
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination Footer */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-[#232A38] px-5 py-3.5 text-xs text-slate-400">
                        <span>
                            Page{" "}
                            <strong className="text-white">
                                {page + 1}
                            </strong>{" "}
                            of{" "}
                            <strong className="text-white">
                                {totalPages}
                            </strong>
                        </span>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page === 0}
                                onClick={() =>
                                    setPage((current) =>
                                        Math.max(0, current - 1)
                                    )
                                }
                                className="rounded-lg border border-[#232A38] bg-[#171C28] px-3 py-1.5 text-slate-200 transition hover:bg-[#1E2433] disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                type="button"
                                disabled={page + 1 >= totalPages}
                                onClick={() =>
                                    setPage((current) => current + 1)
                                }
                                className="rounded-lg border border-[#232A38] bg-[#171C28] px-3 py-1.5 text-slate-200 transition hover:bg-[#1E2433] disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Review Details Modal */}
            {selectedReview && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
                    <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#232A38] bg-[#121620] shadow-2xl">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-[#232A38] px-6 py-4">
                            <div>
                                <h2 className="text-base font-bold text-white">
                                    Review #{selectedReview.reviewId}
                                </h2>

                                {selectedReview.createdAt && (
                                    <p className="text-xs text-slate-500">
                                        {formatDate(selectedReview.createdAt)}
                                    </p>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={closeDetails}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1E2433] hover:text-white"
                            >
                                <IconClose className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="flex-1 space-y-5 overflow-y-auto p-6">
                            {detailLoading ? (
                                <div className="py-12 text-center text-sm text-slate-400">
                                    Loading review details...
                                </div>
                            ) : detailError ? (
                                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                                    {detailError}
                                </div>
                            ) : (
                                <>
                                    {/* Summary */}
                                    <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-4">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                                            Summary
                                        </p>

                                        <p className="mt-1 text-sm text-slate-200">
                                            {selectedReview.summary ||
                                                "No summary available."}
                                        </p>
                                    </div>

                                    {/* Submitted Source Code */}
                                    {selectedReview.sourceCode && (
                                        <div>
                                            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                Submitted Source Code
                                            </h3>

                                            <pre className="max-h-60 overflow-auto rounded-xl border border-[#232A38] bg-[#0B0D12] p-4 text-xs leading-relaxed text-slate-200 code-font">
                                                {selectedReview.sourceCode}
                                            </pre>
                                        </div>
                                    )}

                                    {/* Findings */}
                                    <div>
                                        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                            Findings (
                                            {selectedReview.findings?.length || 0}
                                            )
                                        </h3>

                                        {Array.isArray(
                                            selectedReview.findings
                                        ) &&
                                        selectedReview.findings.length > 0 ? (
                                            <div className="space-y-3">
                                                {selectedReview.findings.map(
                                                    (finding, index) => (
                                                        <div
                                                            key={
                                                                finding.findingId ||
                                                                index
                                                            }
                                                            className="rounded-xl border border-[#232A38] bg-[#0F1219] p-4"
                                                        >
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span
                                                                    className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${getSeverityStyle(
                                                                        finding.severity
                                                                    )}`}
                                                                >
                                                                    {finding.severity}
                                                                </span>

                                                                <span className="text-[11px] text-slate-400">
                                                                    {finding.category?.replace(
                                                                        /_/g,
                                                                        " "
                                                                    )}
                                                                </span>
                                                            </div>

                                                            <h4 className="mt-2 text-sm font-semibold text-white">
                                                                {finding.title}
                                                            </h4>

                                                            <p className="mt-1 text-xs text-slate-400">
                                                                {finding.description}
                                                            </p>

                                                            {finding.suggestedFix && (
                                                                <p className="mt-2 text-xs text-emerald-300">
                                                                    Fix:{" "}
                                                                    {finding.suggestedFix}
                                                                </p>
                                                            )}

                                                            {finding.correctedCode && (
                                                                <pre className="mt-2 overflow-x-auto rounded-lg border border-[#232A38] bg-[#0B0D12] p-3 text-[11px] text-emerald-200 code-font">
                                                                    {finding.correctedCode}
                                                                </pre>
                                                            )}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-slate-400">
                                                No issues were reported for this review.
                                            </p>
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
