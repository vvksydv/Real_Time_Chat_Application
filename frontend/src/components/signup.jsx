import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../config/axios';
import { UserContext } from '../context/user.context';

const Register = () => {
    const navigate = useNavigate();
    
    // ---- ADDED STATE FOR NAME ----
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // ---- ADDED LOADING AND ERROR STATES FOR BETTER UX ----
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const { setUser } = useContext(UserContext);

    function submitHandler(e) {
        e.preventDefault();
        
        // --- UPDATE SUBMISSION LOGIC ---
        setLoading(true);
        setError(''); // Clear previous errors
 axios.post('/user/register', {
        name,     // <-- THIS IS THE CRITICAL PART
        email,
        password
    })
        .then((res) => {
            // Note: Registration doesn't usually log you in directly.
            // Navigating to login for the user to sign in is a common pattern.
            // You could show a success message here before navigating.
            navigate('/login');
        })
        .catch((err) => {
            // Set a user-friendly error message
            const errorMsg = err.response?.data?.errors?.[0]?.msg || err.response?.data?.error || 'Registration failed. Please try again.';
            setError(errorMsg);
            console.error(err.response?.data || 'An unknown error occurred');
        })
        .finally(() => {
            // Ensure loading is turned off after the request is complete
            setLoading(false);
        });
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-900">
            <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 shadow-lg rounded-xl">
                <h2 className="text-2xl font-bold text-center text-gray-300">Sign-up</h2>
                <form onSubmit={submitHandler} method="POST" className="space-y-4">
                    
                    {/* ---- ADDED ERROR DISPLAY ---- */}
                    {error && <p className="text-red-400 text-center text-sm">{error}</p>}

                    {/* ---- ADDED NAME INPUT FIELD ---- */}
                    <div>
                        <label className="block text-gray-400">Name</label>
                        <input
                            onChange={(e) => setName(e.target.value)}
                            value={name}
                            type="text"
                            name="name"
                            required
                            className="w-full px-4 py-2 mt-1 border rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                            placeholder="Enter your name"
                        />
                    </div>

                    <div>
                        <label className="block text-gray-400">Email</label>
                        <input
                            onChange={(e) => setEmail(e.target.value)}
                            value={email}
                            type="email"
                            name="email"
                            required
                            className="w-full px-4 py-2 mt-1 border rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                            placeholder="Enter your email"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-400">Password</label>
                        <input
                            onChange={(e) => setPassword(e.target.value)}
                            value={password}
                            type="password"
                            name="password"
                            required
                            className="w-full px-4 py-2 mt-1 border rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                            placeholder="Enter your password"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading} // Disable button while loading
                        className={`w-full px-4 py-2 font-bold text-white bg-blue-600 rounded-lg transform transition-transform duration-300 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                    >
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>
                <p className="text-center text-gray-400">
                    Have an account?{" "}
                    <a href="/login" className="text-blue-400 hover:underline">
                        Login
                    </a>
                </p>
            </div>
        </div>
    );
};

export default Register;