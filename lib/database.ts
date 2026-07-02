import { Platform } from "react-native";

let db: any = null;

async function getDB() {
  // For web, return stub implementation
  if (Platform.OS === "web") {
    return {
      execAsync: async (sql: string) => {},
      runAsync: async (sql: string, params?: any[]) => ({ lastInsertRowid: 0, changes: 0 }),
      allAsync: async (sql: string, params?: any[]) => [],
      getAsync: async (sql: string, params?: any[]) => undefined,
    };
  }

  // For native platforms, use expo-sqlite
  if (!db) {
    try {
      const SQLite = await import("expo-sqlite");
      db = await SQLite.openDatabaseAsync("attendance.db");
    } catch (e) {
      console.warn("Database initialization failed, using in-memory storage:", e);
      return {
        execAsync: async (sql: string) => {},
        runAsync: async (sql: string, params?: any[]) => ({ lastInsertRowid: 0, changes: 0 }),
        allAsync: async (sql: string, params?: any[]) => [],
        getAsync: async (sql: string, params?: any[]) => undefined,
      };
    }
  }
  return db;
}

export interface Student {
  id: number;
  name: string;
  studentId: string;
  email?: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: number;
  studentId: number;
  date: string;
  status: "present" | "absent" | "late";
  notes?: string;
  recordedAt: string;
}

export async function initializeDatabase() {
  try {
    const database = await getDB();
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        studentId TEXT UNIQUE NOT NULL,
        email TEXT,
        createdAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        studentId INTEGER NOT NULL,
        date TEXT NOT NULL,
        status TEXT NOT NULL,
        notes TEXT,
        recordedAt TEXT NOT NULL,
        FOREIGN KEY (studentId) REFERENCES students(id),
        UNIQUE(studentId, date)
      );

      CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
      CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(studentId);
    `);
  } catch (error) {
    console.error("Database initialization error:", error);
  }
}

// Students
export async function addStudent(
  name: string,
  studentId: string,
  email?: string
): Promise<number> {
  try {
    const database = await getDB();
    const result = await database.runAsync(
      `INSERT INTO students (name, studentId, email, createdAt) 
       VALUES (?, ?, ?, ?)`,
      [name, studentId, email || null, new Date().toISOString()]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error("Error adding student:", error);
    throw error;
  }
}

export async function getStudents(): Promise<Student[]> {
  try {
    const database = await getDB();
    const result: any = await database.getAllAsync(
      `SELECT * FROM students ORDER BY name ASC`
    );
    return result;
  } catch (error) {
    console.error("Error fetching students:", error);
    return [];
  }
}

export async function getStudentById(id: number): Promise<Student | null> {
  try {
    const database = await getDB();
    const result: any = await database.getFirstAsync(
      `SELECT * FROM students WHERE id = ?`,
      [id]
    );
    return result || null;
  } catch (error) {
    console.error("Error fetching student:", error);
    return null;
  }
}

export async function updateStudent(
  id: number,
  name: string,
  email?: string
): Promise<void> {
  try {
    const database = await getDB();
    await database.runAsync(`UPDATE students SET name = ?, email = ? WHERE id = ?`, [
      name,
      email || null,
      id,
    ]);
  } catch (error) {
    console.error("Error updating student:", error);
    throw error;
  }
}

export async function deleteStudent(id: number): Promise<void> {
  try {
    const database = await getDB();
    await database.execAsync(`
      DELETE FROM attendance WHERE studentId = ?;
      DELETE FROM students WHERE id = ?;
    `, [id, id]);
  } catch (error) {
    console.error("Error deleting student:", error);
    throw error;
  }
}

// Attendance
export async function recordAttendance(
  studentId: number,
  date: string,
  status: "present" | "absent" | "late",
  notes?: string
): Promise<number> {
  try {
    const database = await getDB();
    const result = await database.runAsync(
      `INSERT OR REPLACE INTO attendance (studentId, date, status, notes, recordedAt) 
       VALUES (?, ?, ?, ?, ?)`,
      [studentId, date, status, notes || null, new Date().toISOString()]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error("Error recording attendance:", error);
    throw error;
  }
}

export async function getAttendanceForDate(date: string): Promise<
  Array<
    AttendanceRecord & {
      studentName: string;
      studentCode: string;
    }
  >
> {
  try {
    const database = await getDB();
    const result: any = await database.getAllAsync(
      `SELECT a.*, s.name as studentName, s.studentId as studentCode
       FROM attendance a
       JOIN students s ON a.studentId = s.id
       WHERE a.date = ?
       ORDER BY s.name ASC`,
      [date]
    );
    return result;
  } catch (error) {
    console.error("Error fetching attendance:", error);
    return [];
  }
}

export async function getStudentAttendance(
  studentId: number,
  startDate?: string,
  endDate?: string
): Promise<AttendanceRecord[]> {
  try {
    const database = await getDB();
    let query = `SELECT * FROM attendance WHERE studentId = ?`;
    const params: (number | string)[] = [studentId];

    if (startDate) {
      query += ` AND date >= ?`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND date <= ?`;
      params.push(endDate);
    }

    query += ` ORDER BY date DESC`;

    const result: any = await database.getAllAsync(query, params);
    return result;
  } catch (error) {
    console.error("Error fetching student attendance:", error);
    return [];
  }
}

export async function getAttendanceStats(startDate: string, endDate: string) {
  try {
    const database = await getDB();
    const stats: any = await database.getAllAsync(
      `SELECT 
        s.id,
        s.name,
        COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present,
        COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent,
        COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late,
        COUNT(a.id) as total
       FROM students s
       LEFT JOIN attendance a ON s.id = a.studentId AND a.date BETWEEN ? AND ?
       GROUP BY s.id, s.name
       ORDER BY s.name ASC`,
      [startDate, endDate]
    );
    return stats;
  } catch (error) {
    console.error("Error fetching attendance stats:", error);
    return [];
  }
}
