import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import { getConnection } from '../config/oracledb.js';
import oracledb from 'oracledb';

// Helper to determine status color
function getStatusColor(status) {''
    switch (status) {
        case 'PENDING': return 'badge-warning';
        case 'CONFIRMED': return 'badge-info';
        case 'COMPLETED': return 'badge-success';
        case 'CANCELLED': return 'badge-error';
        default: return 'badge-ghost';
    }
}

// Get Dashboard Statistics
export const getStats = async (req, res) => {
    let connection;
    try {
        // 1. Get MongoDB Stats
        const totalPatients = await Patient.countDocuments();
        const totalDoctors = await Doctor.countDocuments();
        
        // New Patients This Month (MongoDB)
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        const newPatientsThisMonth = await Patient.countDocuments({
            createdAt: { $gte: startOfMonth }
        });

        // 2. Get OracleDB Stats
        connection = await getConnection();

        // Appointments Today
        const appointmentsTodayResult = await connection.execute(
            `SELECT COUNT(*) AS count FROM appointments 
             WHERE TRUNC(appointment_date) = TRUNC(SYSDATE)`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        const appointmentsToday = appointmentsTodayResult.rows[0].COUNT;

        // Total Revenue
        const revenueResult = await connection.execute(
            `SELECT SUM(amount) AS total FROM invoices WHERE status = 'PAID'`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        const totalRevenue = revenueResult.rows[0].TOTAL || 0;

        // Revenue This Month
        const revenueMonthResult = await connection.execute(
            `SELECT SUM(amount) AS total FROM invoices 
             WHERE status = 'PAID' 
             AND created_at >= TRUNC(SYSDATE, 'MM')`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        const revenueThisMonth = revenueMonthResult.rows[0].TOTAL || 0;

        // Appointments This Month
        const apptMonthResult = await connection.execute(
            `SELECT COUNT(*) AS count FROM appointments 
             WHERE appointment_date >= TRUNC(SYSDATE, 'MM')`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        const appointmentsThisMonth = apptMonthResult.rows[0].COUNT;

        // Upcoming Appointments
        const upcomingApptResult = await connection.execute(
            `SELECT COUNT(*) AS count FROM appointments 
             WHERE appointment_date > SYSDATE`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        const upcomingAppointments = upcomingApptResult.rows[0].COUNT;

        // Recent Appointments (Limit 5)
        const recentApptsResult = await connection.execute(
            `SELECT * FROM appointments 
             ORDER BY appointment_date DESC 
             FETCH FIRST 5 ROWS ONLY`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        
        // Enrich recent appointments with names
        const recentAppointments = await Promise.all(recentApptsResult.rows.map(async (appt) => {
            const patient = await Patient.findOne({ _id: appt.PATIENT_ID }).select('firstName lastName'); 
            const doctor = await Doctor.findOne({ _id: appt.DOCTOR_ID }).select('firstName lastName'); 
            
            return {
                id: appt.APPOINTMENT_ID,
                patient: patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown',
                doctor: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : 'Unknown',
                dateTime: new Date(appt.APPOINTMENT_DATE).toLocaleString(),
                status: appt.STATUS,
                statusColor: getStatusColor(appt.STATUS)
            };
        }));

        res.json({
            totalPatients,
            totalDoctors,
            appointmentsToday,
            totalRevenue,
            quickStats: {
                newPatientsThisMonth,
                appointmentsThisMonth,
                revenueThisMonth,
                upcomingAppointments
            },
            recentAppointments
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
