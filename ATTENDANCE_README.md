# 📅 Attendance Monitoring System

A professional, feature-rich attendance tracking application built with React Native and Expo. The app provides a complete solution for managing student attendance with an intuitive interface and comprehensive reporting features.

## ✨ Features

### 1. **Dashboard** 
- Quick overview of total students
- One-tap access to all major features
- Real-time statistics
- Quick action buttons for common tasks

### 2. **Student Management**
- Add new students with name, ID, and email
- Edit student information
- Delete students (with attendance history)
- Search and filter students
- Professional list view with student details

### 3. **Record Attendance**
- Date navigation (previous/next days)
- Quick attendance marking with three status options:
  - ✅ Present
  - ⏱️ Late
  - ❌ Absent
- Search functionality to quickly find students
- Real-time attendance statistics while marking
- Add notes for specific attendance records
- Save all records with a single action

### 4. **Attendance Reports**
- View attendance analytics for different time periods:
  - Last 7 days
  - Last 30 days
  - Last 90 days
  - All-time records
- Student-wise attendance breakdown:
  - Total days recorded
  - Present count
  - Late count
  - Absent count
- Attendance percentage calculation (with late = 50% attendance)
- Color-coded performance indicators:
  - 🟢 Green (80%+): Excellent
  - 🟡 Yellow (60-79%): Average
  - 🔴 Red (<60%): Poor
- Visual progress bars for quick assessment
- Search and filter reports
- Summary statistics (average attendance, total students, etc.)

## 🏗️ Project Structure

```
StickerSmash/
├── app/
│   ├── attendance/
│   │   ├── _layout.tsx         # Attendance stack navigation
│   │   ├── index.tsx           # Dashboard screen
│   │   ├── students.tsx        # Student management screen
│   │   ├── record.tsx          # Record attendance screen
│   │   └── reports.tsx         # Attendance reports screen
│   ├── (tabs)/
│   │   └── _layout.tsx         # Updated with Attendance tab
│   └── _layout.tsx             # Root layout with AttendanceProvider
├── context/
│   └── AttendanceContext.tsx   # State management for attendance
├── lib/
│   └── database.ts             # SQLite database setup & queries
├── components/                 # Existing theme components
├── constants/                  # App constants and theme
├── hooks/                      # Color scheme hooks
└── package.json               # Updated with expo-sqlite dependency
```

## 🛠️ Tech Stack

- **Framework**: React Native with Expo Router
- **Database**: SQLite (expo-sqlite)
- **State Management**: React Context API
- **UI Components**: Native React Native components
- **Icons**: Material Icons (@expo/vector-icons)
- **Navigation**: Expo Router with Tab and Stack navigation
- **TypeScript**: Full type safety

## 📦 Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

This installs all required dependencies including the new `expo-sqlite` package.

### 2. Run the App

**For Web:**
```bash
npm run web
```

**For iOS:**
```bash
npm run ios
```

**For Android:**
```bash
npm run android
```

**Start Development Server:**
```bash
npm start
```

## 💾 Database Schema

### Students Table
```sql
CREATE TABLE students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  studentId TEXT UNIQUE NOT NULL,
  email TEXT,
  createdAt TEXT NOT NULL
);
```

### Attendance Table
```sql
CREATE TABLE attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  studentId INTEGER NOT NULL,
  date TEXT NOT NULL,
  status TEXT NOT NULL,     -- 'present', 'absent', 'late'
  notes TEXT,
  recordedAt TEXT NOT NULL,
  FOREIGN KEY (studentId) REFERENCES students(id),
  UNIQUE(studentId, date)
);
```

**Indexes:**
- `idx_attendance_date` on attendance(date)
- `idx_attendance_student` on attendance(studentId)

## 🎨 Design Features

### Professional UI Elements
- **Dark Mode Support**: Full dark/light theme compatibility
- **Color-Coded System**: 
  - Blue (#3B82F6) for primary actions
  - Green (#10B981) for present/success
  - Orange (#F59E0B) for late/warning
  - Red (#EF4444) for absent/errors
- **Smooth Animations**: Slide-in form animations
- **Responsive Layout**: Adapts to all screen sizes
- **Intuitive Gestures**: Tap, swipe, and press interactions
- **Visual Feedback**: Instant UI updates and confirmations

### User Experience
- Bottom sheet forms for data entry
- Floating action buttons for quick access
- Search functionality across all screens
- Date navigation for flexible attendance marking
- Undo-friendly confirmation dialogs
- Loading states and error handling

## 🔧 Key Functions

### Database Functions
```typescript
// Student Management
addStudent(name, studentId, email?)
getStudents()
getStudentById(id)
updateStudent(id, name, email?)
deleteStudent(id)

// Attendance Management
recordAttendance(studentId, date, status, notes?)
getAttendanceForDate(date)
getStudentAttendance(studentId, startDate?, endDate?)
getAttendanceStats(startDate, endDate)
```

### Context Functions
All database functions are exposed through the `useAttendance()` hook:
```typescript
const { 
  students, 
  addStudent, 
  recordAttendance, 
  getAttendanceStats,
  ...
} = useAttendance();
```

## 📊 Attendance Calculation

- **Present**: 100% attendance
- **Late**: 50% attendance
- **Absent**: 0% attendance
- **Overall %** = (Present + Late×0.5) / Total Days × 100

## 🔒 Data Integrity

- SQLite transactions for data consistency
- Foreign key relationships between students and attendance
- Unique constraints to prevent duplicate records
- Automatic timestamp tracking
- Cascading deletes for data cleanup

## 🎯 Usage Examples

### Add a Student
1. Navigate to Attendance tab
2. Tap the Students option
3. Tap the + button
4. Fill in Name, Student ID, and optional Email
5. Tap "Add Student"

### Record Attendance
1. Navigate to Attendance tab
2. Select "Record Attendance"
3. Choose the date using navigation arrows
4. Search for students if needed
5. Tap status buttons (Present, Late, Absent)
6. View real-time statistics
7. Tap "Save Attendance"

### View Reports
1. Navigate to Attendance tab
2. Select "View Reports"
3. Choose time range (7, 30, 90 days, or all-time)
4. Search for specific students
5. View attendance percentages and detailed breakdown

## 🚀 Performance Optimizations

- Indexed database queries for fast lookups
- Lazy loading of data screens
- Efficient FlatList rendering with keyExtractor
- Memoized components where applicable
- Optimized re-renders with proper state management

## 🔐 Error Handling

- Try-catch blocks for all database operations
- User-friendly error messages
- Validation for required fields
- Confirmation dialogs for destructive actions
- Loading states to prevent double submissions

## 📱 Responsive Design

- Works on phones, tablets, and web
- Adapts to landscape and portrait modes
- Touch-friendly button sizes (minimum 44x44 points)
- Proper spacing and padding for readability
- Scrollable areas for content overflow

## 🌍 Internationalization Ready

The app is built with structure that makes it easy to add multi-language support:
- Text strings are component-based
- Date formatting uses standard libraries
- Number formatting for statistics

## 🔄 Future Enhancement Ideas

- Export attendance reports to PDF/CSV
- Attendance notifications/reminders
- Bulk import of students
- Class/section management
- Parent/guardian notifications
- Biometric attendance recording
- Automated report generation
- QR code attendance marking

## 📄 License

This project is open-source and available for educational and commercial use.

## 🤝 Contributing

Feel free to extend and customize this app for your specific needs. The modular structure makes it easy to add new features or modify existing ones.

---

**Built with ❤️ using React Native & Expo**
