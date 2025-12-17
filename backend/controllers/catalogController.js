import { getConnection } from '../config/oracledb.js';
import oracledb from 'oracledb';

// Helper to execute query
async function executeQuery(sql, binds = [], options = {}) {
    let connection;
    try {
        connection = await getConnection();
        const result = await connection.execute(sql, binds, { ...options, outFormat: oracledb.OUT_FORMAT_OBJECT });
        if (!sql.trim().toUpperCase().startsWith('SELECT')) {
            await connection.commit();
        }
        return result;
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
}

// === MEDICINES ===
export const getAllMedicines = async (req, res) => {
    try {
        const result = await executeQuery('SELECT * FROM medicines ORDER BY name ASC');
        res.json(result.rows);
    } catch (err) { res.status(500).json({ message: err.message }); }
};

export const createMedicine = async (req, res) => {
    const { name, description, price, stock_quantity } = req.body;
    try {
        await executeQuery(
            `INSERT INTO medicines (name, description, price, stock_quantity) VALUES (:name, :description, :price, :stock_quantity)`,
            { name, description, price, stock_quantity }
        );
        res.status(201).json({ message: 'Medicine created' });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

export const updateMedicine = async (req, res) => {
    const { name, description, price, stock_quantity } = req.body;
    try {
        await executeQuery(
            `UPDATE medicines SET name=:name, description=:description, price=:price, stock_quantity=:stock_quantity WHERE medicine_id=:id`,
            { name, description, price, stock_quantity, id: req.params.id }
        );
        res.json({ message: 'Medicine updated' });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

export const deleteMedicine = async (req, res) => {
    try {
        await executeQuery(`DELETE FROM medicines WHERE medicine_id=:id`, { id: req.params.id });
        res.json({ message: 'Medicine deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

// === SERVICES ===
export const getAllServices = async (req, res) => {
    try {
        const result = await executeQuery('SELECT * FROM services ORDER BY name ASC');
        res.json(result.rows);
    } catch (err) { res.status(500).json({ message: err.message }); }
};

export const createService = async (req, res) => {
    const { name, description, price } = req.body;
    try {
        await executeQuery(
            `INSERT INTO services (name, description, price) VALUES (:name, :description, :price)`,
            { name, description, price }
        );
        res.status(201).json({ message: 'Service created' });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

export const updateService = async (req, res) => {
    const { name, description, price } = req.body;
    try {
        await executeQuery(
            `UPDATE services SET name=:name, description=:description, price=:price WHERE service_id=:id`,
            { name, description, price, id: req.params.id }
        );
        res.json({ message: 'Service updated' });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

export const deleteService = async (req, res) => {
    try {
        await executeQuery(`DELETE FROM services WHERE service_id=:id`, { id: req.params.id });
        res.json({ message: 'Service deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

// === DOCTOR FEES ===
export const getAllDoctorFees = async (req, res) => {
    try {
        const result = await executeQuery('SELECT * FROM doctor_fees ORDER BY name ASC');
        res.json(result.rows);
    } catch (err) { res.status(500).json({ message: err.message }); }
};

export const createDoctorFee = async (req, res) => {
    const { name, description, price } = req.body;
    try {
        await executeQuery(
            `INSERT INTO doctor_fees (name, description, price) VALUES (:name, :description, :price)`,
            { name, description, price }
        );
        res.status(201).json({ message: 'Doctor Fee created' });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

export const updateDoctorFee = async (req, res) => {
    const { name, description, price } = req.body;
    try {
        await executeQuery(
            `UPDATE doctor_fees SET name=:name, description=:description, price=:price WHERE fee_id=:id`,
            { name, description, price, id: req.params.id }
        );
        res.json({ message: 'Doctor Fee updated' });
    } catch (err) { res.status(500).json({ message: err.message }); }
};

export const deleteDoctorFee = async (req, res) => {
    try {
        await executeQuery(`DELETE FROM doctor_fees WHERE fee_id=:id`, { id: req.params.id });
        res.json({ message: 'Doctor Fee deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
};
