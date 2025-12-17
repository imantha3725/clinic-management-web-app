import React, { useContext, useState } from 'react';
import { Home, Users, Stethoscope, Calendar, FileText, LogOut, UserPlus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

export default function Sidebar() {
    const location = useLocation();
    const { user, logout } = useContext(AuthContext);

    const menuItems = [
        { path: '/', icon: Home, label: 'Dashboard' },
        { path: '/patients', icon: Users, label: 'Patients' },
        { path: '/doctors', icon: Stethoscope, label: 'Doctors' },
        { path: '/appointments', icon: Calendar, label: 'Appointments' },
        { path: '/billing', icon: FileText, label: 'Billing & Invoices' },
        { path: '/catalog', icon: FileText, label: 'Catalog' }, // Reusing FileText or choosing another if available. UserPlus was imported but unused? Let's use FileText temporarily or maybe generic.
    ];

    return (
        <>
            <div className="w-64 h-screen bg-primary text-primary-content flex flex-col fixed left-0 top-0 z-20">
                {/* Logo */}
                <div className="p-6 flex items-center gap-2">
                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                        <span className="text-primary font-bold">+</span>
                    </div>
                    <span className="text-lg font-semibold">CareLink</span>
                </div>

                {/* Menu Items */}
                <nav className="flex-1 px-3">
                    <ul className="menu menu-lg gap-1">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;

                            return (
                                <li key={item.path}>
                                    <Link
                                        to={item.path}
                                        className={`flex items-center gap-3 ${isActive ? 'active bg-white text-primary' : 'text-primary-content hover:bg-primary-focus'
                                            }`}
                                    >
                                        <Icon size={20} />
                                        <span>{item.label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* User Info & Logout */}
                <div className="p-4 border-t border-primary-focus mt-auto">
                    {user && (
                        <div className="mb-4 px-2">
                            <p className="text-sm font-semibold truncate">{user.name}</p>
                            <p className="text-xs opacity-70 capitalize">{user.role}</p>
                        </div>
                    )}
                    <button
                        onClick={logout}
                        className="btn btn-outline btn-sm hover:bg-white hover:text-primary w-full text-white border-white gap-2"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>
            </div>
        </>
    );
}
