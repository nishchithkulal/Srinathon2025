const mongoose = require('mongoose');

const ClinicSchema = new mongoose.Schema({
    // Used for clinic login, must be unique
    clinic_username: {
        type: String,
        required: true,
        unique: true
    },
    // Used for clinic login
    clinic_password: {
        // NOTE: In a production application, this should be HASHED.
        type: String,
        required: true
    },
    name: {
        type: String,
        required: false
    },
    address: {
        type: String,
        required: false
    },
    contact_number: {
        type: String,
        required: false
    }
}, { 
    timestamps: true // Adds createdAt and updatedAt fields automatically
});

// Export the model so it can be used in server.js
module.exports = mongoose.model('Clinic', ClinicSchema);