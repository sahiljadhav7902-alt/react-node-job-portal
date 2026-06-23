const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config(); // 👈 FIRST

const app = express();

app.use(express.json());

app.use(cors({
  //origin: 'http://localhost:5173',
  origin: 'https://www.onlinejobportal.me/',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  credentials: true
}));

// 🔹 ROUTES
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const recruiterRoutes = require('./routes/recruiterRoutes');
const candidateRoutes = require('./routes/candidateRoutes');
const publicRoutes = require('./routes/publicRoutes'); // 👈 ADD THIS

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/recruiter', recruiterRoutes);
app.use('/api/candidate', candidateRoutes);
app.use('/api/public', publicRoutes); // 👈 ADD THIS


// 🔹 SERVE UPLOADED DOCUMENTS
app.use('/uploads', express.static('uploads')); // 👈 VERY IMPORTANT

// 🔹 SERVER
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
