
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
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
    CRITICAL: "border-red-500/20 bg-red-500/10 text-red-400",
    HIGH: "border-orange-500/20 bg-orange-500/10 text-orange-400",
    MEDIUM: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    LOW: "border-sky-500/20 bg-sky-500/10 text-sky-400",
};

const categoryStyles = {
    BUG: "text-red-400",
    SECURITY: "text-purple-400",
    PERFORMANCE: "text-amber-400",
    CODE_QUALITY: "text-emerald-400",
};

const assessmentBadge = {
    GOOD: {
        label: "Good Quality",
        cls: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
        score: 92,
    },
    NEEDS_IMPROVEMENT: {
        label: "Needs Improvement",
        cls: "border-amber-500/20 bg-amber-500/10 text-amber-400",
        score: 68,
    },
    POOR: {
        label: "Critical Issues",
        cls: "border-red-500/20 bg-red-500/10 text-red-400",
        score: 42,
    },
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

const MAX_CODE_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILENAME_LENGTH = 255;

const ALLOWED_CODE_EXTENSIONS = new Set([
    "java", "py", "js", "ts", "jsx", "tsx",
    "cpp", "c", "h", "html", "css", "sql",
]);

const filterTabs = [
    ["ALL", "All"],
    ["BUG", "Bugs"],
    ["SECURITY", "Security"],
    ["PERFORMANCE", "Performance"],
    ["CODE_QUALITY", "Quality"],
];

function formatLabel(value) {
    if (!value) return "Unknown";
    return value.replace(/_/g, " ");
}

function getLanguage(fileName) {
    if (!fileName) return "Java";

    const extension = fileName.split(".").pop()?.toLowerCase();

    const languages = {
        java: "Java",
        py: "Python",
        js: "JavaScript",
        jsx: "React JSX",
        ts: "TypeScript",
        tsx: "React TSX",
        cpp: "C++",
        c: "C",
        h: "C Header",
        html: "HTML",
        css: "CSS",
        sql: "SQL",
    };

    return languages[extension] || "Source Code";
}

function CodeReview() {
    const location = useLocation();
    const fileInputRef = useRef(null);

    const [code, setCode] = useState(SAMPLE_JAVA);
    const [fileName, setFileName] = useState("PaymentService.java");
    const [projectName, setProjectName] = useState("");
    const [review, setReview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("ALL");
    const [dismissed, setDismissed] = useState({});
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const selectedProject = location.state?.project;

        if (selectedProject) {
            setProjectName(selectedProject.projectName || "");
            setFileName("");
            setCode("");
            setReview(null);
            setError("");
        }
    }, [location.state]);

    const handleFileSelection = async (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        setError("");

        try {
            if (file.name.length > MAX_FILENAME_LENGTH) {
                throw new Error(
                    "Filename must not exceed 255 characters."
                );
            }

            if (file.size === 0) {
                throw new Error("Selected file is empty.");
            }

            if (file.size > MAX_CODE_FILE_SIZE) {
                throw new Error(
                    "File size must not exceed 5 MB."
                );
            }

            const extension = file.name
                .split(".")
                .pop()
                ?.toLowerCase();

            if (
                !extension ||
                !ALLOWED_CODE_EXTENSIONS.has(extension)
            ) {
                throw new Error(
                    "Unsupported file type. Please select a supported source-code file."
                );
            }

            const content = await file.text();

            if (content.includes("\0")) {
                throw new Error(
                    "Binary files are not supported."
                );
            }

            setProjectName("");
            setFileName(file.name);
            setCode(content);
            setReview(null);
            setDismissed({});
            setActiveTab("ALL");
            setError("");

        } catch (err) {
            setError(
                err.message ||
                "Could not read the selected file."
            );
        } finally {
            event.target.value = "";
        }
    };

    const handleReview = async () => {
        if (!code.trim()) {
            setError("Please enter or upload source code first.");
            return;
        }

        setLoading(true);
        setError("");
        setReview(null);
        setDismissed({});
        setActiveTab("ALL");

        try {
            const response = await api.post("/reviews/analyze", {
                sourceCode: code,
                fileName: fileName || "SourceCode",
                projectName: projectName || null,
            });

            setReview(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Code review failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setCode("");
        setFileName("");
        setProjectName("");
        setReview(null);
        setError("");
        setDismissed({});
        setActiveTab("ALL");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setError("Unable to copy source code.");
        }
    };

    const findings = useMemo(() => {
        const items = review?.findings || [];

        return items.filter((finding) => {
            if (dismissed[finding.id]) {
                return false;
            }

            if (activeTab === "ALL") {
                return true;
            }

            return finding.category === activeTab;
        });
    }, [review, activeTab, dismissed]);

    const assessment =
        assessmentBadge[review?.overallAssessment] ||
        assessmentBadge.NEEDS_IMPROVEMENT;

    const totalFindings = review?.findings?.length || 0;

    const categoryCounts = useMemo(() => {
        const items = review?.findings || [];

        return items.reduce((counts, finding) => {
            const category = finding.category || "CODE_QUALITY";
            counts[category] = (counts[category] || 0) + 1;
            return counts;
        }, {});
    }, [review]);

    const handleDismiss = (findingId) => {
        setDismissed((previous) => ({
            ...previous,
            [findingId]: true,
        }));
    };

    const handleApplyFix = (finding) => {
        if (!finding.suggestedFix) {
            return;
        }

        setCode((previous) => {
            const original = finding.originalCode;

            if (original && previous.includes(original)) {
                return previous.replace(
                    original,
                    finding.suggestedFix
                );
            }

            return previous;
        });

        setReview(null);
        setError("");
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Code Review Studio
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Analyze your source code and identify potential issues.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={handleReset}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                    >
                        <IconRefresh size={16} />
                        Reset
                    </button>

                    <button
                        type="button"
                        onClick={handleReview}
                        disabled={loading || !code.trim()}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <IconSparkles size={16} />
                        {loading ? "Analyzing..." : "Analyze Code"}
                    </button>
                </div>
            </div>

            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
                >
                    <IconAlert size={18} />
                    <span>{error}</span>
                </div>
            )}

            <div className="grid gap-6 xl:grid-cols-2">
                <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
                        <div className="flex items-center gap-2">
                            <IconFile size={18} className="text-indigo-400" />
                            <span className="font-semibold text-white">
                                Source Code
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".java,.py,.js,.ts,.jsx,.tsx,.cpp,.c,.h,.html,.css,.sql"
                                onChange={handleFileSelection}
                                className="hidden"
                                id="code-file-input"
                            />

                            <label
                                htmlFor="code-file-input"
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
                            >
                                <IconUpload size={15} />
                                Upload File
                            </label>

                            <button
                                type="button"
                                onClick={handleCopy}
                                disabled={!code}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                            >
                                {copied ? (
                                    <IconCheck size={15} />
                                ) : (
                                    <IconCopy size={15} />
                                )}
                                {copied ? "Copied" : "Copy"}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/40 px-4 py-2">
                        <span className="text-xs text-slate-400">
                            {fileName || "Untitled source"}
                        </span>

                        <span className="text-xs text-slate-500">
                            {getLanguage(fileName)}
                        </span>
                    </div>

                    <textarea
                        value={code}
                        onChange={(event) => {
                            setCode(event.target.value);
                            setReview(null);
                            setError("");
                        }}
                        spellCheck={false}
                        placeholder="Paste your source code here or upload a code file..."
                        className="min-h-[480px] w-full resize-y bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-200 outline-none placeholder:text-slate-600"
                    />

                    <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3">
                        <span className="text-xs text-slate-500">
                            {code.split("\n").length} lines
                        </span>

                        <span className="text-xs text-slate-500">
                            {(new Blob([code]).size / 1024).toFixed(1)} KB
                        </span>
                    </div>
                </section>

                <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                    <div className="border-b border-slate-800 px-4 py-3">
                        <div className="flex items-center gap-2">
                            <IconSparkles
                                size={18}
                                className="text-indigo-400"
                            />
                            <span className="font-semibold text-white">
                                AI Review Results
                            </span>
                        </div>
                    </div>

                    {!review && !loading && (
                        <div className="flex min-h-[540px] flex-col items-center justify-center px-6 text-center">
                            <div className="mb-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-5">
                                <IconSparkles
                                    size={32}
                                    className="text-indigo-400"
                                />
                            </div>

                            <h2 className="text-lg font-semibold text-white">
                                Ready to review your code
                            </h2>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                                Upload or paste your source code, then select
                                Analyze Code to receive AI-powered feedback.
                            </p>
                        </div>
                    )}

                    {loading && (
                        <div className="flex min-h-[540px] flex-col items-center justify-center px-6 text-center">
                            <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-500" />

                            <h2 className="text-lg font-semibold text-white">
                                Analyzing your code...
                            </h2>

                            <p className="mt-2 text-sm text-slate-400">
                                AI is inspecting your source code.
                            </p>
                        </div>
                    )}

                    {review && (
                        <div className="space-y-5 p-4">
                            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Overall assessment
                                        </p>
                                        <h2 className="mt-1 text-xl font-bold text-white">
                                            {assessment.label}
                                        </h2>
                                    </div>

                                    <span
                                        className={`rounded-lg border px-3 py-2 text-sm font-semibold ${assessment.cls}`}
                                    >
                                        {assessment.score}/100
                                    </span>
                                </div>

                                {review.summary && (
                                    <p className="mt-4 text-sm leading-6 text-slate-300">
                                        {review.summary}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {[
                                    ["Total", totalFindings],
                                    ["Bugs", categoryCounts.BUG || 0],
                                    ["Security", categoryCounts.SECURITY || 0],
                                    ["Performance", categoryCounts.PERFORMANCE || 0],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="rounded-lg border border-slate-800 bg-slate-950/50 p-3"
                                    >
                                        <p className="text-xs text-slate-500">
                                            {label}
                                        </p>
                                        <p className="mt-1 text-xl font-bold text-white">
                                            {value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="font-semibold text-white">
                                        Findings
                                    </h3>
                                    <span className="text-xs text-slate-500">
                                        {findings.length} displayed
                                    </span>
                                </div>

                                <div className="mb-4 flex flex-wrap gap-2">
                                    {filterTabs.map(([value, label]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setActiveTab(value)}
                                            className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                                                activeTab === value
                                                    ? "bg-indigo-600 text-white"
                                                    : "border border-slate-700 text-slate-400 hover:bg-slate-800"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                {findings.length === 0 && (
                                    <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-6 text-center text-sm text-slate-400">
                                        No findings in this category.
                                    </div>
                                )}

                                <div className="space-y-3">
                                    {findings.map((finding, index) => (
                                        <article
                                            key={finding.id || index}
                                            className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span
                                                    className={`text-xs font-semibold ${
                                                        categoryStyles[
                                                            finding.category
                                                            ] || "text-slate-400"
                                                    }`}
                                                >
                                                    {formatLabel(finding.category)}
                                                </span>

                                                <span
                                                    className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                                                        severityStyles[
                                                            finding.severity
                                                            ] || severityStyles.LOW
                                                    }`}
                                                >
                                                    {finding.severity || "LOW"}
                                                </span>
                                            </div>

                                            <h4 className="mt-3 font-semibold text-white">
                                                {finding.title || "Code finding"}
                                            </h4>

                                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                                {finding.description}
                                            </p>

                                            {finding.lineNumber && (
                                                <p className="mt-2 text-xs text-slate-500">
                                                    Line {finding.lineNumber}
                                                </p>
                                            )}

                                            {finding.originalCode && (
                                                <div className="mt-3">
                                                    <p className="mb-1 text-xs font-medium text-slate-500">
                                                        Original code
                                                    </p>
                                                    <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-red-300">
                                                        {finding.originalCode}
                                                    </pre>
                                                </div>
                                            )}

                                            {finding.suggestedFix && (
                                                <div className="mt-3">
                                                    <p className="mb-1 text-xs font-medium text-slate-500">
                                                        Suggested fix
                                                    </p>
                                                    <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-emerald-300">
                                                        {finding.suggestedFix}
                                                    </pre>
                                                </div>
                                            )}

                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {finding.suggestedFix && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleApplyFix(finding)
                                                        }
                                                        className="rounded-lg bg-emerald-600/15 px-3 py-2 text-xs font-medium text-emerald-400 transition hover:bg-emerald-600/25"
                                                    >
                                                        Apply Fix
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDismiss(finding.id)
                                                    }
                                                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400 transition hover:bg-slate-800"
                                                >
                                                    Dismiss
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default CodeReview;
