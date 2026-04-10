import mongoose from 'mongoose';

const SpendingReportSchema = new mongoose.Schema(
    {
        ngoId: {
            type: String,
            required: true
        },
        ngoName: {
            type: String,
            required: true
        },
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            default: ''
        },
        amount: {
            type: Number,
            required: true
        },
        category: {
            type: String,
            required: true,
            enum: ['Healthcare', 'Education', 'Infrastructure', 'Food & Nutrition', 'Disaster Relief', 'Community Development', 'Other']
        },
        date: {
            type: Date,
            required: true
        },
        documentUrl: {
            type: String,
            default: null
        },
        status: {
            type: String,
            enum: ['Pending', 'Verified', 'Rejected'],
            default: 'Pending'
        },
        adminNotes: {
            type: String,
            default: ''
        }
    },
    { timestamps: true }
);

const SpendingReport = mongoose.model('SpendingReport', SpendingReportSchema);
export default SpendingReport;
