
const BASE_URL = "/api";

async function request(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const isFormData = options.body instanceof FormData;

    const headers = {
        ...(!isFormData && options.body
            ? { "Content-Type": "application/json" }
            : {}),
        ...(token
            ? { Authorization: `Bearer ${token}` }
            : {}),
        ...options.headers,
    };

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const contentType = response.headers.get("content-type");
    let data = null;

    if (contentType?.includes("application/json")) {
        data = await response.json();
    } else if (response.status !== 204) {
        const responseText = await response.text();

        data = responseText
            ? { message: responseText }
            : null;
    }

    if (!response.ok) {
        const isPublicAuthEndpoint =
            endpoint === "/auth/login" ||
            endpoint === "/auth/register";

        if (
            response.status === 401 &&
            !isPublicAuthEndpoint
        ) {
            window.dispatchEvent(
                new Event("auth:unauthorized")
            );
        }

        throw new Error(
            data?.message ||
            data?.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

const api = {
    // ==========================================
    // AUTHENTICATION
    // ==========================================

    login(credentials) {
        return request("/auth/login", {
            method: "POST",
            body: JSON.stringify(credentials),
        });
    },

    register(userData) {
        return request("/auth/register", {
            method: "POST",
            body: JSON.stringify(userData),
        });
    },

    getCurrentUser() {
        return request("/auth/me");
    },

    updateProfile(profileData) {
        return request("/auth/me", {
            method: "PUT",
            body: JSON.stringify(profileData),
        });
    },

    changePassword(passwordData) {
        return request("/auth/me/password", {
            method: "PUT",
            body: JSON.stringify(passwordData),
        });
    },

    // ==========================================
    // DASHBOARD
    // ==========================================

    getDashboardStats() {
        return request("/dashboard/stats");
    },

    // ==========================================
    // PROJECT MANAGEMENT
    // ==========================================

    getProjects() {
        return request("/projects");
    },

    getProject(projectId) {
        return request(
            `/projects/${encodeURIComponent(projectId)}`
        );
    },

    deleteProject(projectId) {
        return request(
            `/projects/${encodeURIComponent(projectId)}`,
            {
                method: "DELETE",
            }
        );
    },

    // ==========================================
    // FILE UPLOAD
    // ==========================================

    uploadFile(file) {
        const formData = new FormData();
        formData.append("file", file);

        return request("/files/upload", {
            method: "POST",
            body: formData,
        });
    },

    uploadProject(file) {
        const formData = new FormData();
        formData.append("file", file);

        return request("/files/upload-project", {
            method: "POST",
            body: formData,
        });
    },

    // ==========================================
    // AI CODE REVIEW
    // ==========================================

    analyzeCode(code) {
        return request("/reviews/analyze", {
            method: "POST",
            body: JSON.stringify({ code }),
        });
    },


    analyzeProject(projectId) {
        return request(
            `/reviews/projects/${encodeURIComponent(projectId)}/analyze`,
            {
                method: "POST",
            }
        );
    },

    // ==========================================
    // REVIEW HISTORY
    // ==========================================

    getReviewHistory(page = 0, size = 10) {
        return request(
            `/reviews?page=${page}&size=${size}`
        );
    },

    getReviewDetails(reviewId) {
        return request(
            `/reviews/${encodeURIComponent(reviewId)}`
        );
    },
};

export default api;
