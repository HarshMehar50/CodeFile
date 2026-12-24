const mongoose = require('mongoose');
const languages = require('../config/languages');

const schema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    language: {
        type: String,
        required: true,
        enum: Object.keys(languages),
    },
    code: {
        type: String,
        default: '',
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users',
        required: true,
    }
}, { timestamps: true }); // adds createdAt and updatedAt

// Makes "my projects, most recent first" fast
schema.index({ owner: 1, updatedAt: -1 });

module.exports = mongoose.model('Projects', schema);
