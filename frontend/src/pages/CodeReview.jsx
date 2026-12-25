
function CodeReview() {
    return (
        <main className="mx-auto w-full min-w-0 max-w-7xl space-y-6 text-white">
            <header className="min-w-0">
                <p className="text-xs font-semibold tracking-wider text-violet-400 sm:text-sm">
                    AI POWERED ANALYSIS
                </p>

                <h1 className="mt-2 break-words text-2xl font-bold sm:text-3xl lg:text-4xl">
                    Code Review
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base sm:leading-7">
                    Analyze your code and identify potential issues.
                </p>
            </header>

            <section className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6 md:p-8">
                <div className="flex min-w-0 flex-col items-center justify-center py-8 text-center sm:py-12 md:py-16">
                    <div className="w-full min-w-0 max-w-lg">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-2xl text-violet-400 sm:h-16 sm:w-16 sm:text-3xl">
                            {"</>"}
                        </div>

                        <h2 className="mt-5 break-words text-lg font-semibold sm:text-xl">
                            Start a Code Review
                        </h2>

                        <p className="mt-3 break-words text-sm leading-6 text-slate-400 sm:text-base">
                            Submit your source code to get AI-powered feedback,
                            identify potential bugs and receive improvement suggestions.
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default CodeReview;
