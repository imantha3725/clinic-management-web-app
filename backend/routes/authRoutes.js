import express from 'express';
import { login, register, setup } from '../controllers/authController.js';

const router = express.Router();

// Login Route
router.post('/login', login);

// Register Route
router.post('/register', register);

// Setup Route
router.post('/setup', setup);

export default router;
