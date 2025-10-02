import { createContext, useState, useEffect } from "react";
import { getAccessToken, refreshAccessToken, setAccessToken } from "../utils/auth";

export const AuthContext = createContext();

export const AuthProvider = ({children}) => {
    const [isAuthenticated, setIsAuthenticated] = useState(!!getAccessToken());

    // Function to handle token refresh
    const tryRefreshToken = async () => {
        if (!getAccessToken() && document.cookie.includes('refreshToken')) {
            try {
                await refreshAccessToken();
                setIsAuthenticated(true);
                return true;
            } catch (error) {
                setIsAuthenticated(false);
                return false;
            }
        }
        return false;
    };

    // Check token on mount
    useEffect(() => {
        const isLoginOrRegisterPage = ['/login', '/register'].includes(window.location.pathname);
        if (!isAuthenticated && !isLoginOrRegisterPage && document.cookie.includes('refreshToken')) {
            tryRefreshToken();
        }
    }, [isAuthenticated]);

    return (
        <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated, tryRefreshToken }}>
            {children}
        </AuthContext.Provider>
    );
};