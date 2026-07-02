# Attendance System - Complete Quick Start

This guide gets you running the entire Attendance Monitoring System in minutes.

## What's Included

- ✅ React Native/Expo mobile app with professional UI
- ✅ User authentication (login/signup)
- ✅ Student management (add/edit/delete)
- ✅ Attendance recording with daily date selection
- ✅ Attendance reports with analytics
- ✅ Multi-user support with profile-specific data
- ✅ Node.js backend API with JWT authentication
- ✅ MySQL database via XAMPP
- ✅ Cross-platform (iOS, Android, Web)

## Prerequisites

1. **Node.js** v16+ - https://nodejs.org/
2. **XAMPP** - https://www.apachefriends.org/
3. **Git** (optional)

## Setup (10 minutes)

### Step 1: Start XAMPP MySQL (2 minutes)

**Windows:**
1. Open XAMPP Control Panel
2. Click Start next to MySQL
3. Wait for "MySQL running" message

**macOS/Linux:**
```bash
sudo /Applications/XAMPP/xamppfiles/bin/./xampp start
```

### Step 2: Create Database (2 minutes)

1. Open http://localhost/phpmyadmin
2. Login: username: `root`, password: (empty)
3. Click "New", enter: `attendance_db`, click Create
4. Click on `attendance_db`
5. Go to SQL tab
6. Copy entire contents of `backend/database.sql`
7. Paste into SQL tab and click Go

✓ Database created with tables and demo data!

### Step 3: Start Backend Server (2 minutes)

```bash
cd backend

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Start server
npm run dev
```

You should see:
```
✓ Connected to MySQL database
🚀 Server running at http://localhost:3001
```

### Step 4: Start Frontend App (2 minutes)

**In a NEW terminal** (keep backend running):

```bash
cd ..  # Go back to root StickerSmash folder

# Install app dependencies (if not done)
npm install

# Start the app
npm start
```

Select:
- `w` for web (easiest to test)
- Or `i` for iOS / `a` for Android with emulator

### Step 5: Login & Test (2 minutes)

1. App opens in browser or emulator
2. Click "I have an account"
3. Login with demo credentials:
   - Username: `admin`
   - Password: `admin123`
4. You're in! You should see 4 pre-loaded students

## Using the App

### Main Features

**1. View Dashboard** (Home Tab)
- See total students and attendance stats
- Quick actions for common tasks

**2. Manage Students** (Attendance Tab → Students)
- View all students (4 demo students pre-loaded)
- Add new student
- Edit student info
- Delete student

**3. Record Attendance** (Attendance Tab → Record)
- Select today's date
- Mark each student: Present, Absent, or Late
- Add optional notes
- Submit to save

**4. View Reports** (Attendance Tab → Reports)
- See attendance statistics
- Filter by date range
- View by individual student or class overview
- Export-ready data format

**5. Your Profile** (Settings Tab)
- View your account info
- Logout and switch accounts

## Architecture Overview

```
┌─────────────────────────────────────────┐
│         Frontend (React Native)         │
│  - Expo Router for navigation           │
│  - React Context for state              │
│  - SQLite for offline caching           │
└──────────────┬──────────────────────────┘
               │ HTTP/REST
               │ Bearer Token Authentication
               ▼
┌─────────────────────────────────────────┐
│     Backend (Node.js/Express)           │
│  - JWT token verification               │
│  - User profile isolation               │
│  - Database operations                  │
└──────────────┬──────────────────────────┘
               │ SQL
               ▼
┌─────────────────────────────────────────┐
│   MySQL (XAMPP)                         │
│  - Users table (login accounts)         │
│  - Students table (per-user list)       │
│  - Attendance table (per-user records)  │
└─────────────────────────────────────────┘
```

## File Structure

```
StickerSmash/
├── app/                          # Frontend screens
│   ├── auth/
│   │   ├── login.tsx            # Login screen
│   │   ├── signup.tsx           # Signup screen
│   │   └── _layout.tsx          # Auth navigation
│   ├── attendance/
│   │   ├── index.tsx            # Dashboard
│   │   ├── students.tsx         # Student management
│   │   ├── record.tsx           # Record attendance
│   │   └── reports.tsx          # Analytics
│   ├── (tabs)/
│   │   ├── index.tsx            # Home tab
│   │   ├── explore.tsx          # Explore tab
│   │   └── _layout.tsx          # Tab navigation
│   └── _layout.tsx              # Root navigation with auth gating
│
├── context/
│   ├── AuthContext.tsx          # Auth state & token management
│   └── AttendanceContext.tsx    # Attendance data state
│
├── lib/
│   ├── api.ts                   # Backend API client
│   └── database.ts              # Local SQLite operations
│
├── backend/                      # Backend server
│   ├── server.js                # Express server
│   ├── routes/
│   │   ├── auth.js              # Authentication endpoints
│   │   ├── students.js          # Student CRUD
│   │   └── attendance.js        # Attendance endpoints
│   ├── package.json             # Dependencies
│   ├── database.sql             # MySQL schema
│   ├── .env.example             # Environment template
│   └── BACKEND_SETUP.md         # Backend docs
│
└── package.json                 # App dependencies
```

## Common Tasks

### Create New User Account

1. Click "Don't have an account? Sign up"
2. Fill in all fields (min 6 chars password)
3. Click Sign Up
4. New account is created with empty student list
5. Add students for your class

### Record Daily Attendance

1. Go to Attendance Tab
2. Click "Record Attendance"
3. Select today's date
4. For each student:
   - Click student name
   - Select status (Present/Absent/Late)
   - Optional: add notes
5. Click Save/Submit

### View Attendance Report

1. Go to Attendance Tab
2. Click "Reports"
3. Select date range
4. See statistics:
   - Total students
   - Present count
   - Absent count
   - Late count
   - Attendance percentage

### Switch Accounts

1. Go to any tab
2. Scroll down (or tap settings)
3. Click "Logout"
4. Login with different account
5. Each account has separate student/attendance data

## Troubleshooting

### "Cannot reach the server"

Check:
1. Terminal showing `Server running at http://localhost:3001`? 
2. MySQL running in XAMPP?
3. Run `npm run dev` in `/backend` folder?

### "Invalid username or password"

1. Check database was imported (phpmyadmin should show 4 students)
2. Use exactly: `admin` / `admin123`
3. Try creating new account instead

### "Student list is empty"

- Database schema issue: reimport `backend/database.sql`
- Or create new student: click "Add Student" button

### App won't start

```bash
# Clear cache and restart
npm start -- --clear

# Or manually clear
cd backend && npm install
cd ..
npm install
npm start
```

### Port 3001 in use

```bash
# Find and kill process
# Windows:
netstat -ano | findstr :3001
taskkill /PID <number> /F

# macOS/Linux:
lsof -i :3001 | grep node
kill -9 <PID>

# Then restart backend
npm run dev
```

## Next Steps

### For Development

1. Backend improvements:
   - Add email verification
   - Password reset functionality
   - Attendance export to PDF/Excel
   - Bulk import students

2. Frontend enhancements:
   - Biometric attendance (fingerprint)
   - QR code generation
   - Offline-first sync
   - Push notifications

3. Analytics:
   - Charts and graphs
   - Trend analysis
   - Parent notifications

### For Deployment

- Deploy backend to Heroku, AWS, or DigitalOcean
- Deploy frontend to Expo Go or build APK/IPA
- Use managed database (AWS RDS, Firebase)
- Setup SSL/HTTPS certificates
- Configure email notifications

## Support & Documentation

- **Frontend Docs**: See QUICKSTART.md
- **Backend Docs**: See backend/BACKEND_SETUP.md
- **Database Schema**: See backend/database.sql
- **API Reference**: See backend/BACKEND_SETUP.md (API Endpoints section)
- **Context/State**: See context/AttendanceContext.tsx and context/AuthContext.tsx

## License

MIT - Free to use for educational and commercial purposes.

---

**Congratulations!** 🎉 You now have a fully functional Attendance Monitoring System!

For questions or improvements, refer to the comprehensive documentation in each folder.
