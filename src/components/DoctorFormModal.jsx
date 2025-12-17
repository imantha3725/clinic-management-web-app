import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function DoctorFormModal({ isOpen, onClose, onSubmit, initialData }) {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        specialization: '',
        qualification: '',
        experience: '', // Number
        contactNumber: '',
        email: '',
        availability: {
            days: [], // Array of strings
            startTime: '',
            endTime: ''
        },
        status: 'Active'
    });

    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                availability: initialData.availability || { days: [], startTime: '', endTime: '' },
            });
        } else {
            setFormData({
                firstName: '',
                lastName: '',
                specialization: '',
                qualification: '',
                experience: '',
                contactNumber: '',
                email: '',
                availability: {
                    days: [],
                    startTime: '',
                    endTime: ''
                },
                status: 'Active'
            });
        }
    }, [initialData, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAvailabilityChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            availability: { ...prev.availability, [name]: value }
        }));
    };

    const handleDayToggle = (day) => {
        setFormData(prev => {
            const currentDays = prev.availability.days || [];
            const newDays = currentDays.includes(day)
                ? currentDays.filter(d => d !== day)
                : [...currentDays, day];
            return {
                ...prev,
                availability: { ...prev.availability, days: newDays }
            };
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Transform availability to match schema: [{day, startTime, endTime}]
        const formattedAvailability = formData.availability.days.map(day => ({
            day,
            startTime: formData.availability.startTime,
            endTime: formData.availability.endTime
        }));

        const submissionData = {
            ...formData,
            availability: formattedAvailability
        };

        onSubmit(submissionData);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-base-100 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-base-300 sticky top-0 bg-base-100 z-10">
                    <h2 className="text-xl font-bold">{initialData ? 'Edit Doctor' : 'Add New Doctor'}</h2>
                    <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">First Name</span>
                            </label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                className="input input-bordered"
                                required
                            />
                        </div>
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Last Name</span>
                            </label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                className="input input-bordered"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Specialization</span>
                            </label>
                            <input
                                type="text"
                                name="specialization"
                                value={formData.specialization}
                                onChange={handleChange}
                                className="input input-bordered"
                                required
                            />
                        </div>
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Qualification</span>
                            </label>
                            <input
                                type="text"
                                name="qualification"
                                value={formData.qualification}
                                onChange={handleChange}
                                className="input input-bordered"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Experience (Years)</span>
                            </label>
                            <input
                                type="number"
                                name="experience"
                                value={formData.experience}
                                onChange={handleChange}
                                className="input input-bordered"
                                required
                            />
                        </div>
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Status</span>
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="select select-bordered"
                            >
                                <option value="Active">Active</option>
                                <option value="On Leave">On Leave</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Contact Number</span>
                            </label>
                            <input
                                type="tel"
                                name="contactNumber"
                                value={formData.contactNumber}
                                onChange={handleChange}
                                className="input input-bordered"
                                required
                            />
                        </div>
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Email</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="input input-bordered"
                                required
                            />
                        </div>
                    </div>

                    <div className="divider">Availability</div>

                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">Available Days</span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {daysOfWeek.map(day => (
                                <button
                                    key={day}
                                    type="button"
                                    className={`btn btn-sm ${formData.availability.days.includes(day) ? 'btn-primary' : 'btn-outline'}`}
                                    onClick={() => handleDayToggle(day)}
                                >
                                    {day.slice(0, 3)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">Start Time</span>
                            </label>
                            <input
                                type="time"
                                name="startTime"
                                value={formData.availability.startTime}
                                onChange={handleAvailabilityChange}
                                className="input input-bordered"
                            />
                        </div>
                        <div className="form-control">
                            <label className="label">
                                <span className="label-text">End Time</span>
                            </label>
                            <input
                                type="time"
                                name="endTime"
                                value={formData.availability.endTime}
                                onChange={handleAvailabilityChange}
                                className="input input-bordered"
                            />
                        </div>
                    </div>

                    <div className="modal-action">
                        <button type="button" onClick={onClose} className="btn">Cancel</button>
                        <button type="submit" className="btn btn-primary">Save Doctor</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
