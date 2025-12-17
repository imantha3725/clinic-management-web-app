import { getConnection } from '../config/oracledb.js';
import oracledb from 'oracledb';
import Patient from '../models/Patient.js';

// Get all invoices
export const getAllInvoices = async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        // Fetch all invoices from Oracle
        const result = await connection.execute(
            `SELECT * FROM invoices ORDER BY created_at DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        
        const invoices = result.rows;

        // Extract unique IDs
        const patientIds = [...new Set(invoices.map(i => i.PATIENT_ID))];

        // Fetch patient details from MongoDB
        const patients = await Patient.find({ _id: { $in: patientIds } });

        // Create lookup map
        const patientMap = patients.reduce((acc, p) => {
            acc[p._id.toString()] = `${p.firstName} ${p.lastName}`;
            return acc;
        }, {});

        // Merge patient names into invoices
        const enrichedInvoices = invoices.map(inv => ({
            ...inv,
            PATIENT_NAME: patientMap[inv.PATIENT_ID] || 'Unknown Patient'
        }));

        res.json(enrichedInvoices);
    } catch (err) {
        res.status(500).json({ message: err.message });
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
};

// Get all medicines (for selection in invoice)
export const getMedicines = async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        const result = await connection.execute(
            `SELECT * FROM medicines ORDER BY name ASC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
};

// Get items for a specific invoice
export const getInvoiceItems = async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        const result = await connection.execute(
            `SELECT * FROM invoice_items WHERE invoice_id = :id`,
            [parseInt(req.params.id)],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
};

// Create new invoice
export const createInvoice = async (req, res) => {
    const { appointmentId, patientId, items } = req.body; // items: [{ type, name, quantity, price }]
    let connection;
    try {
        connection = await getConnection();
        
        // 1. Create Invoice Header via Stored Procedure
        const resultHeader = await connection.execute(
            `BEGIN
                 sp_generate_invoice(:appointment_id, :patient_id, 0, :invoice_id, :message);
             END;`,
            {
                appointment_id: appointmentId,
                patient_id: patientId,
                invoice_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
                message: { dir: oracledb.BIND_OUT, type: oracledb.STRING }
            }
        );

        const invoiceId = resultHeader.outBinds.invoice_id;
        console.log(`Invoice created: ${invoiceId}`);

        // 2. Add Items
        if (items && items.length > 0) {
            for (const item of items) {
                 await connection.execute(
                    `BEGIN
                        sp_add_invoice_item(:invoice_id, :item_type, :item_name, :quantity, :unit_price, :message);
                    END;`,
                    {
                        invoice_id: invoiceId,
                        item_type: item.type,
                        item_name: item.name,
                        quantity: item.quantity,
                        unit_price: item.price,
                        message: { dir: oracledb.BIND_OUT, type: oracledb.STRING }
                    }
                );
            }
        }

        await connection.commit();

        res.status(201).json({
            message: 'Invoice generated successfully with items',
            invoiceId: invoiceId
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
};

// Update invoice status (e.g., Mark as Paid)
export const updateStatus = async (req, res) => {
    const { status } = req.body;
    let connection;
    try {
        connection = await getConnection();
        const result = await connection.execute(
            `BEGIN
                 sp_update_invoice_status(:invoice_id, :status, :message);
             END;`,
            {
                invoice_id: parseInt(req.params.id),
                status: status,
                message: { dir: oracledb.BIND_OUT, type: oracledb.STRING }
            }
        );
        
        await connection.commit(); // Important to commit changes
        
        res.json({ message: result.outBinds.message });
    } catch (err) {
        res.status(500).json({ message: err.message });
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
};
