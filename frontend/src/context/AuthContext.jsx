
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";

const AuthContext = createContext(null);

const API_BASE_URL = "/api";

function getSavedUser() {
    const savedUser = localStorage.getItem("user");

    try {
        return savedUser ? JSON.parse(savedUser) : null;
    } catch {
        localStorage.removeItem("user");
        return null;
    }
}

export function AuthProvider({ children }) {
    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    const [user, setUser] = useState(getSavedUser);
    const [isInitializing, setIsInitializing] = useState(true);

    const clearSession = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
    }, []);

    const login = useCallback((authData) => {
        if (!authData?.token) {
            throw new Error("Authentication token is missing.");
        }

        const userData = {
            userId: authData.userId,
            name: authData.name,
            email: authData.email,
        };

        localStorage.setItem("token", authData.token);
        localStorage.setItem("user", JSON.stringify(userData));

        setToken(authData.token);
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        clearSession();
    }, [clearSession]);

    const updateUser = useCallback((profileData) => {
        setUser((previousUser) => {
            const updatedUser = {
                ...previousUser,
                userId: profileData.userId ?? previousUser?.userId,
                name: profileData.name ?? previousUser?.name,
                email: profileData.email ?? previousUser?.email,
            };

            localStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            return updatedUser;
        });
    }, []);

    // Restore and validate an existing session.
    useEffect(() => {
        let active = true;

        const restoreSession = async () => {
            const savedToken = localStorage.getItem("token");

            if (!savedToken) {
                if (active) {
                    setIsInitializing(false);
                }
                return;
            }

            try {
                const response = await fetch(
                    `${API_BASE_URL}/auth/me`,
                    {
                        headers: {
                            Authorization: `Bearer ${savedToken}`,
                        },
                    }
                );

                if (response.status === 401) {
                    if (active) {
                        clearSession();
                    }
                    return;
                }

                if (!response.ok) {
                    return;
                }

                const profile = await response.json();

                if (!active) return;

                const userData = {
                    userId: profile.userId,
                    name: profile.name,
                    email: profile.email,
                };

                localStorage.setItem(
                    "user",
                    JSON.stringify(userData)
                );

                setToken(savedToken);
                setUser(userData);
            } catch (error) {
                console.error(
                    "Session restoration failed:",
                    error
                );
            } finally {
                if (active) {
                    setIsInitializing(false);
                }
            }
        };

        restoreSession();

        return () => {
            active = false;
        };
    }, [clearSession]);

    // Handle unauthorized responses from protected API requests.
    useEffect(() => {
        const handleUnauthorized = () => {
            clearSession();
        };

        window.addEventListener(
            "auth:unauthorized",
            handleUnauthorized
        );

        return () => {
            window.removeEventListener(
                "auth:unauthorized",
                handleUnauthorized
            );
        };
    }, [clearSession]);

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                login,
                logout,
                updateUser,
                isInitializing,
                isAuthenticated: Boolean(token),
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider."
        );
    }

    return context;
}
