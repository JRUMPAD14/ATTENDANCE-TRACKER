# Attendance System Backend Setup Guide

This guide covers setting up the backend API server and XAMPP MySQL database for the Attendance Monitoring System.

## System Requirements

- **Node.js**: v16 or higher
- **XAMPP**: Latest version (MySQL 5.7+)
- **npm**: v8 or higher

## Part 1: XAMPP & MySQL Setup

### 1. Download and Install XAMPP

1. Download XAMPP from https://www.apachefriends.org/
2. Choose the version for your operating system
3. Run the installer and select:
   - Apache ✓
   - MySQL ✓
   - PHP (optional)
   - ProFTPD (optional)

### 2. Start MySQL in XAMPP

**Windows:**
1. Open XAMPP Control Panel
2. Click "Start" next to MySQL
3. You should see "MySQL running on port 3306"

**macOS/Linux:**
```bash
# Start XAMPP
sudo /Applications/XAMPP/xamppfiles/bin/./xampp start

# Or use the XAMPP manager
# Go to /Applications/XAMPP and click manage_osx
```

### 3. Create the Database

**Option A: Using phpMyAdmin (Recommended)**

1. Open your browser and go to `http://localhost/phpmyadmin`
2. Log in with:
   - Username: `root`
   - Password: (leave empty)
3. Click "New" on the left sidebar
4. Enter database name: `attendance_db`
5. Click "Create"
6. Click on the new `attendance_db` database
7. Go to "SQL" tab
8. Copy and paste the contents of `backend/database.sql`
9. Click "Go" to execute

**Option B: Using Command Line**

```bash
# Connect to MySQL
mysql -u root

# Create database
CREATE DATABASE attendance_db;
USE attendance_db;

# Paste contents of backend/database.sql here
# Or use:
mysql -u root attendance_db < backend/database.sql
```

### 4. Verify Database Setup

In phpMyAdmin or MySQL CLI, verify tables were created:

```sql
USE attendance_db;
SHOW TABLES;
```

You should see:
- `users`
- `students`
- `attendance`

## Part 2: Backend Server Setup

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

This installs:
- `express` - Web server framework
- `cors` - Cross-origin requests
- `mysql2` - MySQL database driver
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT token generation
- `dotenv` - Environment variables

### 3. Configure Environment

Copy the example environment file and update with your settings:

```bash
# Copy example to .env
cp .env.example .env
```

Edit `.env`:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=attendance_db

# Server Configuration
PORT=3001

# JWT Secret (change in production!)
JWT_SECRET=your-super-secret-key-change-this-in-production

# Node Environment
NODE_ENV=development
```

**Note:** Leave `DB_PASSWORD` empty if you didn't set a password for MySQL root user (default for XAMPP).

### 4. Start the Backend Server

**Development Mode (with auto-reload):**

```bash
npm run dev
```

**Production Mode:**

```bash
npm start
```

You should see:

```
✓ Connected to MySQL database
🚀 Server running at http://localhost:3001
📊 API Base: http://localhost:3001/api
```

### 5. Test the API

**Test Health Check:**

```bash
curl http://localhost:3001/api/health
```

Response:
```json
{"status":"OK","timestamp":"2024-01-15T10:30:00.000Z"}
```

**Test Signup:**

```bash
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "test123",
    "fullName": "Test User"
  }'
```

**Test Login:**

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

## Part 3: Connect Frontend to Backend

The frontend app is already configured to communicate with the backend. Once the server is running, the app will:

1. Show login screen on startup
2. Use demo credentials: `admin` / `admin123`
3. Sync student data with the backend
4. Save attendance records to MySQL

### Demo Account

- **Username:** `admin`
- **Password:** `admin123`
- **Email:** `admin@example.com`

Sample students are already in the database under this account.

## API Endpoints Reference

### Authentication

- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - User login
- `POST /api/auth/verify` - Verify token validity
- `POST /api/auth/logout` - User logout

### Students

- `GET /api/students` - Get all students
- `POST /api/students` - Add new student
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student

### Attendance

- `GET /api/attendance` - Get attendance for date
- `POST /api/attendance` - Record attendance
- `GET /api/attendance/stats` - Get statistics
- `GET /api/attendance/student/:studentId` - Get student history
- `DELETE /api/attendance/:id` - Delete record

All endpoints require `Authorization: Bearer <token>` header (except signup/login).

## Troubleshooting

### "Cannot connect to MySQL"

1. Check MySQL is running in XAMPP Control Panel
2. Verify `DB_HOST`, `DB_USER`, `DB_PASSWORD` in `.env`
3. Check port 3306 is not blocked by firewall

### "Port 3001 already in use"

```bash
# Find process using port 3001 and kill it
# Windows:
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :3001
kill -9 <PID>
```

### "CORS errors in frontend"

1. Check backend is running and responding to requests
2. Verify `API_BASE_URL` in `lib/api.ts` matches backend URL
3. Restart both frontend and backend

### "Cannot read properties of undefined (reading 'password')"

1. Check user exists in database
2. Verify database was created and tables populated
3. Check `database.sql` was executed successfully

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production`
2. Change `JWT_SECRET` to a strong random string
3. Set `DB_PASSWORD` if MySQL has a password
4. Use environment variables from hosting platform
5. Consider using PM2 for process management:

```bash
npm install -g pm2
pm2 start server.js --name "attendance-api"
pm2 startup
pm2 save
```

## Additional Resources

- Express.js Docs: https://expressjs.com/
- MySQL 8.0 Docs: https://dev.mysql.com/doc/
- JWT Guide: https://jwt.io/
- XAMPP Documentation: https://www.apachefriends.org/faq.html
