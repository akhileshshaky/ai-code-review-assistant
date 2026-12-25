
import { useState } from "react";

function Projects() {
    const [showUploadMessage, setShowUploadMessage] = useState(false);

    return (
        <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 sm:space-y-8">
            <section className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wider text-violet-400 sm:text-sm">
                        PROJECT MANAGEMENT
                    </p>

                    <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                        My Projects
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">
                        Manage your code review projects.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowUploadMessage(true)}
                    className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 sm:w-auto"
                >
                    + New Project
                </button>
            </section>

            {showUploadMessage && (
                <div
                    role="status"
                    className="flex min-w-0 flex-col gap-3 rounded-lg border border-violet-500/30 bg-violet-500/10 p-3 text-sm leading-6 text-violet-300 sm:flex-row sm:items-center sm:justify-between sm:p-4"
                >
                    <p className="min-w-0">
                        Project upload integration will be connected in the next implementation step.
                    </p>

                    <button
                        type="button"
                        onClick={() => setShowUploadMessage(false)}
                        className="min-h-9 shrink-0 self-start font-semibold underline sm:self-center"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            <section className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6 md:p-8">
                <div className="mx-auto flex w-full min-w-0 max-w-lg flex-col items-center py-8 text-center sm:py-12">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-3xl text-violet-400 sm:h-16 sm:w-16">
                        ▣
                    </div>

                    <h2 className="mt-5 break-words text-lg font-semibold text-white sm:text-xl">
                        No projects yet
                    </h2>

                    <p className="mt-2 break-words text-sm leading-6 text-slate-400 sm:text-base">
                        Upload your Java project to start analyzing code quality,
                        identifying issues and reviewing your source files.
                    </p>
                </div>
            </section>
        </div>
    );
}

export default Projects;
