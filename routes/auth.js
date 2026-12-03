const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// USER REGISTRATION
router.post('/register', async (req, res) => {
    try {
        console.log('REGISTER ROUTE HIT');

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Please fill all fields'
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email: email.toLowerCase(),
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: 'Registration successful'
        });

    } catch (error) {
        console.error('REGISTRATION ERROR:', error);

        res.status(500).json({
            message: 'Registration failed'
        });
    }
});

// USER LOGIN WITH JWT
router.post('/login', async (req, res) => {
    try {
        console.log('LOGIN ROUTE HIT');

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Please enter email and password'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user) {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing');
        }

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        console.log('LOGIN SUCCESSFUL');

        res.json({
            message: 'Login successful',
            token,
            user: {
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('LOGIN ERROR:', error);

        res.status(500).json({
            message: 'Login failed'
        });
    }
});

module.exports = router;
