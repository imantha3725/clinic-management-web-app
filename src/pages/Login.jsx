import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { User, Lock, Mail, UserPlus, FileText } from 'lucide-react';

const Login = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        name: '',
        email: '',
        role: 'staff' // Default role
    });
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const { login, registerUser } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (isRegister) {
            const res = await registerUser(formData);
            if (res.success) {
                setMessage('Account created successfully! Please login.');
                setIsRegister(false);
                setFormData({
                    username: '',
                    password: '',
                    name: '',
                    email: '',
                    role: 'staff'
                });
            } else {
                setError(res.message);
            }
        } else {
            const res = await login(formData.username, formData.password);
            if (res.success) {
                navigate('/');
            } else {
                setError(res.message);
            }
        }
    };

    return (
        <div className="min-h-screen bg-base-200 flex items-center justify-center">
            <div className="card w-96 bg-base-100 shadow-xl">
                <div className="card-body">
                    <h2 className="card-title justify-center text-2xl font-bold mb-4">
                        {isRegister ? 'Create Account' : 'Login'}
                    </h2>

                    {error && (
                        <div className="alert alert-error mb-4 py-2">
                            <span>{error}</span>
                        </div>
                    )}
                    {message && (
                        <div className="alert alert-success mb-4 py-2">
                            <span>{message}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-control w-full">
                            <label className="label">
                                <span className="label-text">Username</span>
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    name="username"
                                    placeholder="Username"
                                    className="input input-bordered w-full pl-10"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-control w-full mt-4">
                            <label className="label">
                                <span className="label-text">Password</span>
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                <input
                                    type="password"
                                    name="password"
                                    placeholder="Password"
                                    className="input input-bordered w-full pl-10"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        {isRegister && (
                            <>
                                <div className="form-control w-full mt-4">
                                    <label className="label">
                                        <span className="label-text">Full Name</span>
                                    </label>
                                    <div className="relative">
                                        <UserPlus className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="name"
                                            placeholder="John Doe"
                                            className="input input-bordered w-full pl-10"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-control w-full mt-4">
                                    <label className="label">
                                        <span className="label-text">Email</span>
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder="admin@example.com"
                                            className="input input-bordered w-full pl-10"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-control w-full mt-4">
                                    <label className="label">
                                        <span className="label-text">Role</span>
                                    </label>
                                    <select
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                        className="select select-bordered w-full"
                                    >
                                        <option value="staff">Staff</option>
                                        <option value="doctor">Doctor</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                            </>
                        )}

                        <div className="card-actions justify-end mt-6">
                            <button type="submit" className="btn btn-primary w-full">
                                {isRegister ? 'Sign Up' : 'Login'}
                            </button>
                        </div>

                        <div className="mt-4 text-center">
                            <button
                                type="button"
                                className="link link-hover text-sm"
                                onClick={() => {
                                    setIsRegister(!isRegister);
                                    setError('');
                                    setMessage('');
                                }}
                            >
                                {isRegister ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
