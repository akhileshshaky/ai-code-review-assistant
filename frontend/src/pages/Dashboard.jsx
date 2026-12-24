
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const stats = [
        { title: "Total Projects", value: "0" },
        { title: "Code Reviews", value: "0" },
        { title: "Issues Detected", value: "0" },
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white flex">

            <aside className="w-64 border-r border-slate-800 p-6 hidden md:block">
                <h1 className="text-2xl font-bold text-violet-400">
                    CodeReview AI
                </h1>

                <nav className="mt-10 space-y-3">
                    {["Dashboard", "Projects", "Code Review", "Review History", "Settings"].map((item) => (
                        <div
                            key={item}
                            className="px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
                        >
                            {item}
                        </div>
                    ))}
                </nav>
            </aside>

            <main className="flex-1 p-8">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h2 className="text-3xl font-bold">Dashboard</h2>
                        <p className="text-slate-400 mt-2">
                            Welcome back, {user?.name || "User"}!
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-lg"
                    >
                        Logout
                    </button>
                </header>

                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {stats.map((stat) => (
                        <div
                            key={stat.title}
                            className="bg-slate-900 border border-slate-800 rounded-xl p-6"
                        >
                            <p className="text-slate-400">{stat.title}</p>
                            <h3 className="text-3xl font-bold mt-3">{stat.value}</h3>
                        </div>
                    ))}
                </section>

                <section className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-8">
                    <h3 className="text-xl font-semibold">
                        Start your first code review
                    </h3>

                    <p className="text-slate-400 mt-2">
                        Upload your source code and let AI analyze its quality,
                        security and performance.
                    </p>

                    <button
                        onClick={() => navigate("/code-review")}
                        className="mt-6 bg-violet-600 hover:bg-violet-700 px-6 py-3 rounded-lg"
                    >
                        Start Code Review
                    </button>
                </section>
            </main>
        </div>
    );
}

export default Dashboard;
