import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Plus, Edit, Trash2, Search, Package, Stethoscope, Activity } from 'lucide-react';
import { catalogService } from '../services/api';

export default function Catalog() {
    const [activeTab, setActiveTab] = useState('medicines'); // medicines, services, doctor_fees
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock_quantity: ''
    });

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            let response;
            if (activeTab === 'medicines') response = await catalogService.getMedicines();
            else if (activeTab === 'services') response = await catalogService.getServices();
            else if (activeTab === 'doctor_fees') response = await catalogService.getDoctorFees();

            setData(response.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            name: item.NAME || item.name,
            description: item.DESCRIPTION || item.description || '',
            price: item.PRICE || item.price,
            stock_quantity: item.STOCK_QUANTITY || item.stock_quantity || ''
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            if (activeTab === 'medicines') await catalogService.deleteMedicine(id);
            else if (activeTab === 'services') await catalogService.deleteService(id);
            else if (activeTab === 'doctor_fees') await catalogService.deleteDoctorFee(id);
            fetchData();
        } catch (error) {
            alert('Error deleting item: ' + error.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                stock_quantity: activeTab === 'medicines' ? parseInt(formData.stock_quantity) : undefined
            };

            if (editingItem) {
                // UPDATE
                const id = editingItem.MEDICINE_ID || editingItem.SERVICE_ID || editingItem.FEE_ID;
                if (activeTab === 'medicines') await catalogService.updateMedicine(id, payload);
                else if (activeTab === 'services') await catalogService.updateService(id, payload);
                else if (activeTab === 'doctor_fees') await catalogService.updateDoctorFee(id, payload);
            } else {
                // CREATE
                if (activeTab === 'medicines') await catalogService.createMedicine(payload);
                else if (activeTab === 'services') await catalogService.createService(payload);
                else if (activeTab === 'doctor_fees') await catalogService.createDoctorFee(payload);
            }
            setIsModalOpen(false);
            setEditingItem(null);
            setFormData({ name: '', description: '', price: '', stock_quantity: '' });
            fetchData();
        } catch (error) {
            alert('Error saving item: ' + error.message);
        }
    };

    const filteredData = data.filter(item =>
        (item.NAME || item.name || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getId = (item) => item.MEDICINE_ID || item.SERVICE_ID || item.FEE_ID;

    return (
        <Layout title="Catalog Management" subtitle="Manage medicines, services, and fees">
            <div className="bg-base-100 rounded-lg shadow-sm border border-base-300">

                {/* Tabs */}
                <div className="tabs tabs-boxed p-4 bg-base-100 border-b border-base-300 rounded-none">
                    <a className={`tab ${activeTab === 'medicines' ? 'tab-active' : ''}`} onClick={() => setActiveTab('medicines')}>
                        <Package size={16} className="mr-2" /> Medicines
                    </a>
                    <a className={`tab ${activeTab === 'services' ? 'tab-active' : ''}`} onClick={() => setActiveTab('services')}>
                        <Activity size={16} className="mr-2" /> Services
                    </a>
                    <a className={`tab ${activeTab === 'doctor_fees' ? 'tab-active' : ''}`} onClick={() => setActiveTab('doctor_fees')}>
                        <Stethoscope size={16} className="mr-2" /> Doctor Fees
                    </a>
                </div>

                {/* Toolbar */}
                <div className="p-6 border-b border-base-300 flex flex-col md:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" size={20} />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="input input-bordered w-full pl-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => { setEditingItem(null); setFormData({ name: '', description: '', price: '', stock_quantity: '' }); setIsModalOpen(true); }}
                        className="btn btn-primary gap-2"
                    >
                        <Plus size={20} /> Add New
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Price</th>
                                {activeTab === 'medicines' && <th>Stock</th>}
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="text-center py-8"><span className="loading loading-spinner"></span></td></tr>
                            ) : filteredData.length === 0 ? (
                                <tr><td colSpan="5" className="text-center py-8 text-base-content/60">No items found</td></tr>
                            ) : (
                                filteredData.map(item => (
                                    <tr key={getId(item)} className="hover">
                                        <td className="font-semibold">{item.NAME || item.name}</td>
                                        <td>{item.DESCRIPTION || item.description || '-'}</td>
                                        <td>LKR {(item.PRICE || item.price).toFixed(2)}</td>
                                        {activeTab === 'medicines' &&
                                            <td><span className="badge badge-neutral">{item.STOCK_QUANTITY || 0}</span></td>
                                        }
                                        <td className="text-right">
                                            <button onClick={() => handleEdit(item)} className="btn btn-ghost btn-sm btn-square"><Edit size={16} /></button>
                                            <button onClick={() => handleDelete(getId(item))} className="btn btn-ghost btn-sm btn-square text-error"><Trash2 size={16} /></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-base-100 rounded-lg shadow-xl w-full max-w-md">
                        <div className="p-6 border-b border-base-300">
                            <h3 className="font-bold text-lg">{editingItem ? 'Edit Item' : 'Add New Item'}</h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="form-control">
                                <label className="label">Name</label>
                                <input type="text" className="input input-bordered" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div className="form-control">
                                <label className="label">Description</label>
                                <textarea className="textarea textarea-bordered" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="form-control">
                                    <label className="label">Price</label>
                                    <input type="number" step="0.01" className="input input-bordered" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                                </div>
                                {activeTab === 'medicines' && (
                                    <div className="form-control">
                                        <label className="label">Stock</label>
                                        <input type="number" className="input input-bordered" required value={formData.stock_quantity} onChange={e => setFormData({ ...formData, stock_quantity: e.target.value })} />
                                    </div>
                                )}
                            </div>
                            <div className="modal-action">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="btn">Cancel</button>
                                <button type="submit" className="btn btn-primary">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
