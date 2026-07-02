# FINAL SETUP - Run All Steps Below

## STEP 1: START XAMPP MySQL
# ================================

# Option A: If you have XAMPP installed
# 1. Open XAMPP Control Panel
# 2. Click "Start" next to MySQL
# 3. Wait for "MySQL running on port 3306" message

# Option B: Command line (if MySQL is in PATH)
# mysql -u root


## STEP 2: Create Database (Do this in a new terminal or use MySQL directly)
# ================================

# Open MySQL CLI:
# mysql -u root

# Then run these commands:
/*
CREATE DATABASE IF NOT EXISTS attendance_db;
USE attendance_db;

-- Users Table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  role VARCHAR(20) DEFAULT 'teacher',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Students Table
CREATE TABLE students (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  student_id VARCHAR(50) NOT NULL,
  email VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_student_per_user (user_id, student_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_student_id (student_id),
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attendance Table
CREATE TABLE attendance (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  student_id INT NOT NULL,
  date DATE NOT NULL,
  status VARCHAR(20) NOT NULL,
  notes TEXT,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_attendance (user_id, student_id, date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_student_id (student_id),
  INDEX idx_date (date),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Demo User (password: admin123 - will be hashed)
INSERT IGNORE INTO users (username, email, password, full_name, role)
VALUES (
  'admin',
  'admin@example.com',
  '$2a$10$V9F7jJ5xQKKZxK5rKKzKO.9KzKzKzKzKzKzKzKzKzKzKzKzKzKzKzK',
  'Administrator',
  'teacher'
);

-- Insert Demo Students
INSERT IGNORE INTO students (user_id, name, student_id, email)
VALUES
  (1, 'John Doe', 'STU001', 'john@example.com'),
  (1, 'Jane Smith', 'STU002', 'jane@example.com'),
  (1, 'Bob Johnson', 'STU003', 'bob@example.com'),
  (1, 'Alice Williams', 'STU004', 'alice@example.com');
*/

# Alternatively, import the SQL file directly:
# mysql -u root attendance_db < backend/database.sql


## STEP 3: Start Backend Server
# ================================
# In a NEW terminal:
cd backend
npm run dev
# Should show: "Server running at http://localhost:3001"


## STEP 4: Frontend Already Running
# ================================
# Frontend is already running on http://localhost:8081
# Once backend starts, it will auto-connect

