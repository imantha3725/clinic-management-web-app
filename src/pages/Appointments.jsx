import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Plus, Search, Calendar as CalendarIcon, Filter, CheckCircle, XCircle, Clock } from 'lucide-react';
import { appointmentService } from '../services/api';

import AppointmentFormModal from '../components/AppointmentFormModal';

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const response = await appointmentService.getAll();
            setAppointments(response.data);
        } catch (error) {
            console.error('Error fetching appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (data) => {
        try {
            await appointmentService.create(data);
            fetchAppointments();
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error creating appointment:', error);
            // Show the exact message from backend if available (e.g. "Doctor is not available...")
            const message = error.response?.data?.message || error.message;
            alert(message);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await appointmentService.updateStatus(id, status);
            fetchAppointments();
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this appointment? This action cannot be undone.')) {
            try {
                await appointmentService.delete(id);
                fetchAppointments();
            } catch (error) {
                console.error('Error deleting appointment:', error);
                const message = error.response?.data?.message || error.message;
                alert(message);
            }
        }
    };

    const filteredAppointments = appointments.filter(appointment => {
        const searchLower = searchQuery.toLowerCase();
        const matchesSearch =
            (appointment.PATIENT_NAME?.toLowerCase() || '').includes(searchLower) ||
            (appointment.DOCTOR_NAME?.toLowerCase() || '').includes(searchLower) ||
            String(appointment.APPOINTMENT_ID).toLowerCase().includes(searchLower);

        const matchesFilter = filterStatus === 'all' || appointment.STATUS === filterStatus.toUpperCase();

        return matchesSearch && matchesFilter;
    });

    const getStatusBadge = (status) => {
        const statusConfig = {
            PENDING: { color: 'badge-warning', icon: Clock },
            CONFIRMED: { color: 'badge-info', icon: CheckCircle },
            COMPLETED: { color: 'badge-success', icon: CheckCircle },
            CANCELLED: { color: 'badge-error', icon: XCircle },
        };

        const config = statusConfig[status] || statusConfig.PENDING;
        const Icon = config.icon;

        return (
            <span className={`badge ${config.color} gap - 1 badge - sm`}>
                <Icon size={12} />
                {status}
            </span>
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

    const formatTime = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return (
            <Layout title="Appointments" subtitle="Manage and schedule patient appointments">
                <div className="flex justify-center items-center h-64">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Appointments" subtitle="Manage and schedule patient appointments">
            <div className="bg-base-100 rounded-lg shadow-sm border border-base-300">
                {/* Header with Search, Filter and Add Button */}
                <div className="p-6 border-b border-base-300">
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search appointments (ID, Patient Name, Doctor Name)..."
                                    className="input input-bordered w-full pl-10"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            <button onClick={() => setIsModalOpen(true)} className="btn btn-primary gap-2 w-full md:w-auto">
                                <Plus size={20} />
                                New Appointment
                            </button>
                        </div>

                        {/* Status Filter */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <Filter size={16} className="text-base-content/60" />
                            <div className="join">
                                <button
                                    className={`join - item btn btn - sm ${filterStatus === 'all' ? 'btn-active' : ''} `}
                                    onClick={() => setFilterStatus('all')}
                                >
                                    All
                                </button>
                                <button
                                    className={`join - item btn btn - sm ${filterStatus === 'pending' ? 'btn-active' : ''} `}
                                    onClick={() => setFilterStatus('pending')}
                                >
                                    Pending
                                </button>
                                <button
                                    className={`join - item btn btn - sm ${filterStatus === 'confirmed' ? 'btn-active' : ''} `}
                                    onClick={() => setFilterStatus('confirmed')}
                                >
                                    Confirmed
                                </button>
                                <button
                                    className={`join - item btn btn - sm ${filterStatus === 'completed' ? 'btn-active' : ''} `}
                                    onClick={() => setFilterStatus('completed')}
                                >
                                    Completed
                                </button>
                                <button
                                    className={`join - item btn btn - sm ${filterStatus === 'cancelled' ? 'btn-active' : ''} `}
                                    onClick={() => setFilterStatus('cancelled')}
                                >
                                    Cancelled
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Appointments Table */}
                <div className="overflow-x-auto">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Patient</th>
                                <th>Doctor</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAppointments.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="text-center py-8 text-base-content/60">
                                        No appointments found
                                    </td>
                                </tr>
                            ) : (
                                filteredAppointments.map((appointment) => (
                                    <tr key={appointment.APPOINTMENT_ID} className="hover">
                                        <td className="font-semibold">{appointment.APPOINTMENT_ID}</td>
                                        <td>{appointment.PATIENT_NAME || appointment.PATIENT_ID}</td>
                                        <td>{appointment.DOCTOR_NAME || appointment.DOCTOR_ID}</td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <CalendarIcon size={14} className="text-base-content/60" />
                                                {formatDate(appointment.APPOINTMENT_DATE)}
                                            </div>
                                        </td>
                                        <td>{formatTime(appointment.APPOINTMENT_DATE)}</td>
                                        <td>{appointment.REASON}</td>
                                        <td>{getStatusBadge(appointment.STATUS)}</td>
                                        <td>
                                            <div className="dropdown dropdown-end">
                                                <button tabIndex={0} className="btn btn-ghost btn-sm">Actions</button>
                                                <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow border border-base-300">
                                                    <li><a onClick={() => handleStatusUpdate(appointment.APPOINTMENT_ID, 'CONFIRMED')}>Confirm</a></li>
                                                    <li><a onClick={() => handleStatusUpdate(appointment.APPOINTMENT_ID, 'COMPLETED')}>Complete</a></li>
                                                    <li><a className="text-error" onClick={() => handleStatusUpdate(appointment.APPOINTMENT_ID, 'CANCELLED')}>Cancel</a></li>

                                                    {['CANCELLED'].includes(appointment.STATUS) && (
                                                        <>
                                                            <div className="divider my-0"></div>
                                                            <li>
                                                                <a
                                                                    className="text-error font-semibold hover:bg-error hover:text-white"
                                                                    onClick={() => handleDelete(appointment.APPOINTMENT_ID)}
                                                                >
                                                                    Delete
                                                                </a>
                                                            </li>
                                                        </>
                                                    )}
                                                </ul>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination (Static) */}
                <div className="p-6 border-t border-base-300 flex items-center justify-between">
                    <p className="text-sm text-base-content/60">
                        Showing <span className="font-semibold">{filteredAppointments.length}</span> of <span className="font-semibold">{appointments.length}</span> appointments
                    </p>
                    <div className="join">
                        <button className="join-item btn btn-sm">«</button>
                        <button className="join-item btn btn-sm btn-active">1</button>
                        <button className="join-item btn btn-sm">»</button>
                    </div>
                </div>
            </div>

            <AppointmentFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreate}
            />
        </Layout>
    );
}
