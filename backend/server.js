const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Database connected successfully');
  }
});

// Initialize database tables
const initDatabase = async () => {
  try {
    // Create patients table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS patients (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        date_of_birth DATE,
        medical_history TEXT[],
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create consultations table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS consultations (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id),
        symptoms TEXT[],
        diagnosis TEXT,
        recommendations TEXT[],
        severity VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create messages table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        consultation_id INTEGER REFERENCES consultations(id),
        sender VARCHAR(10) NOT NULL,
        text TEXT NOT NULL,
        emotion VARCHAR(20),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Database tables initialized');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

initDatabase();

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Create new patient
app.post('/api/patients', async (req, res) => {
  try {
    const { name, email, dateOfBirth, medicalHistory } = req.body;
    
    const result = await pool.query(
      'INSERT INTO patients (name, email, date_of_birth, medical_history) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email, dateOfBirth, medicalHistory]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating patient:', error);
    res.status(500).json({ error: 'Failed to create patient' });
  }
});

// Start new consultation
app.post('/api/consultations', async (req, res) => {
  try {
    const { patientId, initialSymptoms } = req.body;
    
    const result = await pool.query(
      'INSERT INTO consultations (patient_id, symptoms) VALUES ($1, $2) RETURNING *',
      [patientId, initialSymptoms]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating consultation:', error);
    res.status(500).json({ error: 'Failed to create consultation' });
  }
});

// Save message
app.post('/api/messages', async (req, res) => {
  try {
    const { consultationId, sender, text, emotion } = req.body;
    
    const result = await pool.query(
      'INSERT INTO messages (consultation_id, sender, text, emotion) VALUES ($1, $2, $3, $4) RETURNING *',
      [consultationId, sender, text, emotion]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error saving message:', error);
    res.status(500).json({ error: 'Failed to save message' });
  }
});

// Get consultation history
app.get('/api/consultations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const consultationResult = await pool.query(
      'SELECT * FROM consultations WHERE id = $1',
      [id]
    );
    
    const messagesResult = await pool.query(
      'SELECT * FROM messages WHERE consultation_id = $1 ORDER BY timestamp',
      [id]
    );
    
    if (consultationResult.rows.length === 0) {
      return res.status(404).json({ error: 'Consultation not found' });
    }
    
    res.json({
      consultation: consultationResult.rows[0],
      messages: messagesResult.rows
    });
  } catch (error) {
    console.error('Error fetching consultation:', error);
    res.status(500).json({ error: 'Failed to fetch consultation' });
  }
});

// Update consultation with diagnosis and recommendations
app.put('/api/consultations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { diagnosis, recommendations, severity } = req.body;
    
    const result = await pool.query(
      'UPDATE consultations SET diagnosis = $1, recommendations = $2, severity = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [diagnosis, recommendations, severity, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Consultation not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating consultation:', error);
    res.status(500).json({ error: 'Failed to update consultation' });
  }
});

// Text-to-Speech endpoint (placeholder for ElevenLabs integration)
app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'male' } = req.body;
    
    // This is a placeholder - in production, integrate with ElevenLabs or Amazon Polly
    // For now, return a mock response
    res.json({
      audioUrl: null, // Would be the generated audio URL
      message: 'TTS feature coming soon. Currently using text responses only.'
    });
  } catch (error) {
    console.error('TTS error:', error);
    res.status(500).json({ error: 'TTS service unavailable' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

module.exports = app;
