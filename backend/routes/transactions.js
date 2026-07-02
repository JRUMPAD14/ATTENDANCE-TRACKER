const express = require('express');
const mysql = require('mysql2/promise');
const router = express.Router();

// Middleware to verify token (simplified)
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: 'No authorization header' });
  }
  // In production, you'd verify the JWT here
  // For now, we'll just let it through
  next();
};

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'attendance_db',
});

// Log transaction
router.post('/', verifyToken, async (req, res) => {
  try {
    const { userId, action, description, details } = req.body;

    if (!userId || !action) {
      return res.status(400).json({
        message: 'userId and action are required',
      });
    }

    const connection = await pool.getConnection();

    try {
      const detailsJSON = JSON.stringify(details || {});
      
      await connection.execute(
        'INSERT INTO transactions (user_id, action, description, details, created_at) VALUES (?, ?, ?, ?, NOW())',
        [userId, action, description, detailsJSON]
      );

      res.status(201).json({
        success: true,
        message: 'Transaction logged successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Transaction logging error:', error);
    res.status(500).json({
      message: 'Failed to log transaction',
      error: error.message,
    });
  }
});

// Get user transactions
router.get('/user/:userId', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;

    const connection = await pool.getConnection();

    try {
      const [transactions] = await connection.execute(
        'SELECT id, user_id, action, description, details, created_at FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 100',
        [userId]
      );

      res.json({
        success: true,
        transactions: transactions.map(t => ({
          ...t,
          details: JSON.parse(t.details || '{}')
        })),
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({
      message: 'Failed to fetch transactions',
      error: error.message,
    });
  }
});

module.exports = router;
