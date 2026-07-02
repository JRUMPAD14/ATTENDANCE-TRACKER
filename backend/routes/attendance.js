const express = require('express');
const mysql = require('mysql2/promise');
const router = express.Router();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'attendance_db',
});

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  // In production, verify the token here
  req.userId = 1; // Mock user ID for now
  next();
};

router.use(verifyToken);

// Get attendance for a specific date
router.get('/', async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }

    const connection = await pool.getConnection();
    try {
      const [attendance] = await connection.execute(
        `SELECT a.*, s.name as student_name, s.student_id
         FROM attendance a
         JOIN students s ON a.student_id = s.id
         WHERE a.user_id = ? AND a.date = ?
         ORDER BY s.name ASC`,
        [req.userId, date]
      );

      res.json({
        success: true,
        data: attendance,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ message: error.message });
  }
});

// Record attendance
router.post('/', async (req, res) => {
  try {
    const { studentId, date, status, notes } = req.body;

    if (!studentId || !date || !status) {
      return res.status(400).json({ 
        message: 'Student ID, date, and status are required' 
      });
    }

    const connection = await pool.getConnection();
    try {
      // Use INSERT OR REPLACE pattern for MySQL
      const [result] = await connection.execute(
        `INSERT INTO attendance (user_id, student_id, date, status, notes, recorded_at)
         VALUES (?, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
         status = VALUES(status),
         notes = VALUES(notes),
         recorded_at = NOW()`,
        [req.userId, studentId, date, status, notes || null]
      );

      res.status(201).json({
        success: true,
        message: 'Attendance recorded successfully',
        data: {
          id: result.insertId,
          studentId,
          date,
          status,
          notes,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error recording attendance:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get attendance statistics
router.get('/stats', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ 
        message: 'Start date and end date are required' 
      });
    }

    const connection = await pool.getConnection();
    try {
      const [stats] = await connection.execute(
        `SELECT 
          s.id,
          s.name,
          COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present,
          COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent,
          COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late,
          COUNT(a.id) as total
         FROM students s
         LEFT JOIN attendance a ON s.id = a.student_id 
           AND a.user_id = ? 
           AND a.date BETWEEN ? AND ?
         WHERE s.user_id = ?
         GROUP BY s.id, s.name
         ORDER BY s.name ASC`,
        [req.userId, startDate, endDate, req.userId]
      );

      res.json({
        success: true,
        data: stats,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get student's attendance history
router.get('/student/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { startDate, endDate } = req.query;

    const connection = await pool.getConnection();
    try {
      let query = `SELECT * FROM attendance 
                   WHERE user_id = ? AND student_id = ?`;
      const params = [req.userId, studentId];

      if (startDate) {
        query += ` AND date >= ?`;
        params.push(startDate);
      }

      if (endDate) {
        query += ` AND date <= ?`;
        params.push(endDate);
      }

      query += ` ORDER BY date DESC`;

      const [attendance] = await connection.execute(query, params);

      res.json({
        success: true,
        data: attendance,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error fetching student attendance:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete attendance record
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const connection = await pool.getConnection();
    try {
      await connection.execute(
        'DELETE FROM attendance WHERE id = ? AND user_id = ?',
        [id, req.userId]
      );

      res.json({
        success: true,
        message: 'Attendance record deleted successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error deleting attendance:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
