import {
    createContext,
    useContext,
    useState,
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");

        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            localStorage.removeItem("user");
            return null;
        }
    });

    const login = (authData) => {
        localStorage.setItem("token", authData.token);

        const userData = {
            userId: authData.userId,
            name: authData.name,
            email: authData.email,
        };

        localStorage.setItem("user", JSON.stringify(userData));

        setToken(authData.token);
        setUser(userData);
    };

    const updateUser = (profileData) => {
        const updatedUser = {
            ...user,
            userId: profileData.userId ?? user?.userId,
            name: profileData.name,
            email: profileData.email,
        };

        localStorage.setItem(
            "user",
            JSON.stringify(updatedUser)
        );

        setUser(updatedUser);
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                login,
                logout,
                updateUser,
                isAuthenticated: Boolean(token),
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}