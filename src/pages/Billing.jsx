import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Plus, Search, Download, Eye, DollarSign, CreditCard, CheckCircle, Check } from 'lucide-react';
import { billingService } from '../services/api';
import InvoiceFormModal from '../components/InvoiceFormModal';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Billing() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const response = await billingService.getAll();
            setInvoices(response.data);
        } catch (error) {
            console.error('Error fetching invoices:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (data) => {
        try {
            await billingService.create(data);
            fetchInvoices();
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error creating invoice:', error);
            alert('Failed to generate invoice. ' + (error.response?.data?.message || error.message));
        }
    };

    const handleMarkAsPaid = async (id) => {
        // Removed confirm for easier testing and robust UX
        try {
            await billingService.updateStatus(id, 'PAID');
            fetchInvoices();
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status.');
        }
    };

    const handleDownloadPDF = async (invoice) => {
        try {
            // Fetch items for this invoice
            const response = await billingService.getItems(invoice.INVOICE_ID);
            const items = response.data;

            const doc = new jsPDF();

            // Header
            doc.setFontSize(22);
            doc.text("CareLink Clinic", 14, 20);
            doc.setFontSize(12);
            doc.text("Invoice #" + invoice.INVOICE_ID, 14, 30);
            doc.text("Date: " + new Date(invoice.CREATED_AT).toLocaleDateString(), 14, 36);
            doc.text("Patient ID: " + invoice.PATIENT_ID, 14, 42);

            // Table
            autoTable(doc, {
                startY: 50,
                head: [['Type', 'Item Name', 'Qty', 'Unit Price', 'Total']],
                body: items.map(item => [
                    item.ITEM_TYPE,
                    item.ITEM_NAME,
                    item.QUANTITY,
                    `LKR ${item.UNIT_PRICE.toFixed(2)}`,
                    `LKR ${item.TOTAL_PRICE.toFixed(2)}`
                ]),
                foot: [['', '', '', 'Total Amount:', `LKR ${invoice.AMOUNT.toFixed(2)}`]]
            });

            // Save
            const safeId = invoice.INVOICE_ID || 'unknown';
            const filename = `invoice_${safeId}.pdf`;
            doc.save(filename);

        } catch (error) {
            console.error('Error downloading PDF:', error);
            alert('Failed to download PDF: ' + error.message);
        }
    };

    const filteredInvoices = invoices.filter(invoice => {
        const searchLower = searchQuery.toLowerCase();
        const matchesSearch =
            (invoice.PATIENT_NAME?.toLowerCase() || '').includes(searchLower) ||
            invoice.PATIENT_ID?.toLowerCase().includes(searchLower) ||
            String(invoice.INVOICE_ID).toLowerCase().includes(searchLower);

        const matchesFilter = filterStatus === 'all' || invoice.STATUS === filterStatus.toUpperCase();

        return matchesSearch && matchesFilter;
    });

    const getStatusBadge = (status) => {
        const statusConfig = {
            PAID: { color: 'badge-success', text: 'PAID' },
            PENDING: { color: 'badge-warning', text: 'PENDING' },
            OVERDUE: { color: 'badge-error', text: 'OVERDUE' },
            CANCELLED: { color: 'badge-error', text: 'CANCELLED' },
        };

        const config = statusConfig[status] || statusConfig.PENDING;

        return <span className={`badge ${config.color} badge-sm`}>{config.text}</span>;
    };

    // Calculate summary stats
    const totalRevenue = invoices
        .filter(inv => inv.STATUS === 'PAID')
        .reduce((sum, inv) => sum + (inv.AMOUNT || 0), 0);

    // ... rest of the stats ...
    const paidInvoices = invoices.filter(inv => inv.STATUS === 'PAID');
    const pendingInvoices = invoices.filter(inv => inv.STATUS === 'PENDING');
    const overdueInvoices = invoices.filter(inv => inv.STATUS === 'OVERDUE');

    if (loading) {
        return (
            <Layout title="Billing & Invoices" subtitle="Manage patient billing and invoices">
                <div className="flex justify-center items-center h-64">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Billing & Invoices" subtitle="Manage patient billing and invoices">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div className="bg-base-100 rounded-lg p-6 shadow-sm border border-base-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-base-content/60 mb-1">Total Revenue (PAID)</p>
                            <h3 className="text-2xl font-bold text-base-content">LKR {totalRevenue.toLocaleString()}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-lg bg-success/20 flex items-center justify-center text-success">
                            <DollarSign size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-base-100 rounded-lg p-6 shadow-sm border border-base-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-base-content/60 mb-1">Paid Invoices</p>
                            <h3 className="text-2xl font-bold text-base-content">{paidInvoices.length}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-lg bg-success/20 flex items-center justify-center text-success">
                            <CheckCircle size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-base-100 rounded-lg p-6 shadow-sm border border-base-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-base-content/60 mb-1">Pending</p>
                            <h3 className="text-2xl font-bold text-base-content">{pendingInvoices.length}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-lg bg-warning/20 flex items-center justify-center text-warning">
                            <CreditCard size={24} />
                        </div>
                    </div>
                </div>

                <div className="bg-base-100 rounded-lg p-6 shadow-sm border border-base-300">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-base-content/60 mb-1">Overdue</p>
                            <h3 className="text-2xl font-bold text-base-content">{overdueInvoices.length}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-lg bg-error/20 flex items-center justify-center text-error">
                            <CreditCard size={24} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-base-100 rounded-lg shadow-sm border border-base-300">
                {/* Header with Search, Filter and Add Button */}
                <div className="p-6 border-b border-base-300">
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search invoice ID or Patient ID..."
                                    className="input input-bordered w-full pl-10"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            <button onClick={() => setIsModalOpen(true)} className="btn btn-primary gap-2 w-full md:w-auto">
                                <Plus size={20} />
                                Create Invoice
                            </button>
                        </div>

                        {/* Status Filter */}
                        <div className="join">
                            <button
                                className={`join-item btn btn-sm ${filterStatus === 'all' ? 'btn-active' : ''}`}
                                onClick={() => setFilterStatus('all')}
                            >
                                All
                            </button>
                            <button
                                className={`join-item btn btn-sm ${filterStatus === 'paid' ? 'btn-active' : ''}`}
                                onClick={() => setFilterStatus('paid')}
                            >
                                Paid
                            </button>
                            <button
                                className={`join-item btn btn-sm ${filterStatus === 'pending' ? 'btn-active' : ''}`}
                                onClick={() => setFilterStatus('pending')}
                            >
                                Pending
                            </button>
                            <button
                                className={`join-item btn btn-sm ${filterStatus === 'overdue' ? 'btn-active' : ''}`}
                                onClick={() => setFilterStatus('overdue')}
                            >
                                Overdue
                            </button>
                        </div>
                    </div>
                </div>

                {/* Invoices Table */}
                <div className="overflow-x-auto">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Invoice ID</th>
                                <th>Patient Name</th>
                                <th>Patient ID</th>
                                <th>Date</th>
                                <th>Amount</th>
                                <th>Payment Method</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInvoices.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-8 text-base-content/60">
                                        No invoices found
                                    </td>
                                </tr>
                            ) : (
                                filteredInvoices.map((invoice) => (
                                    <tr key={invoice.INVOICE_ID} className="hover">
                                        <td className="font-semibold">{invoice.INVOICE_ID}</td>
                                        <td>{invoice.PATIENT_NAME}</td>
                                        <td>{invoice.PATIENT_ID}</td>
                                        <td>{invoice.CREATED_AT ? new Date(invoice.CREATED_AT).toLocaleDateString() : 'N/A'}</td>
                                        <td className="font-semibold">LKR {invoice.AMOUNT.toFixed(2)}</td>
                                        <td>{invoice.PAYMENT_METHOD || '-'}</td>
                                        <td>{getStatusBadge(invoice.STATUS)}</td>
                                        <td>
                                            <div className="flex gap-2">
                                                <button
                                                    className="btn btn-ghost btn-sm btn-square"
                                                    title="Download PDF"
                                                    onClick={() => handleDownloadPDF(invoice)}
                                                >
                                                    <Download size={16} />
                                                </button>
                                                {invoice.STATUS !== 'PAID' && (
                                                    <button
                                                        className="btn btn-ghost btn-sm btn-square text-success"
                                                        title="Mark as Paid"
                                                        onClick={() => handleMarkAsPaid(invoice.INVOICE_ID)}
                                                    >
                                                        <Check size={16} />
                                                    </button>
                                                )}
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
                        Showing <span className="font-semibold">{filteredInvoices.length}</span> of <span className="font-semibold">{invoices.length}</span> invoices
                    </p>
                    <div className="join">
                        <button className="join-item btn btn-sm">«</button>
                        <button className="join-item btn btn-sm btn-active">1</button>
                        <button className="join-item btn btn-sm">»</button>
                    </div>
                </div>
            </div>

            <InvoiceFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreate}
            />
        </Layout>
    );
}
