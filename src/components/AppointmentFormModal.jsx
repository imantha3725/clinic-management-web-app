import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { patientService, doctorService } from '../services/api';

export default function AppointmentFormModal({ isOpen, onClose, onSubmit }) {
    const [formData, setFormData] = useState({
        patientId: '',
        doctorId: '',
        appointmentDate: '',
        time: '',
        reason: ''
    });

    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);

    useEffect(() => {
        if (isOpen) {
            loadData();
        }
    }, [isOpen]);

    const loadData = async () => {
        try {
            const [patientsRes, doctorsRes] = await Promise.all([
                patientService.getAll(),
                doctorService.getAll()
            ]);
            setPatients(patientsRes.data);
            setDoctors(doctorsRes.data);
        } catch (error) {
            console.error('Error loading data for appointment form:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Combine date and time for backend
        // backend expects 'YYYY-MM-DD HH:mm:ss' or ISO string that can be parsed
        const combinedDateTime = `${formData.appointmentDate} ${formData.time}:00`;

        onSubmit({
            patientId: formData.patientId,
            doctorId: formData.doctorId,
            appointmentDate: combinedDateTime,
            reason: formData.reason
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-base-100 rounded-lg shadow-xl w-full max-w-md">
                <div className="flex items-center justify-between p-6 border-b border-base-300">
                    <h2 className="text-xl font-bold">New Appointment</h2>
                    <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">Patient</span>
                        </label>
                        <select
                            name="patientId"
                            value={formData.patientId}
                            onChange={handleChange}
                            className="select select-bordered"
                            required
                        >
                            <option value="">Select Patient</option>
                            {patients.map(p => (
                                <option key={p._id} value={p._id}>
                                    {p.firstName} {p.lastName} (ID: {p._id.slice(-4)})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">Doctor</span>
                        </label>
                        <select
                            name="doctorId"
                            value={formData.doctorId}
                            onChange={handleChange}
                            className="select select-bordered"
                            required
                        >
                            <option value="">Select Doctor</option>
                            {doctors.map(d => (
                                <option key={d._id} value={d._id}>
                                    Dr. {d.firstName} {d.lastName} - {d.specialization}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Date</span>
                            </label>
                            <input
                                type="date"
                                name="appointmentDate"
                                value={formData.appointmentDate}
                                onChange={handleChange}
                                className="input input-bordered"
                                required
                            />
                        </div>
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Time</span>
                            </label>
                            <input
                                type="time"
                                name="time"
                                value={formData.time}
                                onChange={handleChange}
                                className="input input-bordered"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">Reason</span>
                        </label>
                        <textarea
                            name="reason"
                            value={formData.reason}
                            onChange={handleChange}
                            className="textarea textarea-bordered h-24"
                            placeholder="Reason for visit..."
                            required
                        ></textarea>
                    </div>

                    <div className="modal-action">
                        <button type="button" onClick={onClose} className="btn">Cancel</button>
                        <button type="submit" className="btn btn-primary">Create Appointment</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
