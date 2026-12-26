
const BASE_URL = "/api";

async function request(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const headers = {
        ...(options.body instanceof FormData
            ? {}
            : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const contentType = response.headers.get("content-type");
    const data = contentType?.includes("application/json")
        ? await response.json()
        : null;

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

const api = {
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

    getDashboardStats() {
        return request("/dashboard/stats");
    },

    // Review History APIs
    getReviewHistory(page = 0, size = 10) {
        return request(
            `/reviews?page=${page}&size=${size}`
        );
    },

    getReviewDetails(reviewId) {
        return request(`/reviews/${reviewId}`);
    },
};

export default api;
