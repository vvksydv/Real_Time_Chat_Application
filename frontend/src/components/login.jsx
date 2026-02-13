import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../config/axios';
import { UserContext } from '../context/user.context';

const Login = () => {
    const [email, setemail] = useState('');
    const [password, setpassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { setUser } = useContext(UserContext);
    const navigate = useNavigate();

    function submitHandler(e) {
        e.preventDefault();
        setLoading(true);

        axios.post('/user/login', { email, password })
            .then((res) => {
                console.log(res.data);
                localStorage.setItem('token', res.data.token);
                setUser(res.data.user);
                navigate('/');

            })
            .catch((err) => {
                console.error(err.response?.data || err.message);
            })
            .finally(() => setLoading(false));
    }

    return (
        <div className='flex items-center justify-center min-h-screen bg-gray-900'>
            <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 shadow-lg rounded-xl">
                <h2 className="text-2xl font-bold text-center text-gray-300">Login</h2>
                <form onSubmit={submitHandler} method="POST" className="space-y-4">
                    <div>
                        <label className="block text-gray-400">Email</label>
                        <input
                            value={email}
                            onChange={(e) => setemail(e.target.value)}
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
                            value={password}
                            onChange={(e) => setpassword(e.target.value)}
                            type="password"
                            name="password"
                            required
                            className="w-full px-4 py-2 mt-1 border rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                            placeholder="Enter your password"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full px-4 py-2 font-bold text-white bg-blue-600 rounded-lg transform transition-transform duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                <p className="text-center text-gray-400">
                    Don't have an account? <a href="/register" className="text-blue-400 hover:underline">Sign up</a>
                </p>
            </div>
        </div>
    );
};

export default Login;
