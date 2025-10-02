import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { refreshToken } from '../controllers/authController.js';

// Hash password
export const hashPassword = async (password) => {
    return await bcrypt.hash(password, 10);
};

// Compare password
export const comparePassword = async (password, hashPassword) => {
    return await bcrypt.compare(password, hashPassword);
};

// Generate access token
export const genAccessToken = (user) => {
    return jwt.sign({id: user.id, role: user.role}, process.env.JWT_SECRET, {expiresIn: '15m'});
};

// Generate refresh token
export const genRefreshToken = (user) => {
    return jwt.sign({id: user.id, role: user.role}, process.env.JWT_REFRESH_SECRET, {expiresIn: '7d'});
};

// Verify refresh token
export const verifyRefreshToken = (token) => {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};