import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Donor from '../models/Donor.js';
import NGO from '../models/NGO.js';

// Generate JWT
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d',
    });
};

// @desc    Register a new donor
// @route   POST /api/auth/donor/register
// @access  Public
export const registerDonor = asyncHandler(async (req, res) => {
    const { name, email, password, phone, address } = req.body;

    console.log('Register donor called with:', { name, email, phone, address: address ? 'provided' : 'not provided' });

    if (!name || !email || !password || !phone) {
        res.status(400);
        throw new Error('Please add all fields');
    }

    const start = new Date(); // Timeout simulation if needed, but not for real DB

    // Check if user exists
    const userExists = await Donor.findOne({ email });
    console.log('User exists check:', userExists ? 'User exists' : 'User does not exist');
    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const donor = await Donor.create({
        name,
        email,
        password: hashedPassword,
        phone,
        address
    });

    console.log('Donor created:', donor ? 'Success' : 'Failed', donor);

    if (donor) {
        res.status(201).json({
            _id: donor.id,
            name: donor.name,
            email: donor.email,
            role: 'donor',
            token: generateToken(donor.id, 'donor'),
        });
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
});

// @desc    Authenticate a donor
// @route   POST /api/auth/donor/login
// @access  Public
export const loginDonor = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Check for user email
    const donor = await Donor.findOne({ email });

    if (donor && (await bcrypt.compare(password, donor.password))) {
        res.json({
            _id: donor.id,
            name: donor.name,
            email: donor.email,
            role: 'donor',
            token: generateToken(donor.id, 'donor'),
        });
    } else {
        res.status(400);
        throw new Error('Invalid credentials');
    }
});

// @desc    Register a new NGO
// @route   POST /api/auth/ngo/register
// @access  Public
export const registerNGO = asyncHandler(async (req, res) => {
    const { name, email, password, phone, address, mission, category, walletAddress } = req.body;

    // req.files is array of files from multer (safely map even if undefined)
    const documents = req.files ? req.files.map(file => file.path) : [];

    if (!name || !email || !password || !phone || !mission || !category) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    // Check if user exists
    const ngoExists = await NGO.findOne({ email });
    if (ngoExists) {
        res.status(400);
        throw new Error('NGO already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const ngo = await NGO.create({
        name,
        email,
        password: hashedPassword,
        phone,
        address,
        mission,
        category,
        walletAddress,
        documents
    });

    if (ngo) {
        res.status(201).json({
            _id: ngo.id,
            name: ngo.name,
            email: ngo.email,
            role: 'ngo',
            token: generateToken(ngo.id, 'ngo'),
        });
    } else {
        res.status(400);
        throw new Error('Invalid data');
    }
});

// @desc    Authenticate an NGO
// @route   POST /api/auth/ngo/login
// @access  Public
export const loginNGO = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Check for user email
    const ngo = await NGO.findOne({ email });

    if (ngo && (await bcrypt.compare(password, ngo.password))) {
        res.json({
            _id: ngo.id,
            name: ngo.name,
            email: ngo.email,
            role: 'ngo',
            token: generateToken(ngo.id, 'ngo'),
        });
    } else {
        res.status(400);
        throw new Error('Invalid credentials');
    }
});

// @desc    Get all NGOs
// @route   GET /api/auth/ngos
// @access  Public
export const getAllNGOs = asyncHandler(async (req, res) => {
    const ngos = await NGO.find({});
    // Map to frontend expectation if needed, or handle in frontend
    res.json(ngos);
});
