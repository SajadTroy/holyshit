require('dotenv').config();
require('./database/config')();
const express = require('express');
const User = require('./database/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { email } = require('discord.js');
const saltRounds = 10;

const app = express();
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "100mb", extended: true }));

app.get('/fetch/user', async (req, res) => {
    try {
        const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");

        if (!token) return res.status(400).json({
            status: false,
            message: 'please provide jwt token'
        });
        
        const user = await User.findOne({ jwt: token });

        if (!user) return res.status(400).json({
            status: false,
            message: 'requested user not found'
        });

        res.status(200).json({
            status: true,
            message: 'users fetch success',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
            }
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            status: false,
            message: 'holy shit error'
        });
    }
});

app.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) return res.status(400).json({
            status: false,
            message: 'Required parameters are missing.',
            missingParams: {
                name: !name,
                email: !email,
                password: !password
            }
        });

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({
            status: false,
            message: 'Invalid email format.'
        });

        let user = await User.findOne({ email });

        if (user) {
            if (user.accountStatus == 'BANNED') {
                return res.status(400).json({
                    status: false,
                    message: 'The user is BANNED'
                });
            } else if (user.accountStatus == 'ERROR') {
                return res.status(400).json({
                    status: false,
                    message: 'The user is ERROR, Please contact support@email.com'
                });
            } else if (user.accountStatus == 'DELETED') {
                return res.status(400).json({
                    status: false,
                    message: 'The user is DELETED, Please contact support@email.com to recover.'
                });
            };

            return res.status(400).json({
                status: false,
                message: 'The user is already exist with the provided email.'
            });
        }

        let newPassword = await bcrypt.hash(password, saltRounds);

        let newUser = new User({
            name,
            email,
            password: newPassword
        });

        await newUser.save();

        return res.status(200).json({
            status: true,
            message: 'user created'
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            status: false,
            message: 'holy shit error'
        });
    }
});

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) return res.status(400).json({
            status: false,
            message: 'Required parameters are missing.',
            missingParams: {
                email: !email,
                password: !password
            }
        });

        let user = await User.findOne({ email });

        if (!user) return res.status(400).json({
            status: false,
            message: 'User with the email id provided not exist please try signup.',
        });

        if (user.accountStatus == 'BANNED') {
            return res.status(400).json({
                status: false,
                message: 'The user is BANNED'
            });
        } else if (user.accountStatus == 'ERROR') {
            return res.status(400).json({
                status: false,
                message: 'The user is ERROR, Please contact support@email.com'
            });
        } else if (user.accountStatus == 'DELETED') {
            return res.status(400).json({
                status: false,
                message: 'The user is DELETED, Please contact support@email.com to recover.'
            });
        };

        let isCorrectPassword = await bcrypt.compare(password, user.password);

        if (!isCorrectPassword) return res.status(400).json({
            status: false,
            message: 'Please enter a valid passwor'
        });

        let token = await jwt.sign({
            user_id: user._id
        }, 'iuxgenuehf');

        user.jwt = token;
        await user.save();

        return res.status(200).json({
            status: true,
            message: 'Login success',
            token
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            status: false,
            message: 'holy shit error'
        });
    }
});

app.listen(3000, () => {
    console.log('Holy shit is running on port 3000.');
});