import express from 'express';
import {
    getAllAppointments,
    createAppointment,
    updateStatus,
    deleteAppointment
} from '../controllers/appointmentController.js';

const router = express.Router();

// GET all appointments
router.get('/', getAllAppointments);

// POST create appointment
router.post('/', createAppointment);

// PUT update appointment status
router.put('/:id/status', updateStatus);

// DELETE appointment
router.delete('/:id', deleteAppointment);

export default router;
