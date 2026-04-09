import asyncHandler from 'express-async-handler';
import Donor from '../models/Donor.js';
import NGO from '../models/NGO.js';
import Transaction from '../models/Transaction.js';

// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public (but should be protected in production)
export const adminLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Simple admin check - in production, use proper authentication
    if (email === 'admin@donation.com' && password === 'admin123') {
        res.json({
            _id: 'admin',
            name: 'Admin',
            email: 'admin@donation.com',
            role: 'admin'
        });
    } else {
        res.status(401);
        throw new Error('Invalid admin credentials');
    }
});

// @desc    Get admin dashboard data
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
export const getDashboardData = asyncHandler(async (req, res) => {
    // Get total users (donors + NGOs)
    const donorCount = await Donor.countDocuments();
    const ngoCount = await NGO.countDocuments();
    const totalUsers = donorCount + ngoCount;

    // Get all transactions for ledger
    const transactions = await Transaction.find({})
        .sort({ createdAt: -1 })
        .limit(100);

    // Get donation statistics
    const totalDonations = await Transaction.aggregate([
        {
            $group: {
                _id: null,
                totalAmount: { $sum: '$amount' },
                cryptoCount: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'Crypto'] }, 1, 0] } },
                upiCount: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'UPI'] }, 1, 0] } },
                bankCount: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'Bank Transfer'] }, 1, 0] } },
                goodsCount: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'Goods'] }, 1, 0] } }
            }
        }
    ]);

    const stats = totalDonations[0] || {
        totalAmount: 0,
        cryptoCount: 0,
        upiCount: 0,
        bankCount: 0,
        goodsCount: 0
    };

    res.json({
        totalUsers,
        donorCount,
        ngoCount,
        transactions,
        stats
    });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
export const getAllUsers = asyncHandler(async (req, res) => {
    const donors = await Donor.find({}).select('-password');
    const ngos = await NGO.find({}).select('-password');

    res.json({
        donors,
        ngos
    });
});