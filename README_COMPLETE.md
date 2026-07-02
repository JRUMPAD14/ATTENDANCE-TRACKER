# 📚 Attendance Monitoring System

A complete, production-ready attendance management application built with **React Native**, **Expo**, **Node.js**, **Express**, and **MySQL**. Record, track, and analyze student attendance across multiple classes with a beautiful, intuitive interface.

## ✨ Features

### 📱 Mobile & Web App (React Native + Expo)
- ✅ Cross-platform (iOS, Android, Web)
- ✅ Beautiful, professional UI with dark mode
- ✅ Offline-capable with local SQLite caching
- ✅ Responsive design and smooth animations
- ✅ Haptic feedback on interactions

### 🔐 Authentication & Multi-User Support
- ✅ User registration and login
- ✅ Secure JWT token-based authentication
- ✅ Password hashing with bcryptjs
- ✅ Secure token storage (expo-secure-store)
- ✅ Profile-based data isolation
- ✅ Automatic token refresh on app startup

### 👥 Student Management
- ✅ Add, edit, delete students
- ✅ Student ID and email tracking
- ✅ Organize by class/teacher
- ✅ Bulk operations support (via API)
- ✅ Student search and filtering

### 📋 Attendance Recording
- ✅ Daily attendance marking
- ✅ Multiple attendance statuses (Present, Absent, Late)
- ✅ Add notes/remarks per attendance
- ✅ Quick-entry for large classes
- ✅ Date-based recording
- ✅ Duplicate entry prevention

### 📊 Attendance Reports & Analytics
- ✅ Attendance statistics dashboard
- ✅ Per-student attendance history
- ✅ Class-wide analytics
- ✅ Date range filtering
- ✅ Attendance percentage calculation
- ✅ Export-ready data format (JSON/CSV compatible)

### 🔧 Backend API (Node.js + Express)
- ✅ RESTful API with authentication
- ✅ User management endpoints
- ✅ Student CRUD operations
- ✅ Attendance recording and retrieval
- ✅ Statistical analysis endpoints
- ✅ CORS enabled for cross-origin requests

### 💾 Database (MySQL)
- ✅ Users table with roles
- ✅ Students table per teacher
- ✅ Attendance records with timestamps
- ✅ Foreign key relationships
- ✅ Unique constraints for data integrity
- ✅ Performance indexes

## 🚀 Quick Start

### Prerequisites
- **Node.js** v16+
- **XAMPP** (with MySQL)
- **Git** (optional)

### Get Running in 10 Minutes

```bash
# 1. Start XAMPP MySQL
# (Windows: XAMPP Control Panel → Start MySQL)
# (macOS: sudo /Applications/XAMPP/xamppfiles/bin/./xampp start)

# 2. Setup Database
# Create database and import schema (see backend/BACKEND_SETUP.md)

# 3. Start Backend (Terminal 1)
cd backend
cp .env.example .env
npm install
npm run dev
# ✓ Server running at http://localhost:3001

# 4. Start Frontend (Terminal 2)
npm install
npm start
# Press 'w' for web or 'i'/'a' for iOS/Android emulator

# 5. Login with demo credentials
# Username: admin
# Password: admin123
```

For detailed setup instructions, see [QUICK_START.md](./QUICK_START.md)

## 📁 Project Structure

```
attendance-system/
├── 📱 Frontend (React Native/Expo)
│   ├── app/                          # Expo Router screens
│   │   ├── auth/                     # Login & signup screens
│   │   ├── attendance/               # Attendance features
│   │   └── (tabs)/                   # Tab navigation
│   ├── components/                   # Reusable UI components
│   ├── context/                      # React Context for state
│   ├── lib/                          # Utilities & API client
│   ├── constants/                    # App constants & theme
│   └── hooks/                        # Custom React hooks
│
├── 🔧 Backend (Node.js/Express)
│   ├── server.js                     # Express app entry
│   ├── routes/
│   │   ├── auth.js                   # Authentication endpoints
│   │   ├── students.js               # Student CRUD
│   │   └── attendance.js             # Attendance operations
│   ├── database.sql                  # MySQL schema & seed data
│   ├── package.json                  # Backend dependencies
│   ├── .env.example                  # Environment template
│   └── BACKEND_SETUP.md              # Backend documentation
│
├── 📚 Documentation
│   ├── QUICK_START.md                # Setup in 10 minutes
│   ├── README.md                     # This file
│   ├── AGENTS.md                     # Project guidelines
│   └── CLAUDE.md                     # AI assistant notes
│
└── ⚙️ Configuration
    ├── app.json                      # Expo configuration
    ├── package.json                  # Frontend dependencies
    ├── tsconfig.json                 # TypeScript config
    └── eslint.config.js              # Linting rules
```

## 🔗 API Reference

### Authentication Endpoints

```
POST   /api/auth/signup              Create new account
POST   /api/auth/login               User login
POST   /api/auth/verify              Verify token validity
POST   /api/auth/logout              User logout
```

### Student Endpoints

```
GET    /api/students                 Get all students
POST   /api/students                 Add new student
PUT    /api/students/:id             Update student
DELETE /api/students/:id             Delete student
```

### Attendance Endpoints

```
GET    /api/attendance               Get daily attendance
POST   /api/attendance               Record attendance
GET    /api/attendance/stats         Get statistics
GET    /api/attendance/student/:id   Get student history
DELETE /api/attendance/:id           Delete record
```

All endpoints require `Authorization: Bearer <token>` header (except signup/login).

See [backend/BACKEND_SETUP.md](./backend/BACKEND_SETUP.md) for detailed API documentation.

## 📊 Database Schema

### Users Table
```sql
- id (PRIMARY KEY)
- username (UNIQUE)
- email (UNIQUE)
- password (hashed)
- full_name
- role (teacher/admin)
- created_at, updated_at
```

### Students Table
```sql
- id (PRIMARY KEY)
- user_id (FOREIGN KEY → users)
- name
- student_id (UNIQUE per user)
- email
- created_at, updated_at
```

### Attendance Table
```sql
- id (PRIMARY KEY)
- user_id (FOREIGN KEY → users)
- student_id (FOREIGN KEY → students)
- date
- status (present/absent/late)
- notes
- recorded_at, updated_at
- UNIQUE(user_id, student_id, date)
```

## 🛠️ Technology Stack

### Frontend
- **React Native** 0.81.5 - Cross-platform UI framework
- **Expo** 54.0.34 - React Native development platform
- **Expo Router** 6.0.23 - File-based routing
- **React** 18.2+ - UI library
- **TypeScript** - Type safety
- **expo-sqlite** - Local database
- **expo-secure-store** - Secure token storage

### Backend
- **Node.js** - JavaScript runtime
- **Express** 4.18+ - Web framework
- **MySQL** (via XAMPP) - Database
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cors** - Cross-origin requests
- **mysql2** - MySQL driver

### Development
- **Expo CLI** - Development server
- **ESLint** - Code quality
- **TypeScript** - Static typing

## 🔐 Security Features

✅ **Password Security**
- Passwords hashed with bcryptjs (10 salt rounds)
- Never stored in plain text

✅ **Authentication**
- JWT tokens with expiration (7 days)
- Tokens stored securely in device storage
- Token verification on app startup

✅ **Data Privacy**
- User profile-based data isolation
- Each teacher only sees own students
- Attendance records linked to user

✅ **API Security**
- Bearer token authentication
- CORS configured
- Input validation on all endpoints

## 📈 Performance Optimizations

- **Database Indexes** on frequently queried fields (user_id, date, student_id)
- **Connection Pooling** (10 max connections)
- **Singleton Pattern** for database connections
- **Local Caching** with SQLite for offline capability
- **Optimized Queries** with JOINs and efficient filtering

## 🧪 Testing

### Test API Health
```bash
curl http://localhost:3001/api/health
```

### Test Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Test Adding Student
```bash
# First get token from login endpoint, then:
curl -X POST http://localhost:3001/api/students \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"John Doe","studentId":"STU001","email":"john@example.com"}'
```

## 🚀 Deployment

### Frontend Deployment
1. Generate APK/IPA: `eas build`
2. Deploy to Expo Go, Google Play, or App Store
3. Or serve as web app via `npm run web`

### Backend Deployment
1. Prepare environment variables
2. Deploy to Heroku, AWS, DigitalOcean, etc.
3. Setup MySQL database on managed platform
4. Configure SSL/HTTPS certificates

See deployment guides in documentation files.

## 🐛 Troubleshooting

### "Cannot connect to database"
- Ensure MySQL is running in XAMPP
- Check .env database credentials
- Verify `attendance_db` database exists

### "Login fails with invalid credentials"
- Ensure database.sql was imported with sample data
- Check `users` table has admin account
- Verify passwords aren't encrypted twice

### "Frontend can't reach API"
- Ensure backend is running: `npm run dev` in /backend
- Check frontend API_BASE_URL matches backend URL
- Verify CORS is enabled in backend

### "Port already in use"
- Find and kill process: `lsof -i :3001` (macOS/Linux)
- Or change PORT in .env

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| [QUICK_START.md](./QUICK_START.md) | Setup in 10 minutes |
| [backend/BACKEND_SETUP.md](./backend/BACKEND_SETUP.md) | Backend detailed guide |
| [backend/database.sql](./backend/database.sql) | Database schema |
| [AGENTS.md](./AGENTS.md) | Project guidelines |
| [README.md](./README.md) | This file |

## 🎓 Learning Resources

- **React Native**: https://reactnative.dev/
- **Expo**: https://docs.expo.dev/
- **Express.js**: https://expressjs.com/
- **MySQL**: https://dev.mysql.com/doc/
- **JWT**: https://jwt.io/
- **REST API Design**: https://restfulapi.net/

## 💡 Features for Future Enhancement

### Short Term
- [ ] Biometric attendance (fingerprint/face)
- [ ] QR code generation for students
- [ ] Attendance export to PDF/Excel
- [ ] SMS/Email notifications
- [ ] Backup and restore functionality

### Medium Term
- [ ] Parent portal/mobile app
- [ ] Real-time notifications
- [ ] Advanced analytics and reports
- [ ] Integration with school management systems
- [ ] Multi-school support

### Long Term
- [ ] AI-powered insights
- [ ] Predictive analytics
- [ ] Mobile app for parents
- [ ] Blockchain-based certificates
- [ ] International expansion

## 📝 License

MIT License - Free to use for educational and commercial purposes.

## 👨‍💼 Support

For issues, questions, or improvements:
1. Check existing documentation
2. Review troubleshooting section
3. Check backend/BACKEND_SETUP.md for API issues
4. Check QUICK_START.md for setup issues

## 🙏 Acknowledgments

Built with ❤️ using:
- React Native & Expo communities
- Express.js ecosystem
- MySQL community
- Open-source contributors

---

**Status**: ✅ Production Ready

**Last Updated**: January 2024

**Version**: 1.0.0

For the latest updates, check the git repository.
