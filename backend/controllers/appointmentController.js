import { getConnection } from '../config/oracledb.js';
import oracledb from 'oracledb';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';

// Get all appointments
export const getAllAppointments = async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        // Fetch appointments from Oracle
        const result = await connection.execute(
            `SELECT * FROM appointments ORDER BY appointment_date DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
    
        const appointments = result.rows;

        // Extract unique IDs for bulk fetching
        const patientIds = [...new Set(appointments.map(a => a.PATIENT_ID))];
        const doctorIds = [...new Set(appointments.map(a => a.DOCTOR_ID))];

        // Fetch details from MongoDB
        const patients = await Patient.find({ _id: { $in: patientIds } });
        const doctors = await Doctor.find({ _id: { $in: doctorIds } });

        // Create lookup maps
        const patientMap = patients.reduce((acc, p) => {
            acc[p._id.toString()] = `${p.firstName} ${p.lastName}`;
            return acc;
        }, {});

        const doctorMap = doctors.reduce((acc, d) => {
            acc[d._id.toString()] = `Dr. ${d.firstName} ${d.lastName}`;
            return acc;
        }, {});

        // Merge data
        const enrichedAppointments = appointments.map(app => ({
            ...app,
            PATIENT_NAME: patientMap[app.PATIENT_ID] || 'Unknown Patient',
            DOCTOR_NAME: doctorMap[app.DOCTOR_ID] || 'Unknown Doctor'
        }));

        res.json(enrichedAppointments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
};

// Create new appointment
export const createAppointment = async (req, res) => {
    const { patientId, doctorId, appointmentDate, reason } = req.body;
    let connection;
    try {
        connection = await getConnection();

        // Validate Doctor Availability in MongoDB
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }

        const dateObj = new Date(appointmentDate);
        const dayOfWeek = dateObj.toLocaleDateString('en-US', { weekday: 'long' });

        // Check availability
        const isAvailable = doctor.availability.some(slot => slot.day === dayOfWeek);
    
        if (!isAvailable) {
            return res.status(400).json({ 
                message: `Doctor is not available on ${dayOfWeek}s. Available days: ${doctor.availability.map(s => s.day).join(', ')}` 
            });
        }

        // Execute PL/SQL Procedure to create appointment
        const result = await connection.execute(
            `BEGIN
                 sp_create_appointment(:patient_id, :doctor_id, TO_TIMESTAMP(:appointment_date, 'YYYY-MM-DD HH24:MI:SS'), :reason, :appointment_id, :status, :message);
             END;`,
            {
                patient_id: patientId,
                doctor_id: doctorId,
                appointment_date: appointmentDate,
                reason: reason,
                appointment_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
                status: { dir: oracledb.BIND_OUT, type: oracledb.STRING },
                message: { dir: oracledb.BIND_OUT, type: oracledb.STRING }
            }
        );

        if (result.outBinds.status === 'SUCCESS') {
            res.status(201).json({
                message: result.outBinds.message,
                appointmentId: result.outBinds.appointment_id
            });
        } else {
            res.status(400).json({ message: result.outBinds.message });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
};

// Update appointment status
export const updateStatus = async (req, res) => {
    const { status } = req.body;
    let connection;
    try {
        connection = await getConnection();
        // Call stored procedure to update status
        const result = await connection.execute(
            `BEGIN
                 sp_update_appointment_status(:appointment_id, :new_status, :message);
             END;`,
            {
                appointment_id: req.params.id,
                new_status: status,
                message: { dir: oracledb.BIND_OUT, type: oracledb.STRING }
            }
        );
        res.json({ message: result.outBinds.message });
    } catch (err) {
        res.status(500).json({ message: err.message });
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
};

// Delete appointment
export const deleteAppointment = async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
    
        // Delete only if status allows (COMPLETED or CANCELLED)
        const result = await connection.execute(
            `DELETE FROM appointments 
             WHERE appointment_id = :id 
             AND status IN ('COMPLETED', 'CANCELLED')`,
            { id: req.params.id }
        );

        if (result.rowsAffected === 0) {
            return res.status(400).json({ message: 'Appointment not found or cannot be deleted (must be Completed or Cancelled)' });
        }

        await connection.commit();
        res.json({ message: 'Appointment deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
};
