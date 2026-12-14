
const express = require('express');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Available doctors
const doctors = [
    "Dr. Smith (Cardiology)",
    "Dr. Kumar (Neurology)",
    "Dr. Priya (Dermatology)"
];

// Store appointments
let appointments = [];
let appointmentCounter = 1001;

// Home route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get available doctors
app.get('/doctors', (req, res) => {
    res.status(200).json({
        doctors: doctors
    });
});

// Book appointment
app.post('/appointments', (req, res) => {

    const { patientName, phone, doctor, date, time } = req.body;

    // Validate required fields
    if (!patientName || !phone || !doctor || !date || !time) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    // Validate phone number
    if (!/^\d{10}$/.test(phone)) {
        return res.status(400).json({
            message: "Phone number must contain exactly 10 digits"
        });
    }

    // Validate doctor
    if (!doctors.includes(doctor)) {
        return res.status(400).json({
            message: "Invalid doctor selected"
        });
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        isNaN(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date) {
        return res.status(400).json({
            message: "Invalid appointment date"
        });
    }

    // Validate time
    const validTimes = [
        "09:00 AM",
        "10:00 AM",
        "11:00 AM",
        "12:00 PM",
        "02:00 PM",
        "03:00 PM",
        "04:00 PM"
    ];

    if (!validTimes.includes(time)) {
        return res.status(400).json({
            message: "Invalid appointment time"
        });
    }

    // Check duplicate appointment slot
    const existingAppointment = appointments.find(a =>
        a.doctor === doctor &&
        a.date === date &&
        a.time === time
    );

    if (existingAppointment) {
        return res.status(409).json({
            message: "Appointment slot already booked. Please select another time."
        });
    }

    // Create appointment
    const appointment = {
        appointmentId: `APT${appointmentCounter++}`,
        patientName,
        phone,
        doctor,
        date,
        time,
        status: "Confirmed"
    };

    // Save appointment
    appointments.push(appointment);

    // Send response
    res.status(201).json({
        message: "Appointment booked successfully",
        appointment: appointment
    });

});

// Get all appointments
app.get('/appointments', (req, res) => {

    res.status(200).json({
        appointments: appointments
    });

});

// Start server
app.listen(PORT, () => {
    console.log(`Appointment server running on port ${PORT}`);
});
