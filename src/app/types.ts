export type Role = 'admin' | 'half-teacher' | 'student';
export type AttendanceStatus = 'present' | 'late' | 'absent';
export type PaymentStatus = 'paid' | 'unpaid';

export interface AppUser {
  id: number;
  // For students: id IS their login number (1, 2, 3...)
  // For half-teachers: id is internal only; login is custom string set by admin
  // For admin: id = -1
  name: string;
  role: Role;
  login: string;        // students: "5" | half-teachers: custom e.g. "yasmin" | admin: "admin"
  password: string;
  paymentStatus: PaymentStatus;
  courseId: number | null;
  isDeleted: boolean;
}

export interface Course {
  id: number;
  name: string;
  teacherName: string;
  teacherLogin: string | null;   // half-teacher's login for salary identification
  salaryPercent: number;          // 0 if admin teaches; otherwise % of course fee going to teacher
  totalSessions: number;
  days: string[];                 // ['Mon', 'Wed']
  time: string;
  paymentAmount: number;          // in UZS
  roomNumber: string;
  studentIds: number[];
  isDeleted: boolean;
}

export interface AttendanceEntry {
  studentId: number;
  status: AttendanceStatus;
  grade: number | null;
}

export interface Session {
  id: string;           // `${courseId}-${date}`
  courseId: number;
  date: string;         // 'YYYY-MM-DD'
  lessonName: string;
  submitted: boolean;
  attendance: AttendanceEntry[];
}

export interface AcademySettings {
  name: string;
  logoUrl: string | null;
}
