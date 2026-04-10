import express from 'express';
import multer from 'multer';
import path from 'path';
import {
    uploadSpendingReport,
    getSpendingReportsByNGO,
    getAllSpendingReports,
    updateReportStatus,
    deleteSpendingReport
} from '../controllers/ngoController.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'report-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedMimes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/jpg',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only PDF, images, and Word documents are allowed.'));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// @route   POST /api/ngo/spending-report
// @desc    Upload a new spending report
// @access  Private
router.post('/spending-report', upload.single('document'), uploadSpendingReport);

// @route   GET /api/ngo/spending-reports/:ngoId
// @desc    Get spending reports by NGO ID
// @access  Private
router.get('/spending-reports/:ngoId', getSpendingReportsByNGO);

// @route   GET /api/ngo/spending-reports
// @desc    Get all spending reports (Admin)
// @access  Private (Admin only)
router.get('/spending-reports', getAllSpendingReports);

// @route   PUT /api/ngo/spending-reports/:id
// @desc    Update spending report status (Admin)
// @access  Private (Admin only)
router.put('/spending-reports/:id', updateReportStatus);

// @route   DELETE /api/ngo/spending-reports/:id
// @desc    Delete spending report
// @access  Private
router.delete('/spending-reports/:id', deleteSpendingReport);

export default router;
