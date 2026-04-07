import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Donor from '../models/Donor.js';
import NGO from '../models/NGO.js';

// ... (previous code)

// @desc    Get all NGOs
// @route   GET /api/auth/ngos
// @access  Public
export const getAllNGOs = asyncHandler(async (req, res) => {
    const ngos = await NGO.find({});
    res.json(ngos);
});

// Generate JWT
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d',
    });
};

// ... (rest of the file remains same, I will use replace_file_content to append this function)
