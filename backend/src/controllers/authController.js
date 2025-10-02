import prisma from '../config/db.js'
import { comparePassword, genAccessToken, genRefreshToken, hashPassword, verifyRefreshToken } from '../utils/authUtils.js';

export const register = async (req, res) => {
    const {username, password, role} = req.body;
    if (!username || !password || !role) return res.status(400).json({ error: 'Missing fields' });
    if (!['ADMIN', 'STAFF'].includes(role.toUpperCase())) return res.status(400).json({ error: 'Invalid role' });

    try {
        const existingUser = await prisma.user.findUnique({where: {username}});
        if (existingUser) return res.status(409).json({ error: 'Username taken' });

        const hashedPassword = await hashPassword(password);
        const user = await prisma.user.create({data: {username, password: hashedPassword, role: role.toUpperCase()}})
        res.status(201).json({message: 'Register success', userId: user.id});
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    };
};

export const login = async (req, res) => {
    const {username, password} = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing fields' });

    try {
        const user = await prisma.user.findUnique({where: {username}});
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

        const accessToken = genAccessToken(user);
        const refreshToken = genRefreshToken(user);

        // Save refresh token to DB
        await prisma.user.update({where: {id: user.id}, data: {refreshToken}});

        // Set refresh token as httpOnly cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Hanya secure di production
            sameSite: 'Strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 hari
        });

        res.json({ accessToken });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    };
};

export const test = async (req, res) => {
    try {
        const users = await prisma.user.findMany();
        res.json({users})
        
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const refreshToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({error: 'No refresh token provided !!!'});

    try {
        // Verify refreshToken
        const decoded = verifyRefreshToken(refreshToken);
        const user = await prisma.user.findUnique({where: {id: decoded.id}});

        if (!user || user.refreshToken !== refreshToken) return res.status(403).json({error: 'Invalid refresh token !!!'});

        // Generate new access token
        const accessToken = genAccessToken(user);
        res.json({accessToken});
    } catch (error) {
        res.status(403).json({ error: 'Invalid refresh token' });
    };
};

export const logout = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(204).json({ message: 'No refresh token provided' });

    try {
        // Verify refresh token
        const decoded = verifyRefreshToken(refreshToken);

        // Clear refresh token in database
        await prisma.user.update({
            where: {id: decoded.id}, data: {refreshToken: null}
        });

        // Clear httpOnly cookie
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'Strict',
        });
        res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(403).json({ error: 'Invalid refresh token' });
    }
}