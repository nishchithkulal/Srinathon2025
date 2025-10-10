const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
    // Unique ID for the doctor, required during registration
    doctor_id: {
        type: String,
        required: true,
        unique: true
    },
    // Used for login, must be unique
    username: {
        type: String,
        required: true,
        unique: true
    },
    // Used for login
    password: {
        // NOTE: In a production application, this should be HASHED (e.g., using bcrypt)
        // and you would compare the hash, not the plaintext password.
        type: String,
        required: true
    },
    name: {
        type: String,
        required: false
    },
    specialization: {
        type: String,
        required: false
    },
    contact_number: {
        type: String,
        required: false
    },
    experience_years: {
        type: Number,
        required: false
    }
}, { 
    timestamps: true // Adds createdAt and updatedAt fields automatically
});

// Export the model so it can be used in server.js
module.exports = mongoose.model('Doctor', DoctorSchema);