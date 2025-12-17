import express from 'express';
import {
    getAllPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient
} from '../controllers/patientController.js';

const router = express.Router();

// GET all patients
router.get('/', getAllPatients);

// GET single patient
router.get('/:id', getPatientById);

// POST create patient
router.post('/', createPatient);

// PUT update patient
router.put('/:id', updatePatient);

// DELETE patient
router.delete('/:id', deletePatient);

export default router;
