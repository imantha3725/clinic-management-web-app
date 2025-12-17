import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import StatsCard from '../components/StatsCard';
import { Users, Calendar, Stethoscope, DollarSign, Clock } from 'lucide-react';
import { dashboardService } from '../services/api';

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalPatients: 0,
        appointmentsToday: 0,
        totalDoctors: 0,
        totalRevenue: 0,
        recentAppointments: [],
        quickStats: {
            newPatientsThisMonth: 0,
            appointmentsThisMonth: 0,
            revenueThisMonth: 0,
            upcomingAppointments: 0
        }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await dashboardService.getStats();
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout title="Dashboard Overview" subtitle="Welcome to CareLink Clinic Management System">
                <div className="flex justify-center items-center h-64">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </Layout>
        );
    }

    const { totalPatients, appointmentsToday, totalDoctors, totalRevenue, recentAppointments, quickStats } = stats;

    return (
        <Layout title="Dashboard Overview" subtitle="Welcome to CareLink Clinic Management System">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard title="Total Patients" value={totalPatients} icon={Users} iconColor="text-primary" />
                <StatsCard title="Appointments Today" value={appointmentsToday} icon={Calendar} iconColor="text-secondary" />
                <StatsCard title="Total Doctors" value={totalDoctors} icon={Stethoscope} iconColor="text-accent" />
                <StatsCard title="Total Revenue" value={`LKR ${totalRevenue.toLocaleString()}`} icon={DollarSign} iconColor="text-warning" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Appointments Table */}
                <div className="lg:col-span-2 bg-base-100 rounded-lg shadow-sm border border-base-300">
                    <div className="p-6 border-b border-base-300 flex items-center justify-between">
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            Recent Appointments
                        </h2>
                        <Clock size={20} className="text-primary" />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Doctor</th>
                                    <th>Date & Time</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentAppointments.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="text-center py-4 text-base-content/60">No recent appointments</td>
                                    </tr>
                                ) : (
                                    recentAppointments.map((appointment) => (
                                        <tr key={appointment.id} className="hover">
                                            <td>{appointment.patient}</td>
                                            <td>{appointment.doctor}</td>
                                            <td>{appointment.dateTime}</td>
                                            <td>
                                                <span className={`badge ${appointment.statusColor} badge-sm`}>
                                                    {appointment.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Stats Sidebar */}
                <div className="bg-base-100 rounded-lg shadow-sm border border-base-300">
                    <div className="p-6 border-b border-base-300">
                        <h2 className="text-lg font-semibold">Quick Stats</h2>
                    </div>

                    <div className="p-6">
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-base-content/70">New Patients This Month</p>
                                <p className="text-2xl font-bold text-primary">{quickStats.newPatientsThisMonth}</p>
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-base-content/70">Appointments This Month</p>
                                <p className="text-2xl font-bold text-secondary">{quickStats.appointmentsThisMonth}</p>
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-base-content/70">Revenue This Month</p>
                                <p className="text-2xl font-bold text-accent">LKR {quickStats.revenueThisMonth.toLocaleString()}</p>
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-base-content/70">Upcoming Appointments</p>
                                <p className="text-2xl font-bold text-info">{quickStats.upcomingAppointments}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
