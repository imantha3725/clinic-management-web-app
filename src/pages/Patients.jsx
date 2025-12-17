import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react';
import { patientService } from '../services/api';
import PatientFormModal from '../components/PatientFormModal';

export default function Patients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const response = await patientService.getAll();
            setPatients(response.data);
        } catch (error) {
            console.error('Error fetching patients:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setSelectedPatient(null);
        setIsModalOpen(true);
    };

    const handleEdit = (patient) => {
        setSelectedPatient(patient);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this patient?')) {
            try {
                await patientService.delete(id);
                fetchPatients();
            } catch (error) {
                console.error('Error deleting patient:', error);
            }
        }
    };

    const handleFormSubmit = async (data) => {
        try {
            if (selectedPatient) {
                await patientService.update(selectedPatient._id, data);
            } else {
                await patientService.create(data);
            }
            fetchPatients();
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error saving patient:', error);
            alert('Failed to save patient. Please check the inputs.');
        }
    };

    const calculateAge = (dob) => {
        if (!dob) return 'N/A';
        const diff = Date.now() - new Date(dob).getTime();
        const ageDate = new Date(diff);
        return Math.abs(ageDate.getUTCFullYear() - 1970);
    };

    const filteredPatients = patients.filter(patient =>
        `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        patient.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <Layout title="Patient Management" subtitle="Manage and view all patient records">
                <div className="flex justify-center items-center h-64">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Patient Management" subtitle="Manage and view all patient records">
            <div className="bg-base-100 rounded-lg shadow-sm border border-base-300">
                {/* Header with Search and Add Button */}
                <div className="p-6 border-b border-base-300">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" size={20} />
                            <input
                                type="text"
                                placeholder="Search patients by name or email..."
                                className="input input-bordered w-full pl-10"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <button onClick={handleAdd} className="btn btn-primary gap-2 w-full md:w-auto">
                            <Plus size={20} />
                            Add New Patient
                        </button>
                    </div>
                </div>

                {/* Patients Table */}
                <div className="overflow-x-auto">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Gender</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPatients.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-8 text-base-content/60">
                                        No patients found
                                    </td>
                                </tr>
                            ) : (
                                filteredPatients.map((patient) => (
                                    <tr key={patient._id} className="hover">
                                        <td>
                                            <div className="font-semibold">{patient.firstName} {patient.lastName}</div>
                                        </td>
                                        <td>{calculateAge(patient.dateOfBirth)}</td>
                                        <td>{patient.gender}</td>
                                        <td>{patient.contactNumber}</td>
                                        <td>{patient.email}</td>
                                        <td>
                                            <div className="flex gap-2">
                                                <button className="btn btn-ghost btn-sm btn-square" title="View Details">
                                                    <Eye size={16} />
                                                </button>
                                                <button onClick={() => handleEdit(patient)} className="btn btn-ghost btn-sm btn-square" title="Edit">
                                                    <Edit size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(patient._id)} className="btn btn-ghost btn-sm btn-square text-error" title="Delete">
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
                        Showing <span className="font-semibold">{filteredPatients.length}</span> of <span className="font-semibold">{patients.length}</span> patients
                    </p>
                    <div className="join">
                        <button className="join-item btn btn-sm">«</button>
                        <button className="join-item btn btn-sm btn-active">1</button>
                        <button className="join-item btn btn-sm">»</button>
                    </div>
                </div>
            </div>

            <PatientFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleFormSubmit}
                initialData={selectedPatient}
            />
        </Layout>
    );
}
