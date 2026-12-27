import { useMemo, useRef, useState } from "react";
import api from "../services/api";
import {
    IconAlert,
    IconCheck,
    IconCopy,
    IconFile,
    IconRefresh,
    IconSparkles,
    IconUpload,
} from "../components/Icons";

const severityStyles = {
    CRITICAL: "bg-red-500/15 text-red-300 border-red-500/30",
    HIGH: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    MEDIUM: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    LOW: "bg-sky-500/15 text-sky-300 border-sky-500/30",
};

const categoryStyles = {
    BUG: "text-red-400",
    SECURITY: "text-purple-300",
    PERFORMANCE: "text-amber-300",
    CODE_QUALITY: "text-emerald-300",
};

const assessmentBadge = {
    GOOD: { label: "Good Quality", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", score: 92 },
    NEEDS_IMPROVEMENT: { label: "Needs Improvement", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30", score: 68 },
    POOR: { label: "Critical Issues", cls: "bg-red-500/15 text-red-300 border-red-500/30", score: 42 },
};

const SAMPLE_JAVA = `public class PaymentService {
    public boolean verifyToken(String token, String expected) {
        if (token.equals(expected)) {
            return true;
        }
        System.out.println("Invalid token: " + token);
        return false;
    }
}`;

function formatLabel(value) {
    if (!value) return "Unknown";
    return value.replace(/_/g, " ");
}

function CodeReview() {
    const fileInputRef = useRef(null);

    const [code, setCode] = useState("");
    const [fileName, setFileName] = useState("");
    const [review, setReview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("ALL");
    const [dismissed, setDismissed] = useState({});
    const [copiedId, setCopiedId] = useState(null);

    const findings = useMemo(
        () => (Array.isArray(review?.findings) ? review.findings : []),
        [review]
    );

    const lineCount = code ? code.split("\n").length : 1;

    const tabCounts = useMemo(() => {
        const counts = { ALL: findings.length, BUG: 0, SECURITY: 0, PERFORMANCE: 0, CODE_QUALITY: 0 };
        findings.forEach((f) => {
            const cat = (f.category || "").toUpperCase();
            if (counts[cat] !== undefined) counts[cat] += 1;
        });
        return counts;
    }, [findings]);

    const filteredFindings = useMemo(() => {
        return findings.filter((f, idx) => {
            if (dismissed[idx]) return false;
            if (activeTab === "ALL") return true;
            return (f.category || "").toUpperCase() === activeTab;
        });
    }, [findings, activeTab, dismissed]);

    const handleFileSelection = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        try {
            const content = await file.text();
            setFileName(file.name);
            setCode(content);
            setError("");
        } catch {
            setError("Could not read the selected file.");
        }
    };

    const handleAnalyze = async () => {
        if (!code.trim()) {
            setError("Please paste source code or upload a file before analyzing.");
            return;
        }
        setLoading(true);
        setError("");
        setDismissed({});
        setActiveTab("ALL");

        try {
            const response = await api.analyzeCode(code);
            setReview(response);
        } catch (err) {
            setError(err.message || "AI code review failed. Ensure Ollama is running.");
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = async (value, id) => {
        if (!value) return;
        try {
            await navigator.clipboard.writeText(value);
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 1800);
        } catch {
            setError("Unable to copy to clipboard.");
        }
    };

    const handleApplyFix = (correctedCode) => {
        if (!correctedCode) return;
        setCode(correctedCode);
        setFileName((prev) => (prev ? `${prev} (patched)` : "patched-code.java"));
    };

    const handleReset = () => {
        setCode("");
        setFileName("");
        setReview(null);
        setError("");
        setDismissed({});
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const assessment = review
        ? assessmentBadge[(review.overallAssessment || "").toUpperCase()] || {
        label: formatLabel(review.overallAssessment),
        cls: "bg-slate-500/15 text-slate-300 border-slate-500/30",
        score: 75,
    }
        : null;

    return (
        <div className="space-y-5">
            {/* Top Action Header */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#232A38] bg-[#121620] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-lg font-bold text-white sm:text-xl">
                            AI Code Review Studio
                        </h1>
                        {assessment && (
                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${assessment.cls}`}>
                Score: {assessment.score}/100 · {assessment.label}
              </span>
                        )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                        Analyze Java or multi-language snippets for bugs, security leaks, performance, and maintainability.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".java,.js,.jsx,.ts,.tsx,.py,.go,.c,.cpp,.cs,.sql,.txt"
                        onChange={handleFileSelection}
                        className="hidden"
                    />

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#232A38] bg-[#171C28] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-[#333E54]"
                    >
                        <IconUpload className="h-3.5 w-3.5" />
                        Upload File
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setCode(SAMPLE_JAVA);
                            setFileName("PaymentService.java");
                            setError("");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#232A38] bg-[#171C28] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-[#333E54] hover:text-white"
                    >
                        Load Sample
                    </button>

                    <button
                        type="button"
                        onClick={handleAnalyze}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:bg-[#4F46E5] disabled:opacity-60"
                    >
                        {loading ? (
                            <IconRefresh className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <IconSparkles className="h-3.5 w-3.5" />
                        )}
                        {loading ? "Analyzing..." : "Run AI Review"}
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <IconAlert className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Split IDE Workspace */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                {/* Left/Center Code Editor */}
                <div className="flex flex-col overflow-hidden rounded-2xl border border-[#232A38] bg-[#0D1017] xl:col-span-7">
                    <div className="flex items-center justify-between border-b border-[#232A38] bg-[#121620] px-4 py-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                            <IconFile className="h-4 w-4 shrink-0 text-indigo-400" />
                            <span className="truncate text-xs font-medium text-slate-200 code-font">
                {fileName || "untitled.java"}
              </span>
                            <span className="rounded bg-[#1E2433] px-1.5 py-0.5 text-[10px] text-slate-400 tabular-nums">
                {lineCount} lines
              </span>
                        </div>

                        {code && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="text-xs text-slate-400 transition hover:text-red-400"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    <div className="relative flex min-h-[460px] flex-1 overflow-auto">
                        {/* Line Numbers Gutter */}
                        <div
                            aria-hidden="true"
                            className="select-none border-r border-[#232A38]/70 bg-[#0B0D12] px-3 py-4 text-right text-xs leading-6 text-slate-600 code-font"
                        >
                            {Array.from({ length: Math.max(lineCount, 18) }).map((_, i) => (
                                <div key={i}>{i + 1}</div>
                            ))}
                        </div>

                        <textarea
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            spellCheck={false}
                            placeholder="// Paste your source code here or click 'Upload File'..."
                            className="w-full flex-1 resize-none bg-transparent p-4 text-xs leading-6 text-slate-100 placeholder-slate-600 outline-none code-font sm:text-[13px]"
                        />
                    </div>
                </div>

                {/* Right AI Review Insights Panel */}
                <div className="flex flex-col overflow-hidden rounded-2xl border border-[#232A38] bg-[#121620] xl:col-span-5">
                    <div className="flex items-center justify-between border-b border-[#232A38] px-4 py-3">
                        <h2 className="text-sm font-semibold text-white">
                            AI Review Insights
                        </h2>
                        <span className="rounded-full border border-[#232A38] bg-[#171C28] px-2.5 py-0.5 text-[11px] font-medium text-slate-300 tabular-nums">
              {findings.length} {findings.length === 1 ? "issue" : "issues"}
            </span>
                    </div>

                    {/* Filter Tabs */}
                    {review && (
                        <div className="flex gap-1 overflow-x-auto border-b border-[#232A38] px-3 py-2">
                            {[
                                ["ALL", `All (${tabCounts.ALL})`],
                                ["BUG", `Bugs (${tabCounts.BUG})`],
                                ["SECURITY", `Security (${tabCounts.SECURITY})`],
                                ["PERFORMANCE", `Perf (${tabCounts.PERFORMANCE})`],
                                ["CODE_QUALITY", `Quality (${tabCounts.CODE_QUALITY})`],
                            ].map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setActiveTab(key)}
                                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
                                        activeTab === key
                                            ? "bg-[#6366F1]/20 text-indigo-300 ring-1 ring-inset ring-[#6366F1]/40"
                                            : "text-slate-400 hover:bg-[#171C28] hover:text-slate-200"
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Insights Body */}
                    <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[540px]">
                        {loading ? (
                            <div className="flex h-64 flex-col items-center justify-center text-center">
                                <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500/30 border-t-indigo-400" />
                                <p className="mt-4 text-sm font-medium text-white">
                                    Analyzing with Ollama AI...
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    Checking bugs, vulnerabilities, and optimization patterns.
                                </p>
                            </div>
                        ) : !review ? (
                            <div className="flex h-64 flex-col items-center justify-center text-center px-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#232A38] bg-[#171C28] text-indigo-400">
                                    <IconSparkles className="h-5 w-5" />
                                </div>
                                <p className="mt-3 text-sm font-medium text-white">
                                    Ready to Review
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    Paste your code on the left and hit{" "}
                                    <span className="text-indigo-300 font-medium">Run AI Review</span>{" "}
                                    to generate structured inline suggestions.
                                </p>
                            </div>
                        ) : (
                            <>
                                {review.summary && (
                                    <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-3.5">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                                            Summary
                                        </p>
                                        <p className="mt-1 text-xs leading-relaxed text-slate-200">
                                            {review.summary}
                                        </p>
                                    </div>
                                )}

                                {filteredFindings.length === 0 ? (
                                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-5 text-center">
                                        <IconCheck className="mx-auto h-6 w-6 text-emerald-400" />
                                        <p className="mt-2 text-sm font-semibold text-emerald-300">
                                            Looks clean!
                                        </p>
                                        <p className="mt-1 text-xs text-slate-300">
                                            No active issues in this category.
                                        </p>
                                    </div>
                                ) : (
                                    filteredFindings.map((finding, idx) => {
                                        const sevKey = (finding.severity || "MEDIUM").toUpperCase();
                                        const catKey = (finding.category || "CODE_QUALITY").toUpperCase();
                                        const origIndex = findings.indexOf(finding);

                                        return (
                                            <div
                                                key={origIndex !== -1 ? origIndex : idx}
                                                className="rounded-xl border border-[#232A38] bg-[#0F1219] p-4 transition hover:border-[#333E54]"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                            <span
                                className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                    severityStyles[sevKey] || severityStyles.MEDIUM
                                }`}
                            >
                              {sevKey}
                            </span>
                                                        <span
                                                            className={`text-[11px] font-medium ${
                                                                categoryStyles[catKey] || "text-slate-400"
                                                            }`}
                                                        >
                              {formatLabel(catKey)}
                            </span>
                                                    </div>
                                                </div>

                                                <h3 className="mt-2.5 text-sm font-semibold text-white">
                                                    {finding.title}
                                                </h3>

                                                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                                    {finding.description}
                                                </p>

                                                {finding.suggestedFix && (
                                                    <div className="mt-3 rounded-lg border border-[#232A38] bg-[#121620] p-2.5">
                                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                                                            Suggested Fix
                                                        </p>
                                                        <p className="mt-1 text-xs text-slate-300">
                                                            {finding.suggestedFix}
                                                        </p>
                                                    </div>
                                                )}

                                                {finding.correctedCode && (
                                                    <div className="mt-3 overflow-hidden rounded-lg border border-[#232A38] bg-[#0B0D12]">
                                                        <div className="flex items-center justify-between border-b border-[#232A38] px-3 py-1.5">
                              <span className="text-[10px] font-medium text-slate-500">
                                Corrected Code
                              </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleCopy(finding.correctedCode, origIndex)}
                                                                className="inline-flex items-center gap-1 text-[10px] font-medium text-indigo-400 hover:text-indigo-300"
                                                            >
                                                                {copiedId === origIndex ? (
                                                                    <>
                                                                        <IconCheck className="h-3 w-3" /> Copied
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <IconCopy className="h-3 w-3" /> Copy
                                                                    </>
                                                                )}
                                                            </button>
                                                        </div>
                                                        <pre className="overflow-x-auto p-3 text-[11px] leading-relaxed text-emerald-200 code-font">
                              {finding.correctedCode}
                            </pre>
                                                    </div>
                                                )}

                                                <div className="mt-3 flex items-center gap-2">
                                                    {finding.correctedCode && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleApplyFix(finding.correctedCode)}
                                                            className="rounded-lg bg-[#6366F1] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#4F46E5]"
                                                        >
                                                            Apply Fix
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDismissed((prev) => ({ ...prev, [origIndex]: true }))
                                                        }
                                                        className="rounded-lg border border-[#232A38] bg-[#171C28] px-3 py-1.5 text-[11px] font-medium text-slate-300 transition hover:bg-[#1E2433]"
                                                    >
                                                        Dismiss
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CodeReview;