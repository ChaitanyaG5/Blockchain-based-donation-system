import mongoose from 'mongoose';

const donorSchema = mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String },
}, {
    timestamps: true
});

const Donor = mongoose.model('Donor', donorSchema);

export default Donor;
