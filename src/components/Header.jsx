import { Bell, User } from 'lucide-react';

export default function Header({ title, subtitle }) {
    return (
        <div className="bg-base-100 border-b border-base-300 px-8 py-4">
            <div className="flex items-center justify-between">
                {/* Page Title */}
                <div>
                    <h1 className="text-2xl font-semibold text-base-content">{title}</h1>
                    {subtitle && <p className="text-sm text-base-content/60 mt-1">{subtitle}</p>}
                </div>

                {/* Right Side - Notifications & User */}
                <div className="flex items-center gap-4">
                    {/* Notification Bell */}
                    <button className="btn btn-ghost btn-circle">
                        <Bell size={20} />
                    </button>

                    {/* User Avatar */}
                    <div className="avatar placeholder">
                        <div className="bg-primary text-primary-content w-10 rounded-full flex items-center justify-center">
                            <User size={20} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
