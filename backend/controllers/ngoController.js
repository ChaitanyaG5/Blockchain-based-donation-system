import asyncHandler from 'express-async-handler';
import SpendingReport from '../models/SpendingReport.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Upload spending report
// @route   POST /api/ngo/spending-report
// @access  Private
export const uploadSpendingReport = asyncHandler(async (req, res) => {
    const { ngoId, ngoName, title, description, amount, category, date } = req.body;

    if (!ngoId || !title || !category || !amount) {
        res.status(400);
        throw new Error('Please provide all required fields');
    }

    let documentUrl = null;
    if (req.file) {
        documentUrl = `/uploads/${req.file.filename}`;
    }

    const report = await SpendingReport.create({
        ngoId,
        ngoName,
        title,
        description,
        amount: parseFloat(amount),
        category,
        date: date ? new Date(date) : new Date(),
        documentUrl,
        status: 'Pending'
    });

    res.status(201).json(report);
});

// @desc    Get spending reports by NGO ID
// @route   GET /api/ngo/spending-reports/:ngoId
// @access  Private
export const getSpendingReportsByNGO = asyncHandler(async (req, res) => {
    const { ngoId } = req.params;

    if (!ngoId) {
        res.status(400);
        throw new Error('NGO ID is required');
    }

    const reports = await SpendingReport.find({ ngoId }).sort({ date: -1 });
    res.status(200).json(reports);
});

// @desc    Get all spending reports (Admin)
// @route   GET /api/ngo/spending-reports
// @access  Private (Admin only)
export const getAllSpendingReports = asyncHandler(async (req, res) => {
    const { status } = req.query;

    let query = {};
    if (status) {
        query.status = status;
    }

    const reports = await SpendingReport.find(query).sort({ createdAt: -1 });
    res.status(200).json(reports);
});

// @desc    Update spending report status (Admin)
// @route   PUT /api/ngo/spending-reports/:id
// @access  Private (Admin only)
export const updateReportStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    if (!status || !['Pending', 'Verified', 'Rejected'].includes(status)) {
        res.status(400);
        throw new Error('Invalid status');
    }

    const report = await SpendingReport.findByIdAndUpdate(
        id,
        { status, adminNotes: adminNotes || '' },
        { new: true }
    );

    if (!report) {
        res.status(404);
        throw new Error('Report not found');
    }

    res.status(200).json(report);
});

// @desc    Delete spending report
// @route   DELETE /api/ngo/spending-reports/:id
// @access  Private
export const deleteSpendingReport = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const report = await SpendingReport.findByIdAndDelete(id);

    if (!report) {
        res.status(404);
        throw new Error('Report not found');
    }

    // Delete associated file if exists
    if (report.documentUrl) {
        const filePath = path.join(__dirname, '..', report.documentUrl);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    }

    res.status(200).json({ message: 'Report deleted successfully' });
});
