import asyncHandler from 'express-async-handler';
import Transaction from '../models/Transaction.js';
import NGO from '../models/NGO.js';
import { logDonationOnChain } from '../utils/blockchain.js';

// @desc    Log a new transaction
// @route   POST /api/transactions/log
// @access  Public
export const logTransaction = asyncHandler(async (req, res) => {
    const {
        donorId,
        donorName,
        donorEmail,
        ngoId,
        ngoName,
        amount,
        description,
        paymentMethod,
    } = req.body;

    if (!donorId || !donorName || !donorEmail || !ngoId || !ngoName || amount === undefined || !paymentMethod) {
        res.status(400);
        throw new Error('Missing required transaction information');
    }

    // Fetch NGO to get wallet address if available
    const ngo = await NGO.findById(ngoId).catch(() => null);
    const ngoWallet = ngo ? ngo.walletAddress : null;

    // Log on real blockchain
    const txHash = await logDonationOnChain(
        ngoWallet,
        amount,
        paymentMethod,
        description || `Donation to ${ngoName}`
    );

    const transaction = await Transaction.create({
        donorId,
        donorEmail,
        donorName,
        ngoId,
        ngoName,
        amount,
        description,
        txHash,
        paymentMethod,
        status: 'Success'
    });

    res.status(201).json(transaction);
});

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Public
export const getAllTransactions = asyncHandler(async (req, res) => {
    const transactions = await Transaction.find({}).sort({ createdAt: -1 });
    res.json(transactions);
});

// @desc    Get donor transactions by donor ID or email
// @route   GET /api/transactions/user/:donorId
// @route   GET /api/transactions/user/email/:email
// @access  Public
export const getDonorTransactions = asyncHandler(async (req, res) => {
    const identifier = req.params.email || req.params.donorId;

    if (!identifier) {
        res.status(400);
        throw new Error('Missing donor identifier');
    }

    const filter = identifier.includes('@') ? { donorEmail: identifier } : { donorId: identifier };
    const transactions = await Transaction.find(filter).sort({ createdAt: -1 });

    res.json(transactions);
});
