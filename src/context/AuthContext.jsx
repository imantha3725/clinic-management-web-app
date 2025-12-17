import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkLoggedIn = async () => {
            const token = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (token && savedUser) {
                setUser(JSON.parse(savedUser));
                axios.defaults.headers.common['x-auth-token'] = token;
            }
            setLoading(false);
        };

        checkLoggedIn();
    }, []);

    const login = async (username, password) => {
        try {
            // Assuming backend is running on port 5000 and proxy is set up or full URL needed
            // If we don't have proxy, we'll need full URL. 
            // Based on previous conversations, users often forget proxy.
            // I'll check vite.config.js or just use hardcoded localhost:5000 for now or relative if proxy exists.
            // Let's assume relative path /api/auth/login and see if vite proxy is there.
            // If not, I'll update it.

            const res = await axios.post('http://localhost:5000/api/auth/login', { username, password });

            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            axios.defaults.headers.common['x-auth-token'] = res.data.token;

            setUser(res.data.user);
            return { success: true };
        } catch (err) {
            console.error(err);
            return { success: false, message: err.response?.data?.message || 'Login failed' };
        }
    };

    const setupAdmin = async (username, password, name, email) => {
        try {
            const res = await axios.post('http://localhost:5000/api/auth/setup', { username, password, name, email });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            axios.defaults.headers.common['x-auth-token'] = res.data.token;
            setUser(res.data.user);
            return { success: true };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || 'Setup failed' };
        }
    }

    const registerUser = async (data) => {
        try {
            await axios.post('http://localhost:5000/api/auth/register', data);
            return { success: true };
        } catch (err) {
            return { success: false, message: err.response?.data?.message || 'Registration failed' };
        }
    }


    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['x-auth-token'];
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, registerUser, setupAdmin, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
