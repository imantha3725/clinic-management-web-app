import express from 'express';
import {
    getAllDoctors,
    getDoctorById,
    createDoctor,
    updateDoctor,
    deleteDoctor
} from '../controllers/doctorController.js';

const router = express.Router();

// GET all doctors
router.get('/', getAllDoctors);

// GET single doctor
router.get('/:id', getDoctorById);

// POST create doctor
router.post('/', createDoctor);

// PUT update doctor
router.put('/:id', updateDoctor);

// DELETE doctor
router.delete('/:id', deleteDoctor);

export default router;
