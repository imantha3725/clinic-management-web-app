import express from 'express';
import {
    getAllInvoices,
    getMedicines,
    getInvoiceItems,
    createInvoice,
    updateStatus
} from '../controllers/billingController.js';

const router = express.Router();

// GET all invoices
router.get('/', getAllInvoices);

// GET all medicines (for selection in invoice)
router.get('/medicines', getMedicines);

// GET invoice items by invoice ID
router.get('/:id/items', getInvoiceItems);

// POST generate invoice with items
router.post('/', createInvoice);

// PUT update status (Mark as Paid)
router.put('/:id/status', updateStatus);

export default router;
