import express from 'express';
import { logTransaction, getAllTransactions, getDonorTransactions } from '../controllers/transactionController.js';

const router = express.Router();

router.post('/log', logTransaction);
router.get('/', getAllTransactions);
router.get('/user/:donorId', getDonorTransactions);
router.get('/user/email/:email', getDonorTransactions);

export default router;
