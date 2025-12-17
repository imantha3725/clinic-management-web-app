import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Plus, Search, Edit, Trash2, Eye, Award } from 'lucide-react';
import { doctorService } from '../services/api';
import DoctorFormModal from '../components/DoctorFormModal';

export default function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const response = await doctorService.getAll();
            setDoctors(response.data);
        } catch (error) {
            console.error('Error fetching doctors:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setSelectedDoctor(null);
        setIsModalOpen(true);
    };

    const handleEdit = (doctor) => {
        setSelectedDoctor(doctor);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this doctor?')) {
            try {
                await doctorService.delete(id);
                fetchDoctors();
            } catch (error) {
                console.error('Error deleting doctor:', error);
            }
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            // Optimistic update locally or wait for refresh
            // For simplicity, we just call update and refresh
            await doctorService.update(id, { status: newStatus });
            fetchDoctors();
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status.');
        }
    };

    const handleFormSubmit = async (data) => {
        try {
            if (selectedDoctor) {
                await doctorService.update(selectedDoctor._id, data);
            } else {
                await doctorService.create(data);
            }
            fetchDoctors();
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error saving doctor:', error);
            alert('Failed to save doctor. Please check inputs.');
        }
    };

    const filteredDoctors = doctors.filter(doctor =>
        `${doctor.firstName} ${doctor.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <Layout title="Doctor Management" subtitle="Manage and view all doctor profiles">
                <div className="flex justify-center items-center h-64">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Doctor Management" subtitle="Manage and view all doctor profiles">
            <div className="bg-base-100 rounded-lg shadow-sm border border-base-300">
                {/* Header with Search and Add Button */}
                <div className="p-6 border-b border-base-300">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" size={20} />
                            <input
                                type="text"
                                placeholder="Search doctors by name, email, or specialty..."
                                className="input input-bordered w-full pl-10"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <button onClick={handleAdd} className="btn btn-primary gap-2 w-full md:w-auto">
                            <Plus size={20} />
                            Add New Doctor
                        </button>
                    </div>
                </div>

                {/* Doctors Table */}
                <div className="overflow-x-auto">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Specialty</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Experience</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDoctors.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-8 text-base-content/60">
                                        No doctors found
                                    </td>
                                </tr>
                            ) : (
                                filteredDoctors.map((doctor) => (
                                    <tr key={doctor._id} className="hover">
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <Award size={16} className="text-primary" />
                                                <div className="font-semibold">{doctor.firstName} {doctor.lastName}</div>
                                            </div>
                                        </td>
                                        <td><span className="badge badge-outline">{doctor.specialization}</span></td>
                                        <td>{doctor.contactNumber}</td>
                                        <td>{doctor.email}</td>
                                        <td>{doctor.experience} years</td>
                                        <td>
                                            <select
                                                className={`select select-bordered select-xs ${doctor.status === 'Active' ? 'select-success' :
                                                        doctor.status === 'On Leave' ? 'select-warning' : 'select-error'
                                                    }`}
                                                value={doctor.status}
                                                onChange={(e) => handleStatusUpdate(doctor._id, e.target.value)}
                                            >
                                                <option value="Active">Active</option>
                                                <option value="On Leave">On Leave</option>
                                                <option value="Inactive">Inactive</option>
                                            </select>
                                        </td>
                                        <td>
                                            <div className="flex gap-2">
                                                <button className="btn btn-ghost btn-sm btn-square" title="View Details">
                                                    <Eye size={16} />
                                                </button>
                                                <button onClick={() => handleEdit(doctor)} className="btn btn-ghost btn-sm btn-square" title="Edit">
                                                    <Edit size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(doctor._id)} className="btn btn-ghost btn-sm btn-square text-error" title="Delete">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination (Static for now) */}
                <div className="p-6 border-t border-base-300 flex items-center justify-between">
                    <p className="text-sm text-base-content/60">
                        Showing <span className="font-semibold">{filteredDoctors.length}</span> of <span className="font-semibold">{doctors.length}</span> doctors
                    </p>
                    <div className="join">
                        <button className="join-item btn btn-sm">«</button>
                        <button className="join-item btn btn-sm btn-active">1</button>
                        <button className="join-item btn btn-sm">»</button>
                    </div>
                </div>
            </div>

            <DoctorFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleFormSubmit}
                initialData={selectedDoctor}
            />
        </Layout>
    );
}
