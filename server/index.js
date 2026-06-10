const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
const dbPath = path.resolve(__dirname, 'emails.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    db.run(`CREATE TABLE IF NOT EXISTS emails (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain_name TEXT NOT NULL,
      package_name TEXT NOT NULL,
      generated_key TEXT NOT NULL,
      price TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
  }
});

// POST endpoint to receive new emails
app.post('/api/emails', (req, res) => {
  const { name, sender_email, subject, message } = req.body;
  
  if (!name || !sender_email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  const sql = `INSERT INTO emails (name, sender_email, subject, message) VALUES (?, ?, ?, ?)`;
  db.run(sql, [name, sender_email, subject, message], function(err) {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ error: 'Failed to save email to database.' });
    }
    res.status(201).json({ 
      id: this.lastID, 
      message: 'Email successfully sent and saved to database!' 
    });
  });
});

// GET endpoint to fetch all emails (for Admin Panel)
app.get('/api/emails', (req, res) => {
  const sql = `SELECT * FROM emails ORDER BY created_at DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ error: 'Failed to fetch emails.' });
    }
    res.json(rows);
  });
});

// POST endpoint to create a new order and generate a key
app.post('/api/orders', (req, res) => {
  const { domain_name, package_name, price } = req.body;
  
  if (!domain_name || !package_name || !price) {
    return res.status(400).json({ error: 'Domain, package name, and price are required.' });
  }

  // Generate a random key (Format: DIHOST-XXXX-XXXX)
  const generateSegment = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  const generated_key = `DIHOST-${generateSegment()}-${generateSegment()}`;

  const sql = `INSERT INTO orders (domain_name, package_name, generated_key, price) VALUES (?, ?, ?, ?)`;
  db.run(sql, [domain_name, package_name, generated_key, price], function(err) {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ error: 'Failed to process order.' });
    }
    res.status(201).json({ 
      id: this.lastID, 
      generated_key,
      message: 'Order successful!' 
    });
  });
});

// GET endpoint to fetch all orders (for Admin Panel)
app.get('/api/orders', (req, res) => {
  const sql = `SELECT * FROM orders ORDER BY created_at DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ error: 'Failed to fetch orders.' });
    }
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Email Database Server running at http://localhost:${PORT}`);
});
