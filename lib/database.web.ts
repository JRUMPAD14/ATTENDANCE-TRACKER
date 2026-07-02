// Web-specific database implementation - stores data in localStorage for browser builds
// This file is automatically used instead of database.ts when targeting web

const STORAGE_KEY_STUDENTS = "attendance_students";
const STORAGE_KEY_ATTENDANCE = "attendance_records";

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

function readJsonStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn(`[Web] Failed to read ${key} from localStorage:`, error);
    return null;
  }
}

function writeJsonStorage<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[Web] Failed to write ${key} to localStorage:`, error);
  }
}

function getStoredStudents(): Student[] {
  return readJsonStorage<Student[]>(STORAGE_KEY_STUDENTS) ?? [];
}

function getStoredAttendance(): AttendanceRecord[] {
  return readJsonStorage<AttendanceRecord[]>(STORAGE_KEY_ATTENDANCE) ?? [];
}

export async function initializeDatabase() {
  if (window.localStorage.getItem(STORAGE_KEY_STUDENTS) === null) {
    writeJsonStorage(STORAGE_KEY_STUDENTS, []);
  }
  if (window.localStorage.getItem(STORAGE_KEY_ATTENDANCE) === null) {
    writeJsonStorage(STORAGE_KEY_ATTENDANCE, []);
  }
}

export async function addStudent(name: string, studentId: string, email?: string) {
  const students = getStoredStudents();
  const nextId = students.length > 0 ? Math.max(...students.map((s) => s.id)) + 1 : 1;
  const newStudent: Student = {
    id: nextId,
    name,
    studentId,
    email: email || undefined,
    createdAt: new Date().toISOString(),
  };
  students.push(newStudent);
  writeJsonStorage(STORAGE_KEY_STUDENTS, students);
  return newStudent.id;
}

export async function getStudents() {
  return getStoredStudents();
}

export async function getStudentById(id: number) {
  const students = getStoredStudents();
  return students.find((student) => student.id === id) ?? null;
}

export async function updateStudent(id: number, name: string, email?: string) {
  const students = getStoredStudents();
  const index = students.findIndex((student) => student.id === id);
  if (index === -1) {
    throw new Error("Student not found");
  }
  students[index] = {
    ...students[index],
    name,
    email: email || undefined,
  };
  writeJsonStorage(STORAGE_KEY_STUDENTS, students);
}

export async function deleteStudent(id: number) {
  const students = getStoredStudents().filter((student) => student.id !== id);
  writeJsonStorage(STORAGE_KEY_STUDENTS, students);
  const attendance = getStoredAttendance().filter((record) => record.studentId !== id);
  writeJsonStorage(STORAGE_KEY_ATTENDANCE, attendance);
}

export async function recordAttendance(studentId: number, date: string, status: string, notes?: string) {
  const attendance = getStoredAttendance();
  const nextId = attendance.length > 0 ? Math.max(...attendance.map((record) => record.id)) + 1 : 1;
  const record: AttendanceRecord = {
    id: nextId,
    studentId,
    date,
    status: status as any,
    notes: notes || undefined,
    recordedAt: new Date().toISOString(),
  };
  const existingIndex = attendance.findIndex(
    (item) => item.studentId === studentId && item.date === date
  );
  if (existingIndex >= 0) {
    attendance[existingIndex] = record;
  } else {
    attendance.push(record);
  }
  writeJsonStorage(STORAGE_KEY_ATTENDANCE, attendance);
  return record.id;
}

export async function getAttendanceForDate(date: string) {
  const attendance = getStoredAttendance();
  const students = getStoredStudents();
  return attendance
    .filter((record) => record.date === date)
    .map((record) => ({
      ...record,
      studentName: students.find((student) => student.id === record.studentId)?.name ?? "",
      studentCode: students.find((student) => student.id === record.studentId)?.studentId ?? "",
    }));
}

export async function getStudentAttendance(studentId: number, startDate?: string, endDate?: string) {
  const attendance = getStoredAttendance();
  return attendance.filter((record) => {
    if (record.studentId !== studentId) return false;
    if (startDate && record.date < startDate) return false;
    if (endDate && record.date > endDate) return false;
    return true;
  });
}

export async function getAttendanceStats(startDate?: string, endDate?: string) {
  const students = getStoredStudents();
  const attendance = getStoredAttendance();

  return students.map((student) => {
    const studentRecords = attendance.filter((record) => {
      if (record.studentId !== student.id) return false;
      if (startDate && record.date < startDate) return false;
      if (endDate && record.date > endDate) return false;
      return true;
    });

    return {
      id: student.id,
      name: student.name,
      present: studentRecords.filter((record) => record.status === "present").length,
      absent: studentRecords.filter((record) => record.status === "absent").length,
      late: studentRecords.filter((record) => record.status === "late").length,
      total: studentRecords.length,
    };
  });
}
