require('dotenv').config({ path: '.env' });
console.log('DOCTOR_STORE from .env:', process.env.DOCTOR_STORE);
console.log('CLINIC_STORE from .env:', process.env.CLINIC_STORE);
// MODIFIED LINE: Logging the full URI or 'URI Missing'
console.log('Attempting to connect to MongoDB:', process.env.MONGO_URI || 'URI Missing');

const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

// Models (Assuming these Mongoose models are correctly defined in their respective files)
const Doctor = require('./models/Doctor');
const Clinic = require('./models/Clinic');
const Patient = require('./models/Patient'); 

const app = express();
app.use(cors());
app.use(express.json());

// ---------------- HARDCODED DOCTOR DATA FOR FRONTEND SYNC ----------------
// NOTE: This list MUST match the doctorIds array in your React Native Appointment.js file.
const HARDCODED_DOCTOR_IDS = [
    "D001", "D002", "D003", "D004", "D005", "D006", "D007", "D008", "D009", "D010", 
    "D011", "D012", "D013", "D014", "D015", "D016", "D017", "D018", "D019", "D020"
];


// ---------------- File utilities ----------------
const doctorsFilePath = path.join(__dirname, 'doctor.json');
const clinicsFilePath = path.join(__dirname, 'clinics.json');

const readDoctors = () => {
    try {
        if (!fs.existsSync(doctorsFilePath)) return [];
        const raw = fs.readFileSync(doctorsFilePath, 'utf8');
        return JSON.parse(raw || '[]');
    } catch (e) {
        console.error('Failed to read doctors file:', e);
        return [];
    }
};

const writeDoctors = (doctors) => {
    try {
        fs.writeFileSync(doctorsFilePath, JSON.stringify(doctors, null, 2));
    } catch (e) {
        console.error('Failed to write doctors file:', e);
    }
};

const readClinics = () => {
    try {
        if (!fs.existsSync(clinicsFilePath)) return [];
        const raw = fs.readFileSync(clinicsFilePath, 'utf8');
        return JSON.parse(raw || '[]');
    } catch (e) {
        console.error('Failed to read clinics file:', e);
        return [];
    }
};

const writeClinics = (clinics) => {
    try {
        fs.writeFileSync(clinicsFilePath, JSON.stringify(clinics, null, 2));
    } catch (e) {
        console.error('Failed to write clinics file:', e);
    }
};

// ---------------- Store Type ----------------
const isFileStore = () => (process.env.DOCTOR_STORE || '').toLowerCase() === 'file';
const isClinicFileStore = () => (process.env.CLINIC_STORE || '').toLowerCase() === 'file';

// ---------------- ROUTES ----------------

// 👤 Patient Register
app.post('/api/register_patient', async (req, res) => {
    try {
        const { name, phone_number } = req.body;
        
        // Basic validation
        if (!name || !phone_number) {
            return res.status(400).json({ message: 'Missing name or phone number' });
        }
        if (phone_number.length !== 10) {
            return res.status(400).json({ message: 'Phone number must be 10 digits' });
        }

        // Check if patient already exists
        const exists = await Patient.findOne({ phone_number });
        if (exists) {
            // Patient is already registered, this is a "login"
            return res.status(200).json({ message: 'Patient already registered. Proceeding to login.', patient: exists });
        }

        // Create new patient record
        const newPatient = await Patient.create({ name, phone_number });
        
        // Respond with success
        return res.status(201).json({ 
            message: 'Patient registration successful', 
            patient: newPatient,
            id: newPatient._id // Including ID for confirmation
        });

    } catch (err) {
        // Handle MongoDB/validation errors
        console.error('Error in patient registration:', err);
        if (err.code === 11000) { // MongoDB duplicate key error (if not caught by findOne)
            return res.status(400).json({ message: 'Phone number already registered.' });
        }
        res.status(500).json({ message: 'Server error during registration' });
    }
});

// ✅ MODIFIED ROUTE: Get all current queue counts for doctors
app.get('/api/doctors/queue_counts', async (_req, res) => {
    try {
        if (isFileStore()) {
            // For file store, return 20 zeros to match frontend expectation
            const counts = new Array(HARDCODED_DOCTOR_IDS.length).fill(0);
            return res.json({ counts, message: 'File store counts are dummy values.' });
        }
        
        // 1. Find all doctors and select only their doctor_id and current_queue_size
        const dbDoctors = await Doctor.find({}, 'doctor_id current_queue_size');

        // 2. Create a map for quick lookup: { "D001": 5, "D002": 0, ... }
        const queueMap = dbDoctors.reduce((acc, doc) => {
            // doc.doctor_id is the key, value is current_queue_size (defaulting to 0)
            acc[doc.doctor_id] = doc.current_queue_size || 0;
            return acc;
        }, {});

        // 3. Iterate over the hardcoded list to ensure order and length
        // The resulting array must match the order of HARDCODED_DOCTOR_IDS
        const counts = HARDCODED_DOCTOR_IDS.map(id => queueMap[id] || 0);

        return res.json({ message: 'Queue counts retrieved successfully', counts });

    } catch (err) {
        console.error('Error in fetching queue counts:', err);
        res.status(500).json({ message: 'Server error retrieving queue counts' });
    }
});

// ✅ NEW ROUTE: Create Appointment and Increment Queue
app.post('/api/appointments/create', async (req, res) => {
    try {
        const { doctor_id, patient_name, patient_age, time_slot, time_slot_label } = req.body;

        if (!doctor_id || !patient_name || !patient_age) {
            return res.status(400).json({ message: 'Missing required appointment fields.' });
        }

        console.log(`Attempting to book appointment for Doctor ID: ${doctor_id}`); // Debug log

        // 1. Find the Doctor and atomically increment their queue size
        const updatedDoctor = await Doctor.findOneAndUpdate(
            { doctor_id: doctor_id },
            { $inc: { current_queue_size: 1 } }, // Increment the counter by 1
            { new: true } // Return the updated document
        );

        if (!updatedDoctor) {
            console.error(`Doctor NOT FOUND for ID: ${doctor_id}`); // Debug log
            return res.status(404).json({ message: 'Doctor not found.' });
        }
        
        console.log(`Successfully updated Doctor ${updatedDoctor.doctor_id}. New Queue: ${updatedDoctor.current_queue_size}`); // Debug log

        // 2. The new queue size is the ticket number for the patient
        const newTotalCount = updatedDoctor.current_queue_size;
        const ticketNumber = newTotalCount; 

        // 3. Respond with the ticket number and the new total count
        return res.status(201).json({
            message: 'Appointment created successfully',
            ticketNumber: ticketNumber,
            newTotalCount: newTotalCount,
            doctor_id: doctor_id
        });

    } catch (err) {
        console.error('Error in appointment creation:', err);
        res.status(500).json({ message: 'Server error during appointment creation.' });
    }
});


// 🧑‍⚕️ Doctor Login
app.post('/api/doctor/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password)
            return res.status(400).json({ message: 'Missing username or password' });

        if (isFileStore()) {
            const doctors = readDoctors();
            const found = doctors.find(d => d.username === username && d.password === password);
            if (!found) return res.status(401).json({ message: 'Invalid credentials' });
            return res.json({ message: 'Doctor login successful', doctor: found });
        } else {
            const found = await Doctor.findOne({ username, password });
            if (!found) return res.status(401).json({ message: 'Invalid credentials' });
            return res.json({ message: 'Doctor login successful', doctor: found }); 
        }
    } catch (err) {
        console.error('Error in doctor login:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// 🏥 Clinic Login
app.post('/api/clinic/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password)
            return res.status(400).json({ message: 'Missing username or password' });

        if (isClinicFileStore()) {
            const clinics = readClinics();
            const found = clinics.find(c => c.clinic_username === username && c.clinic_password === password);
            if (!found) return res.status(401).json({ message: 'Invalid credentials' });
            return res.json({ message: 'Clinic login successful', clinic: found });
        } else {
            const found = await Clinic.findOne({ clinic_username: username, clinic_password: password });
            if (!found) return res.status(401).json({ message: 'Invalid credentials' });
            return res.json({ message: 'Clinic login successful', clinic: found });
        }
    } catch (err) {
        console.error('Error in clinic login:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// 📋 Get All Doctors
app.get('/api/doctors', async (req, res) => {
    try {
        if (isFileStore()) {
            const doctors = readDoctors();
            return res.json({ message: 'Doctors retrieved successfully', doctors });
        } else {
            const doctors = await Doctor.find();
            return res.json({ message: 'Doctors retrieved successfully', doctors });
        }
    } catch (err) {
        console.error('Error in get doctors:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// 🆕 Doctor Register
app.post('/api/doctor/register', async (req, res) => {
    try {
        const { doctor_id, username, password, name, specialization, contact_number, experience_years } = req.body;
        if (!doctor_id || !username || !password)
            return res.status(400).json({ message: 'Missing required fields' });

        if (isFileStore()) {
            const doctors = readDoctors();
            const exists = doctors.find(d => d.username === username);
            if (exists) return res.status(400).json({ message: 'Username already exists' });
            const newDoctor = { doctor_id, username, password, name, specialization, contact_number, experience_years };
            doctors.push(newDoctor);
            writeDoctors(doctors);
            return res.status(201).json({ message: 'Doctor registered', doctor: newDoctor });
        } else {
            const exists = await Doctor.findOne({ username });
            if (exists) return res.status(400).json({ message: 'Username already exists' });
            // Add current_queue_size to the initial document for MongoDB
            const newDoctor = await Doctor.create({ doctor_id, username, password, name, specialization, contact_number, experience_years, current_queue_size: 0 });
            return res.status(201).json({ message: 'Doctor registered', doctor: newDoctor });
        }
    } catch (err) {
        console.error('Error in doctor register:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// 🩺 Ping route
app.get('/api/doctor/ping', async (_req, res) => {
    try {
        if (isFileStore()) {
            const doctors = readDoctors();
            res.json({ ok: true, count: doctors.length, source: 'file' });
        } else {
            const count = await Doctor.countDocuments();
            res.json({ ok: true, count, source: 'mongo' });
        }
    } catch (err) {
        console.error('Error in ping route:', err);
        res.status(500).json({ ok: false, message: 'Server error during ping', source: 'unknown' });
    }
});

// ---------------- CONNECT TO DB & START SERVER ----------------
const PORT = process.env.PORT || 5000;

if (process.env.MONGO_URI) {
    mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
        .then(() => {
            console.log('✅ Connected to MongoDB');
            app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
        })
        .catch(err => {
            console.error('❌ MongoDB connection error:', err.message);
            process.exit(1); // Stop app if DB connection fails
        });
} else {
    console.error('❌ FATAL: MONGO_URI is not defined in .env file.');
    console.log(`⚠️ Server starting without MongoDB connection...`);
    // This line is hit when MONGO_URI is missing
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT} (File Store Only) `));
}