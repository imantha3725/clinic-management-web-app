import express from 'express';
import { getStats } from '../controllers/dashboardController.js';

const router = express.Router();

// GET Stats
router.get('/stats', getStats);

export default router;
