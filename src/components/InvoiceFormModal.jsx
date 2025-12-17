import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { appointmentService, billingService } from '../services/api';

export default function InvoiceFormModal({ isOpen, onClose, onSubmit }) {
    const [formData, setFormData] = useState({
        appointmentId: '',
        patientId: '',
    });
    const [items, setItems] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [medicines, setMedicines] = useState([]);

    // Initial Item State
    const initialItem = {
        type: 'MEDICINE', // MEDICINE, SERVICE, DOCTOR_FEE, OTHER
        name: '',
        quantity: 1,
        price: 0
    };

    const [newItem, setNewItem] = useState(initialItem);

    useEffect(() => {
        if (isOpen) {
            loadAppointments();
            loadMedicines();
            setItems([]);
            setFormData({ appointmentId: '', patientId: '' });
        }
    }, [isOpen]);

    const loadAppointments = async () => {
        try {
            const response = await appointmentService.getAll();
            const completed = response.data.filter(a => a.STATUS === 'COMPLETED');
            setAppointments(completed);
        } catch (error) {
            console.error('Error loading appointments:', error);
        }
    };

    const loadMedicines = async () => {
        try {
            const response = await billingService.getMedicines();
            setMedicines(response.data);
        } catch (error) {
            console.error('Error loading medicines:', error);
        }
    };

    const handleAppointmentChange = (e) => {
        const apptId = e.target.value;
        const appt = appointments.find(a => String(a.APPOINTMENT_ID) === apptId);
        if (appt) {
            setFormData({
                appointmentId: apptId,
                patientId: appt.PATIENT_ID,
            });
        } else {
            setFormData({ appointmentId: '', patientId: '' });
        }
    };

    const handleAddItem = () => {
        if (!newItem.name || newItem.price <= 0) {
            alert("Please enter valid item details.");
            return;
        }
        setItems([...items, { ...newItem, total: newItem.quantity * newItem.price }]);
        setNewItem(initialItem);
    };

    const handleRemoveItem = (index) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleMedicineSelect = (e) => {
        const medName = e.target.value;
        const med = medicines.find(m => m.NAME === medName);
        if (med) {
            setNewItem({
                ...newItem,
                name: med.NAME,
                price: med.PRICE,
                type: 'MEDICINE'
            });
        } else {
            setNewItem({ ...newItem, name: medName }); // Custom or reset
        }
    };

    const calculateTotal = () => {
        return items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (items.length === 0) {
            alert("Please add at least one item to the invoice.");
            return;
        }
        onSubmit({
            ...formData,
            items: items
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-base-100 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-base-300">
                    <h2 className="text-xl font-bold">Create Invoice</h2>
                    <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Header Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-control">
                            <label className="label"><span className="label-text">Appointment (Completed)</span></label>
                            <select
                                name="appointmentId"
                                value={formData.appointmentId}
                                onChange={handleAppointmentChange}
                                className="select select-bordered"
                                required
                            >
                                <option value="">Select Appointment</option>
                                {appointments.map(a => (
                                    <option key={a.APPOINTMENT_ID} value={a.APPOINTMENT_ID}>
                                        {a.PATIENT_NAME || a.PATIENT_ID} - {new Date(a.APPOINTMENT_DATE).toLocaleDateString()}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-control">
                            <label className="label"><span className="label-text">Patient ID</span></label>
                            <input type="text" value={formData.patientId} readOnly className="input input-bordered bg-base-200" />
                        </div>
                    </div>

                    <div className="divider">Items</div>

                    {/* Add Item Form */}
                    <div className="bg-base-200 p-4 rounded-lg space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                            <div className="form-control">
                                <label className="label text-xs">Type</label>
                                <select
                                    className="select select-bordered select-sm w-full"
                                    value={newItem.type}
                                    onChange={(e) => setNewItem({ ...newItem, type: e.target.value, name: '', price: 0 })}
                                >
                                    <option value="MEDICINE">Medicine</option>
                                    <option value="SERVICE">Service</option>
                                    <option value="DOCTOR_FEE">Doctor Fee</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>

                            <div className="form-control md:col-span-2">
                                <label className="label text-xs">Item Name</label>
                                {newItem.type === 'MEDICINE' ? (
                                    <select
                                        className="select select-bordered select-sm w-full"
                                        value={newItem.name}
                                        onChange={handleMedicineSelect}
                                    >
                                        <option value="">Select Medicine</option>
                                        {medicines.map(m => (
                                            <option key={m.MEDICINE_ID} value={m.NAME}>{m.NAME} (LKR {m.PRICE})</option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        type="text"
                                        className="input input-bordered input-sm w-full"
                                        placeholder="Enter name"
                                        value={newItem.name}
                                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                    />
                                )}
                            </div>

                            <div className="form-control">
                                <label className="label text-xs">Price</label>
                                <input
                                    type="number"
                                    className="input input-bordered input-sm w-full"
                                    min="0"
                                    step="0.01"
                                    value={newItem.price}
                                    onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) || 0 })}
                                    readOnly={newItem.type === 'MEDICINE' && newItem.name !== ''} // Read-only if selected from DB
                                />
                            </div>

                            <div className="form-control">
                                <label className="label text-xs">Qty</label>
                                <input
                                    type="number"
                                    className="input input-bordered input-sm w-full"
                                    min="1"
                                    value={newItem.quantity}
                                    onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
                                />
                            </div>
                            <div className="form-control flex justify-end">
                                <button type="button" onClick={handleAddItem} className="btn btn-primary btn-sm mt-8">
                                    <Plus size={16} /> Add
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Items List */}
                    <div className="overflow-x-auto border rounded-lg">
                        <table className="table table-sm">
                            <thead className="bg-base-200">
                                <tr>
                                    <th>Type</th>
                                    <th>Item</th>
                                    <th>Qty</th>
                                    <th>Price</th>
                                    <th>Total</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.length === 0 ? (
                                    <tr><td colSpan="6" className="text-center text-base-content/50 py-4">No items added</td></tr>
                                ) : (
                                    items.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="text-xs">{item.type}</td>
                                            <td>{item.name}</td>
                                            <td>{item.quantity}</td>
                                            <td>LKR {item.price.toFixed(2)}</td>
                                            <td className="font-bold">LKR {(item.quantity * item.price).toFixed(2)}</td>
                                            <td>
                                                <button type="button" onClick={() => handleRemoveItem(idx)} className="btn btn-ghost btn-xs text-error">
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colSpan="4" className="text-right font-bold text-lg">Total Amount:</td>
                                    <td className="font-bold text-lg text-primary">LKR {calculateTotal().toFixed(2)}</td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    <div className="modal-action">
                        <button type="button" onClick={onClose} className="btn">Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={items.length === 0 || !formData.appointmentId}>
                            Generate Invoice
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
