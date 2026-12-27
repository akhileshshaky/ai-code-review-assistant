import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
    const d = new Date(dateValue);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatBytes(bytes) {
    const num = Number(bytes || 0);
    if (num < 1024) return `${num} B`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
    return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function Projects() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [projects, setProjects] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadProjects = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await api.getProjects();
            setProjects(Array.isArray(response) ? response : []);
        } catch (err) {
            setError(err.message || "Failed to load projects.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProjects();
    }, [loadProjects]);

    const filteredProjects = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return projects;
        return projects.filter(
            (p) =>
                (p.projectName || "").toLowerCase().includes(q) ||
                (p.originalFilename || "").toLowerCase().includes(q)
        );
    }, [projects, search]);

    const handleFileSelection = (event) => {
        const file = event.target.files?.[0];
        setSuccess("");
        if (!file) return;
        if (!file.name.toLowerCase().endsWith(".zip")) {
            setError("Only .zip project archives are supported.");
            return;
        }
        if (file.size > 25 * 1024 * 1024) {
            setError("Maximum allowed archive size is 25 MB.");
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
            setSuccess(`Uploaded "${selectedFile.name}" successfully.`);
            setSelectedFile(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
            await loadProjects();
        } catch (err) {
            setError(err.message || "Failed to upload project archive.");
        } finally {
            setUploading(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!confirmDelete) return;
        setDeletingId(confirmDelete.projectId);
        setError("");
        setSuccess("");
        try {
            await api.deleteProject(confirmDelete.projectId);
            setProjects((prev) => prev.filter((p) => p.projectId !== confirmDelete.projectId));
            setSuccess(`Deleted "${confirmDelete.projectName}".`);
            setConfirmDelete(null);
        } catch (err) {
            setError(err.message || "Failed to delete project.");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Toolbar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Projects
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        {projects.length} {projects.length === 1 ? "repository" : "repositories"} uploaded in your workspace
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 sm:flex-none">
                        <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Filter projects..."
                            className="w-full rounded-lg border border-[#232A38] bg-[#121620] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:border-[#6366F1] sm:w-56"
                        />
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".zip"
                        onChange={handleFileSelection}
                        className="hidden"
                    />

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:bg-[#4F46E5]"
                    >
                        <IconUpload className="h-3.5 w-3.5" />
                        Upload ZIP
                    </button>
                </div>
            </div>

            {/* Selected File Action Strip */}
            {selectedFile && (
                <div className="flex flex-col gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                        <IconFile className="h-5 w-5 shrink-0 text-indigo-400" />
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">
                                {selectedFile.name}
                            </p>
                            <p className="text-xs text-indigo-200/80">
                                {formatBytes(selectedFile.size)} · Ready to extract and index
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedFile(null);
                                if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            className="rounded-lg border border-[#232A38] bg-[#121620] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleUpload}
                            disabled={uploading}
                            className="rounded-lg bg-[#6366F1] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#4F46E5] disabled:opacity-60"
                        >
                            {uploading ? "Uploading..." : "Confirm Upload"}
                        </button>
                    </div>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <IconAlert className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                    <IconCheck className="h-4 w-4 shrink-0" />
                    <span>{success}</span>
                </div>
            )}

            {/* Projects Grid */}
            {loading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-48 animate-pulse rounded-2xl border border-[#232A38] bg-[#121620]"
                        />
                    ))}
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2A3347] bg-[#121620]/60 px-6 py-16 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#232A38] bg-[#171C28] text-indigo-400">
                        <IconFolder className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 text-base font-semibold text-white">
                        {search ? "No matching projects" : "No projects uploaded yet"}
                    </h2>
                    <p className="mt-1 max-w-sm text-xs text-slate-400">
                        {search
                            ? "Try a different search keyword."
                            : "Upload a Java project .zip archive (up to 25 MB) to track source files and prepare code reviews."}
                    </p>
                    {!search && (
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4F46E5]"
                        >
                            <IconUpload className="h-3.5 w-3.5" />
                            Upload First ZIP
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filteredProjects.map((project) => (
                        <div
                            key={project.projectId}
                            className="group flex flex-col rounded-2xl border border-[#232A38] bg-[#121620] p-5 transition hover:border-[#3A4661]"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                                        <IconFolder className="h-5 w-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="truncate text-sm font-semibold text-white">
                                            {project.projectName}
                                        </h3>
                                        <p className="truncate text-[11px] text-slate-500 code-font">
                                            {project.originalFilename}
                                        </p>
                                    </div>
                                </div>

                                <span className="shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                  Java
                </span>
                            </div>

                            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#232A38]/80 bg-[#0F1219] p-3">
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-slate-500">
                                        Java Files
                                    </p>
                                    <p className="mt-0.5 text-lg font-bold text-white tabular-nums">
                                        {project.javaFileCount}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-slate-500">
                                        Extracted Size
                                    </p>
                                    <p className="mt-0.5 text-lg font-bold text-white tabular-nums">
                                        {formatBytes(project.extractedBytes)}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-[#232A38]/80 pt-3.5">
                <span className="text-[11px] text-slate-500">
                  Added {formatDate(project.createdAt)}
                </span>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => navigate("/code-review")}
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#232A38] bg-[#171C28] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-indigo-500/50 hover:text-indigo-300"
                                    >
                                        <IconCode className="h-3 w-3" />
                                        Review
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmDelete(project)}
                                        disabled={deletingId === project.projectId}
                                        title="Delete project"
                                        aria-label={`Delete ${project.projectName}`}
                                        className="rounded-lg border border-[#232A38] bg-[#171C28] p-1.5 text-slate-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                                    >
                                        <IconTrash className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Custom In-Page Delete Confirmation Modal */}
            {confirmDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-[#232A38] bg-[#121620] p-6 shadow-2xl">
                        <h2 className="text-base font-bold text-white">Delete Project?</h2>
                        <p className="mt-2 text-xs leading-relaxed text-slate-400">
                            This will permanently remove{" "}
                            <span className="font-semibold text-white">
                {confirmDelete.projectName}
              </span>{" "}
                            and its extracted files from your workspace.
                        </p>
                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setConfirmDelete(null)}
                                className="rounded-lg border border-[#232A38] bg-[#171C28] px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={Boolean(deletingId)}
                                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
                            >
                                {deletingId ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Projects;