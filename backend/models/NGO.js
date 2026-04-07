import mongoose from 'mongoose';

const ngoSchema = mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    mission: { type: String, required: true },
    category: { type: String, required: true },
    verified: { type: Boolean, default: false },
    walletAddress: { type: String },
    documents: [{ type: String }] // Array of file paths/URLs
}, {
    timestamps: true
});

const NGO = mongoose.model('NGO', ngoSchema);

export default NGO;
