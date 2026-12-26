
import { useEffect, useRef, useState } from "react";
import api from "../services/api";

function formatDate(dateString) {
    if (!dateString) return "Date unavailable";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getSeverityStyle(severity) {
    switch (severity?.toUpperCase()) {
        case "CRITICAL":
            return "bg-red-500/15 text-red-400 border-red-500/30";
        case "HIGH":
            return "bg-orange-500/15 text-orange-400 border-orange-500/30";
        case "MEDIUM":
            return "bg-yellow-500/15 text-yellow-400 border-yellow-500/30";
        case "LOW":
            return "bg-blue-500/15 text-blue-400 border-blue-500/30";
        default:
            return "bg-slate-500/15 text-slate-400 border-slate-500/30";
    }
}

function ReviewHistory() {
    const [reviews, setReviews] = useState([]);
    const [page, setPage] = useState(0);
    const [pageData, setPageData] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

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

                setReviews(data?.content || []);
                setPageData(data);
            } catch (err) {
                if (!active) return;

                setError(
                    err.message || "Unable to load review history."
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

    const openReviewDetails = async (reviewId) => {
        const requestId = ++detailRequestId.current;

        setSelectedReview(null);
        setDetailError("");
        setDetailLoading(true);

        try {
            const data = await api.getReviewDetails(reviewId);

            if (requestId === detailRequestId.current) {
                setSelectedReview(data);
            }
        } catch (err) {
            if (requestId === detailRequestId.current) {
                setDetailError(
                    err.message || "Unable to load review details."
                );
            }
        } finally {
            if (requestId === detailRequestId.current) {
                setDetailLoading(false);
            }
        }
    };

    const closeDetails = () => {
        detailRequestId.current += 1;
        setDetailLoading(false);
        setSelectedReview(null);
        setDetailError("");
    };

    const totalPages = pageData?.totalPages || 0;
    const totalReviews = pageData?.totalElements || 0;

    return (
        <main className="mx-auto w-full min-w-0 max-w-7xl space-y-6 text-white">

            {/* Page Header */}
            <header>
                <p className="text-xs font-semibold tracking-wider text-violet-400 sm:text-sm">
                    REVIEW MANAGEMENT
                </p>

                <h1 className="mt-2 text-2xl font-bold sm:text-3xl lg:text-4xl">
                    Review History
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                    View your previous AI-powered code reviews,
                    findings and improvement suggestions.
                </p>
            </header>

            {/* Summary */}
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <p className="text-sm text-slate-400">
                    Total Reviews
                </p>

                <p className="mt-2 text-3xl font-bold text-white">
                    {loading ? "..." : totalReviews}
                </p>
            </section>

            {/* Error */}
            {error && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
                >
                    {error}

                    <button
                        type="button"
                        onClick={() => setRefreshKey((current) => current + 1)}
                        className="ml-3 underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Review List */}
            <section className="space-y-4">

                {loading && (
                    <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
                        Loading review history...
                    </div>
                )}

                {!loading && !error && reviews.length === 0 && (
                    <div className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-12 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-3xl text-violet-400">
                            ◈
                        </div>

                        <h2 className="mt-5 text-xl font-semibold">
                            No reviews yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                            Your completed AI code reviews will
                            appear here.
                        </p>
                    </div>
                )}

                {!loading && !error && reviews.map((review) => (
                    <article
                        key={review.reviewId}
                        className="rounded-xl border border-slate-800 bg-slate-900 p-4 transition hover:border-violet-500/40 sm:p-6"
                    >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-semibold text-violet-400">
                                        REVIEW #{review.reviewId}
                                    </span>

                                    <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300">
                                        {review.overallAssessment || "UNASSESSED"}
                                    </span>
                                </div>

                                <h2 className="mt-3 text-base font-semibold leading-6 text-white sm:text-lg">
                                    {review.summary || "Code review"}
                                </h2>

                                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400 sm:text-sm">
                                    <span>
                                        Findings: {review.findingCount ?? 0}
                                    </span>

                                    <span>
                                        {formatDate(review.createdAt)}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => openReviewDetails(review.reviewId)}
                                className="shrink-0 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500"
                            >
                                View Details
                            </button>
                        </div>
                    </article>
                ))}
            </section>

            {/* Pagination */}
            {!loading && !error && totalPages > 0 && (
                <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row">
                    <p className="text-sm text-slate-400">
                        Page {page + 1} of {totalPages}
                        {" · "}
                        {totalReviews} reviews
                    </p>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            disabled={page === 0}
                            onClick={() => setPage((current) => current - 1)}
                            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={page + 1 >= totalPages}
                            onClick={() => setPage((current) => current + 1)}
                            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Review Details */}
            {(detailLoading || detailError || selectedReview) && (
                <section className="rounded-xl border border-violet-500/30 bg-slate-900 p-4 sm:p-6">

                    <div className="flex items-center justify-between gap-3">
                        <h2 className="text-xl font-bold">
                            Review Details
                        </h2>

                        <button
                            type="button"
                            onClick={closeDetails}
                            className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
                        >
                            Close
                        </button>
                    </div>

                    {detailLoading && (
                        <p className="py-8 text-center text-slate-400">
                            Loading review details...
                        </p>
                    )}

                    {detailError && (
                        <p role="alert" className="mt-5 text-sm text-red-400">
                            {detailError}
                        </p>
                    )}

                    {selectedReview && (
                        <div className="mt-6 space-y-6">

                            <div>
                                <p className="text-xs font-semibold text-violet-400">
                                    OVERALL ASSESSMENT
                                </p>

                                <p className="mt-2 font-semibold">
                                    {selectedReview.overallAssessment}
                                </p>

                                <p className="mt-3 text-sm leading-6 text-slate-300">
                                    {selectedReview.summary}
                                </p>

                                <p className="mt-2 text-xs text-slate-500">
                                    {formatDate(selectedReview.createdAt)}
                                </p>
                            </div>

                            {/* Source Code */}
                            <div>
                                <h3 className="mb-3 font-semibold">
                                    Submitted Source Code
                                </h3>

                                <pre className="max-h-96 overflow-auto rounded-lg border border-slate-700 bg-slate-950 p-4 text-xs leading-6 text-slate-300 sm:text-sm">
                                    <code>
                                        {selectedReview.sourceCode || "No source code available."}
                                    </code>
                                </pre>
                            </div>

                            {/* Findings */}
                            <div>
                                <h3 className="mb-4 font-semibold">
                                    Findings ({selectedReview.findings?.length || 0})
                                </h3>

                                {!selectedReview.findings?.length && (
                                    <p className="text-sm text-slate-400">
                                        No findings available.
                                    </p>
                                )}

                                <div className="space-y-4">
                                    {selectedReview.findings?.map((finding) => (
                                        <article
                                            key={finding.findingId}
                                            className="rounded-lg border border-slate-700 bg-slate-950 p-4"
                                        >
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-semibold text-white">
                                                    {finding.title}
                                                </span>

                                                <span className={`rounded-full border px-2.5 py-1 text-xs ${getSeverityStyle(finding.severity)}`}>
                                                    {finding.severity}
                                                </span>

                                                <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                                                    {finding.category}
                                                </span>
                                            </div>

                                            <p className="mt-3 text-sm leading-6 text-slate-400">
                                                {finding.description}
                                            </p>

                                            <div className="mt-4">
                                                <h4 className="text-xs font-semibold text-emerald-400">
                                                    SUGGESTED FIX
                                                </h4>

                                                <p className="mt-2 text-sm leading-6 text-slate-300">
                                                    {finding.suggestedFix || "No suggestion available."}
                                                </p>
                                            </div>

                                            {finding.correctedCode && (
                                                <div className="mt-4">
                                                    <h4 className="text-xs font-semibold text-violet-400">
                                                        CORRECTED CODE
                                                    </h4>

                                                    <pre className="mt-2 max-h-80 overflow-auto rounded-lg bg-slate-900 p-3 text-xs leading-6 text-slate-300">
                                                        <code>
                                                            {finding.correctedCode}
                                                        </code>
                                                    </pre>
                                                </div>
                                            )}
                                        </article>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            )}
        </main>
    );
}

export default ReviewHistory;
