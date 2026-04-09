import mongoose from 'mongoose';

const transactionSchema = mongoose.Schema({
    donorId: { type: String, required: true },
    donorEmail: { type: String, required: true },
    donorName: { type: String, required: true },
    ngoId: { type: String, required: true }, // Changed from ObjectId ref to String for mock data compatibility
    ngoName: { type: String, required: true },
    amount: { type: Number, required: true }, // Amount in INR or 0 for goods
    description: { type: String }, // For goods description
    txHash: { type: String, required: true, unique: true }, // Fake blockchain hash
    status: { type: String, default: 'Success' },
    paymentMethod: { type: String, default: 'UPI' }
}, {
    timestamps: true
});

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
