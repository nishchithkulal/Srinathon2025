// models/Patient.js
const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    phone_number: {
        type: String,
        required: true,
        unique: true, // Phone number should be unique
        maxlength: 10,
        minlength: 10
    },
    // You can add other fields like registration_date, etc.
    registration_date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Patient', PatientSchema);