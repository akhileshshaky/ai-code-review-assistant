
function Projects() {
    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">My Projects</h1>
                    <p className="text-slate-400 mt-2">
                        Manage your code review projects.
                    </p>
                </div>

                <button className="bg-violet-600 hover:bg-violet-700 px-5 py-3 rounded-lg">
                    + New Project
                </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8">
                <h2 className="text-xl font-semibold">
                    No projects yet
                </h2>

                <p className="text-slate-400 mt-2">
                    Create your first project to start reviewing code.
                </p>
            </div>

        </div>
    );
}

export default Projects;
