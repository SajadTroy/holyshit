const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    jwt: {
        type: String,
        default: ''
    },
    accountStatus: {
        type: String,
        enum: [
            'OK',
            'BANNED',
            'ERROR',
            'DELETED'
        ],
        required: true,
        default: 'OK'
    }
}, {
    timestamps: true
});

const User = mongoose.model('User', UserSchema);

module.exports = User;