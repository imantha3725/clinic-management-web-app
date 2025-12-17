import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import process from 'process';

// Login User
export const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Check if user exists in the database
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Compare provided password with stored hash
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Create JWT payload
        const payload = {
            user: {
                id: user.id,
                role: user.role,
                name: user.name
            }
        };

        // Sign and return the token
        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret123',
            { expiresIn: '1d' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Register New User
export const register = async (req, res) => {
    try {
        const { username, password, name, email, role } = req.body;

        // Check if username is already taken
        let user = await User.findOne({ username });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create new user instance
        user = new User({
            username,
            password,
            name,
            email,
            role: role || 'staff'
        });

        // Save user to database
        await user.save();

        res.json({ message: 'User created successfully' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Initial Setup (Create First Admin)
export const setup = async (req, res) => {
    try {
        // Check if any users exist
        const count = await User.countDocuments();
        if (count > 0) {
            return res.status(403).json({ message: 'Setup already completed' });
        }

        const { username, password, name, email } = req.body;
        
        // Create admin user
        const user = new User({
            username,
            password,
            name,
            email,
            role: 'admin'
        });

        await user.save();

        // Create token for immediate login
        const payload = {
            user: {
                id: user.id,
                role: user.role,
                name: user.name
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret123',
            { expiresIn: '1d' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
