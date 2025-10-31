const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const config = require('./config');
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/student');
const adminRoutes = require('./routes/admin');
const path = require('path');

const app = express();

// ✅ Enable CORS for frontend
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// ✅ Database connection
const pool = new Pool(config.db);
app.locals.pool = pool;

// ✅ API routes
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);

// ✅ Serve uploaded files (for assignment submissions)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ✅ Health check route
app.get('/', (req, res) => res.json({ ok: true }));

// ✅ Serve built React frontend (after build)
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// ✅ Handle unknown routes for React Router
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

// ✅ Start server
app.listen(config.port, () => {
  console.log(`🚀 Server running on port ${config.port}`);
});
