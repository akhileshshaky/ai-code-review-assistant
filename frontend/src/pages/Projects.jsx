
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

import {
    IconAlert,
    IconCheck,
    IconCode,
    IconFile,
    IconFolder,
    IconSearch,
    IconTrash,
    IconUpload,
} from "../components/Icons";

function formatDate(dateValue) {
    if (!dateValue) return "—";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatBytes(bytes) {
    const num = Number(bytes || 0);

    if (num < 1024) return `${num} B`;
    if (num < 1024 * 1024) {
        return `${(num / 1024).toFixed(1)} KB`;
    }

    return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function ProjectStat({ label, value, description }) {
    return (
        <div className="rounded-xl border border-[#262626] bg-[#0d0d0d] p-4">
            <p className="text-xs font-medium text-[#858585]">
                {label}
            </p>

            <p className="mt-3 text-2xl font-semibold tracking-tight text-white tabular-nums">
                {value}
            </p>

            <p className="mt-1 text-[10px] text-[#666]">
                {description}
            </p>
        </div>
    );
}

function Projects() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [projects, setProjects] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [analyzingId, setAnalyzingId] = useState(null);

    const [confirmDelete, setConfirmDelete] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadProjects = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.getProjects();

            setProjects(
                Array.isArray(response) ? response : []
            );
        } catch (err) {
            setError(
                err.message || "Failed to load projects."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProjects();
    }, [loadProjects]);

    const filteredProjects = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return projects;

        return projects.filter(
            (project) =>
                (project.projectName || "")
                    .toLowerCase()
                    .includes(query) ||
                (project.originalFilename || "")
                    .toLowerCase()
                    .includes(query)
        );
    }, [projects, search]);

    const totalJavaFiles = useMemo(
        () =>
            projects.reduce(
                (total, project) =>
                    total + Number(project.javaFileCount || 0),
                0
            ),
        [projects]
    );

    const totalExtractedBytes = useMemo(
        () =>
            projects.reduce(
                (total, project) =>
                    total + Number(project.extractedBytes || 0),
                0
            ),
        [projects]
    );

    const handleFileSelection = (event) => {
        const file = event.target.files?.[0];

        setSuccess("");

        if (!file) return;

        if (!file.name.toLowerCase().endsWith(".zip")) {
            setError("Only .zip project archives are supported.");
            setSelectedFile(null);
            event.target.value = "";
            return;
        }

        if (file.size > 25 * 1024 * 1024) {
            setError("Maximum allowed archive size is 25 MB.");
            setSelectedFile(null);
            event.target.value = "";
            return;
        }

        setError("");
        setSelectedFile(file);
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setUploading(true);
        setError("");
        setSuccess("");

        try {
            await api.uploadProject(selectedFile);

            setSuccess(
                `Uploaded "${selectedFile.name}" successfully.`
            );

            setSelectedFile(null);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            await loadProjects();
        } catch (err) {
            setError(
                err.message ||
                "Failed to upload project archive."
            );
        } finally {
            setUploading(false);
        }
    };

    const cancelUpload = () => {
        setSelectedFile(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        setError("");
    };

    // Repository-level AI analysis
    const handleProjectReview = async (project) => {
        if (!project?.projectId || analyzingId) return;

        setAnalyzingId(project.projectId);
        setError("");
        setSuccess("");

        try {
            const response = await api.analyzeProject(
                project.projectId
            );

            if (!response) {
                throw new Error(
                    "The server returned an empty review response."
                );
            }

            navigate("/code-review", {
                state: {
                    projectId: project.projectId,
                    projectName: project.projectName,
                    projectReview: response,
                },
            });
        } catch (err) {
            setError(
                err.message ||
                "Failed to analyze project."
            );
        } finally {
            setAnalyzingId(null);
        }
    };

    const handleConfirmDelete = async () => {
        if (!confirmDelete) return;

        setDeletingId(confirmDelete.projectId);
        setError("");
        setSuccess("");

        try {
            await api.deleteProject(confirmDelete.projectId);

            setProjects((previous) =>
                previous.filter(
                    (project) =>
                        project.projectId !== confirmDelete.projectId
                )
            );

            setSuccess(
                `Deleted "${confirmDelete.projectName}".`
            );

            setConfirmDelete(null);
        } catch (err) {
            setError(
                err.message || "Failed to delete project."
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-7">

            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-[11px] text-[#737373]">
                        <span>Workspace</span>
                        <span>/</span>
                        <span className="text-[#aaa]">Projects</span>
                    </div>

                    <h1 className="text-[26px] font-semibold tracking-[-0.04em] text-white sm:text-[30px]">
                        Projects
                    </h1>

                    <p className="mt-2 text-[13px] text-[#858585]">
                        Manage your repositories and source code archives.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-indigo-400/30 bg-indigo-500 px-4 text-xs font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
                >
                    <IconUpload className="h-4 w-4" />
                    Upload Project
                </button>
            </div>

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept=".zip"
                onChange={handleFileSelection}
                className="hidden"
            />

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <ProjectStat
                    label="Total repositories"
                    value={loading ? "—" : projects.length}
                    description="Uploaded projects"
                />

                <ProjectStat
                    label="Java source files"
                    value={loading ? "—" : totalJavaFiles}
                    description="Across all repositories"
                />

                <ProjectStat
                    label="Extracted storage"
                    value={
                        loading
                            ? "—"
                            : formatBytes(totalExtractedBytes)
                    }
                    description="Combined extracted size"
                />
            </div>

            {/* Selected file upload */}
            {selectedFile && (
                <section className="rounded-xl border border-indigo-500/30 bg-indigo-500/[0.06] p-4 sm:p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10 text-indigo-300">
                                <IconFile className="h-5 w-5" />
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-white">
                                    {selectedFile.name}
                                </p>

                                <p className="mt-1 text-[10px] text-indigo-200/70">
                                    {formatBytes(selectedFile.size)}
                                    {" · "}
                                    ZIP archive
                                    {" · "}
                                    Ready to upload
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                onClick={cancelUpload}
                                disabled={uploading}
                                className="rounded-lg border border-[#343434] bg-[#151515] px-3 py-2 text-[11px] font-medium text-[#aaa] transition hover:text-white disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleUpload}
                                disabled={uploading}
                                className="rounded-lg bg-indigo-500 px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-50"
                            >
                                {uploading
                                    ? "Uploading..."
                                    : "Confirm Upload"}
                            </button>
                        </div>
                    </div>

                    {uploading && (
                        <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#25213b]">
                            <div className="h-full w-2/3 animate-pulse rounded-full bg-indigo-400" />
                        </div>
                    )}

                    <p className="mt-3 text-[10px] text-[#888]">
                        Maximum archive size: 25 MB. Only ZIP files are accepted.
                    </p>
                </section>
            )}

            {/* Feedback */}
            {error && (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-xs leading-5 text-red-300">
                    <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="flex items-start gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-xs leading-5 text-emerald-300">
                    <IconCheck className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{success}</span>
                </div>
            )}

            {/* Project list toolbar */}
            <section className="rounded-xl border border-[#262626] bg-[#0d0d0d] p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-sm font-semibold text-white">
                            Your repositories
                        </h2>

                        <p className="mt-1 text-[11px] text-[#777]">
                            Browse and manage uploaded codebases.
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                        <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666]" />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search projects..."
                            aria-label="Search projects"
                            className="h-9 w-full rounded-lg border border-[#303030] bg-[#090909] pl-9 pr-3 text-xs text-white outline-none transition placeholder:text-[#666] focus:border-indigo-500"
                        />
                    </div>
                </div>
            </section>

            {/* Project cards */}
            {loading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-56 animate-pulse rounded-xl border border-[#262626] bg-[#101010]"
                        />
                    ))}
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-[#333] bg-[#0d0d0d] px-6 py-14 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#303030] bg-[#151515] text-indigo-300">
                        <IconFolder className="h-6 w-6" />
                    </div>

                    <h2 className="mt-5 text-sm font-semibold text-white">
                        {search
                            ? "No matching projects"
                            : "No projects uploaded yet"}
                    </h2>

                    <p className="mt-2 max-w-sm text-xs leading-5 text-[#777]">
                        {search
                            ? "Try another project name or ZIP filename."
                            : "Upload a Java project ZIP archive to organize your repositories and prepare for code reviews."}
                    </p>

                    {search ? (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="mt-5 text-xs font-medium text-indigo-300 hover:text-indigo-200"
                        >
                            Clear search
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() =>
                                fileInputRef.current?.click()
                            }
                            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
                        >
                            <IconUpload className="h-4 w-4" />
                            Upload first project
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filteredProjects.map((project) => (
                        <article
                            key={project.projectId}
                            className="group flex min-w-0 flex-col rounded-xl border border-[#262626] bg-[#0d0d0d] p-5 transition duration-200 hover:border-[#454545] hover:bg-[#101010]"
                        >
                            {/* Card heading */}
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-300">
                                        <IconFolder className="h-5 w-5" />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="truncate text-sm font-semibold text-white">
                                            {project.projectName}
                                        </h3>

                                        <p className="mt-1 truncate font-mono text-[10px] text-[#777]">
                                            {project.originalFilename}
                                        </p>
                                    </div>
                                </div>

                                <span className="shrink-0 rounded-md border border-emerald-500/20 bg-emerald-500/[0.06] px-2 py-1 text-[9px] font-semibold text-emerald-400">
                                    JAVA
                                </span>
                            </div>

                            {/* Repository details */}
                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="rounded-lg border border-[#292929] bg-[#111] p-3">
                                    <p className="text-[9px] font-semibold uppercase tracking-wider text-[#777]">
                                        Java files
                                    </p>

                                    <p className="mt-2 text-xl font-semibold text-white tabular-nums">
                                        {project.javaFileCount ?? 0}
                                    </p>
                                </div>

                                <div className="rounded-lg border border-[#292929] bg-[#111] p-3">
                                    <p className="text-[9px] font-semibold uppercase tracking-wider text-[#777]">
                                        Extracted size
                                    </p>

                                    <p className="mt-2 text-xl font-semibold text-white tabular-nums">
                                        {formatBytes(project.extractedBytes)}
                                    </p>
                                </div>
                            </div>

                            {/* Card footer */}
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#262626] pt-4">
                                <div>
                                    <p className="text-[9px] uppercase tracking-wider text-[#666]">
                                        Uploaded
                                    </p>

                                    <p className="mt-1 text-[11px] text-[#aaa]">
                                        {formatDate(project.createdAt)}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleProjectReview(project)
                                        }
                                        disabled={Boolean(analyzingId)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#333] bg-[#171717] px-3 py-2 text-[10px] font-semibold text-[#ccc] transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <IconCode className="h-3.5 w-3.5" />
                                        {analyzingId === project.projectId
                                            ? "Analyzing..."
                                            : "Review"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setConfirmDelete(project)
                                        }
                                        disabled={
                                            deletingId === project.projectId ||
                                            Boolean(analyzingId)
                                        }
                                        title="Delete project"
                                        aria-label={`Delete ${project.projectName}`}
                                        className="rounded-lg border border-[#333] bg-[#171717] p-2 text-[#888] transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                                    >
                                        <IconTrash className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Delete confirmation */}
            {confirmDelete && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setConfirmDelete(null);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-project-title"
                        className="w-full max-w-md rounded-xl border border-[#333] bg-[#111] p-6 shadow-2xl"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-400">
                            <IconTrash className="h-4 w-4" />
                        </div>

                        <h2
                            id="delete-project-title"
                            className="mt-4 text-base font-semibold text-white"
                        >
                            Delete project?
                        </h2>

                        <p className="mt-2 text-xs leading-6 text-[#999]">
                            This will permanently remove{" "}
                            <span className="font-semibold text-white">
                                {confirmDelete.projectName}
                            </span>{" "}
                            and its extracted files from your workspace.
                            This action cannot be undone.
                        </p>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setConfirmDelete(null)}
                                disabled={Boolean(deletingId)}
                                className="rounded-lg border border-[#333] bg-[#171717] px-4 py-2.5 text-xs font-medium text-[#bbb] transition hover:text-white disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={Boolean(deletingId)}
                                className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
                            >
                                {deletingId
                                    ? "Deleting..."
                                    : "Delete project"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Projects;
