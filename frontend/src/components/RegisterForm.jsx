import { useState } from "react";
import { register } from "../utils/auth";
import { useNavigate } from "react-router-dom";

function RegisterForm() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('staff');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(username, password, role);
            navigate('/login');
        } catch (err) {
            setError(err);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center">Register</h2>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            <div className="space-y-4">
                <div>
                <label className="block text-sm font-medium text-gray-700">Username</label>
                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="mt-1 block w-full p-2 border rounded-md"
                    required
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 block w-full p-2 border rounded-md"
                    required
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-700">Role</label>
                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="mt-1 block w-full p-2 border rounded-md"
                >
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                </select>
                </div>
                <button
                onClick={handleSubmit}
                className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                Register
                </button>
                <p className="text-center text-sm">
                Sudah punya akun?{' '}
                <a href="/login" className="text-blue-600 hover:underline">
                    Login
                </a>
                </p>
            </div>
        </div>
    );
};

export default RegisterForm;