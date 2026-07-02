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

// Get all students for the user
router.get('/', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    try {
      const [students] = await connection.execute(
        'SELECT * FROM students WHERE user_id = ? ORDER BY name ASC',
        [req.userId]
      );
      res.json({ success: true, data: students });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: error.message });
  }
});

// Add a new student
router.post('/', async (req, res) => {
  try {
    const { name, studentId, email } = req.body;

    if (!name || !studentId) {
      return res.status(400).json({ message: 'Name and student ID are required' });
    }

    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO students (user_id, name, student_id, email, created_at) VALUES (?, ?, ?, ?, NOW())',
        [req.userId, name, studentId, email || null]
      );

      res.status(201).json({
        success: true,
        message: 'Student added successfully',
        data: {
          id: result.insertId,
          name,
          studentId,
          email,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error adding student:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Student ID already exists' });
    }
    res.status(500).json({ message: error.message });
  }
});

// Update a student
router.put('/:id', async (req, res) => {
  try {
    const { name, email } = req.body;
    const studentId = req.params.id;

    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const connection = await pool.getConnection();
    try {
      await connection.execute(
        'UPDATE students SET name = ?, email = ? WHERE id = ? AND user_id = ?',
        [name, email || null, studentId, req.userId]
      );

      res.json({
        success: true,
        message: 'Student updated successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete a student
router.delete('/:id', async (req, res) => {
  try {
    const studentId = req.params.id;

    const connection = await pool.getConnection();
    try {
      // Delete attendance records first
      await connection.execute(
        'DELETE FROM attendance WHERE student_id = ? AND user_id = ?',
        [studentId, req.userId]
      );

      // Delete student
      await connection.execute(
        'DELETE FROM students WHERE id = ? AND user_id = ?',
        [studentId, req.userId]
      );

      res.json({
        success: true,
        message: 'Student deleted successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
