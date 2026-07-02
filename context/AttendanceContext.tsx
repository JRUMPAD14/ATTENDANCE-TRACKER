import React, { createContext, useContext, useEffect, useState } from "react";
import * as db from "../lib/database";
import { AttendanceRecord, Student } from "../lib/database";

interface AttendanceContextType {
  students: Student[];
  loadStudents: () => Promise<void>;
  addStudent: (
    name: string,
    studentId: string,
    email?: string
  ) => Promise<void>;
  deleteStudent: (id: number) => Promise<void>;
  updateStudent: (id: number, name: string, email?: string) => Promise<void>;
  recordAttendance: (
    studentId: number,
    date: string,
    status: "present" | "absent" | "late",
    notes?: string
  ) => Promise<void>;
  getAttendanceForDate: (
    date: string
  ) => Promise<(AttendanceRecord & { studentName: string; studentCode: string })[]>;
  getStudentAttendance: (
    studentId: number,
    startDate?: string,
    endDate?: string
  ) => Promise<AttendanceRecord[]>;
  getAttendanceStats: (
    startDate: string,
    endDate: string
  ) => Promise<
    Array<{
      id: number;
      name: string;
      present: number;
      absent: number;
      late: number;
      total: number;
    }>
  >;
  isLoading: boolean;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(
  undefined
);

export function AttendanceProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await db.initializeDatabase();
      await loadStudents();
    } catch (error) {
      console.error("Failed to initialize app:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadStudents = async () => {
    try {
      const fetchedStudents = await db.getStudents();
      setStudents(fetchedStudents);
    } catch (error) {
      console.error("Failed to load students:", error);
    }
  };

  const addStudent = async (
    name: string,
    studentId: string,
    email?: string
  ) => {
    try {
      await db.addStudent(name, studentId, email);
      await loadStudents();
    } catch (error) {
      console.error("Failed to add student:", error);
      throw error;
    }
  };

  const deleteStudent = async (id: number) => {
    try {
      await db.deleteStudent(id);
      await loadStudents();
    } catch (error) {
      console.error("Failed to delete student:", error);
      throw error;
    }
  };

  const updateStudent = async (id: number, name: string, email?: string) => {
    try {
      await db.updateStudent(id, name, email);
      await loadStudents();
    } catch (error) {
      console.error("Failed to update student:", error);
      throw error;
    }
  };

  const recordAttendance = async (
    studentId: number,
    date: string,
    status: "present" | "absent" | "late",
    notes?: string
  ) => {
    try {
      await db.recordAttendance(studentId, date, status, notes);
    } catch (error) {
      console.error("Failed to record attendance:", error);
      throw error;
    }
  };

  const getAttendanceForDate = async (date: string) => {
    try {
      return await db.getAttendanceForDate(date);
    } catch (error) {
      console.error("Failed to fetch attendance:", error);
      return [];
    }
  };

  const getStudentAttendance = async (
    studentId: number,
    startDate?: string,
    endDate?: string
  ) => {
    try {
      return await db.getStudentAttendance(studentId, startDate, endDate);
    } catch (error) {
      console.error("Failed to fetch student attendance:", error);
      return [];
    }
  };

  const getAttendanceStats = async (startDate: string, endDate: string) => {
    try {
      return await db.getAttendanceStats(startDate, endDate);
    } catch (error) {
      console.error("Failed to fetch attendance stats:", error);
      return [];
    }
  };

  const value: AttendanceContextType = {
    students,
    loadStudents,
    addStudent,
    deleteStudent,
    updateStudent,
    recordAttendance,
    getAttendanceForDate,
    getStudentAttendance,
    getAttendanceStats,
    isLoading,
  };

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error("useAttendance must be used within AttendanceProvider");
  }
  return context;
}
