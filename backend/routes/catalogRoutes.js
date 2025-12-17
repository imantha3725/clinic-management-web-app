import express from 'express';
import {
    getAllMedicines, createMedicine, updateMedicine, deleteMedicine,
    getAllServices, createService, updateService, deleteService,
    getAllDoctorFees, createDoctorFee, updateDoctorFee, deleteDoctorFee
} from '../controllers/catalogController.js';

const router = express.Router();

// === MEDICINES ===
router.get('/medicines', getAllMedicines);
router.post('/medicines', createMedicine);
router.put('/medicines/:id', updateMedicine);
router.delete('/medicines/:id', deleteMedicine);

// === SERVICES ===
router.get('/services', getAllServices);
router.post('/services', createService);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);

// === DOCTOR FEES ===
router.get('/doctor-fees', getAllDoctorFees);
router.post('/doctor-fees', createDoctorFee);
router.put('/doctor-fees/:id', updateDoctorFee);
router.delete('/doctor-fees/:id', deleteDoctorFee);

export default router;
