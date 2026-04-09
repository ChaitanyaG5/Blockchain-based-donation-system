import express from 'express';
import { adminLogin, getDashboardData, getAllUsers } from '../controllers/adminController.js';

const router = express.Router();

// Admin login
router.post('/login', adminLogin);

// Admin dashboard data
router.get('/dashboard', getDashboardData);

// Get all users
router.get('/users', getAllUsers);

export default router;