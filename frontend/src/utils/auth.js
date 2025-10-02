import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: 'http://localhost:5000/api/auth', // Backend URL
    withCredentials: true, // Enable cookies for refresh token
});

// Store access token in memory
let accessToken = null;

// Set access token
export const setAccessToken = (token) => {
    accessToken = token;
};

// Get access token
export const getAccessToken = () => accessToken;

axiosInstance.interceptors.request.use((config) => {
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
}, (error) => Promise.reject(error));

// Interceptor to handle 401 errors and refresh token
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const newAccessToken = await refreshAccessToken();
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return axiosInstance(originalRequest);
            } catch (refreshError) {
                return Promise.reject(refreshError);
            }
        }
    return Promise.reject(error.response?.data?.error || 'Request failed');
    }
)

// Register user
export const register = async (username, password, role) => {
    try {
        const response = await axiosInstance.post('/register', {username, password, role});
        return response.data;
    } catch (error) {
        throw error.response?.data?.error || 'Registration failed';
    };
};

// Login user
export const login = async (username, password) => {
    try {
        const response = await axiosInstance.post('/login', {username, password});
        setAccessToken(response.data.accessToken);
        
        // Refresh token is automatically set as httpOnly cookie by backend
        return response.data;
    } catch (error) {
        console.error('Login error:', error);
        throw error.response?.data?.error || 'Login failed';
    };
};

// Refresh access token
export const refreshAccessToken = async () => {
    try {
        const response = await axiosInstance.post('/refresh', {});
        setAccessToken(response.data.accessToken);
        return response.data.accessToken;
    } catch (error) {
        throw error.response?.data?.error || 'Failed to refresh token';
    };
};

// Logout user
export const logout = async () => {
    try {
        await axiosInstance.post('/logout', {});
        setAccessToken(null)
    } catch (error) {
        console.error('Logout error:', error.response?.data?.error || 'Logout failed');
        setAccessToken(null); // Clear token even if API call fails
        return false;
    };
};

// Export axios instance for other API calls
export {axiosInstance}