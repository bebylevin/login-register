import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../utils/auth";
import { AuthContext } from "../context/AuthContext";

function Dashboard() {
    const { setIsAuthenticated } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            setIsAuthenticated(false);
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold mb-6 text-center">Dashboard</h2>
                <p className="text-center mb-4">Selamat datang! Anda sudah login.</p>
                <button
                    onClick={handleLogout}
                    className="w-full py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                    Logout
                </button>
            </div>
        </div>
    );
};

export default Dashboard;