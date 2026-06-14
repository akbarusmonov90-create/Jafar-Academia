import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AppUser, Course, Session, AttendanceStatus, AttendanceEntry, AcademySettings } from '../types';

// Production: only the admin account on first boot
const INITIAL_ADMIN: AppUser = {
  id: -1,
  name: 'Jafar Abduhamidov',
  role: 'admin',
  login: 'admin',
  password: 'admin123',
  paymentStatus: 'paid',
  courseId: null,
  isDeleted: false,
};

// Half-teachers use internal IDs starting at -2 downward (-2, -3, -4...)
// Students use sequential positive IDs (1, 2, 3...)

const STORAGE_KEY = 'jafar_academy_v3';

interface AppContextValue {
  currentUser: AppUser | null;
  users: AppUser[];
  courses: Course[];
  sessions: Session[];
  settings: AcademySettings;
  nextStudentId: number;      // next sequential ID for students
  nextHalfTeacherId: number;  // next internal ID for half-teachers (negative)

  login: (loginStr: string, password: string) => boolean;
  logout: () => void;

  // Students only — sequential ID, login = String(id)
  addStudent: (name: string, password: string) => AppUser;
  // Half-teachers — custom login set by admin, internal ID only
  addHalfTeacher: (name: string, login: string, password: string) => AppUser;

  deleteUser: (id: number) => void;
  restoreUser: (id: number) => void;
  updateUser: (id: number, updates: Partial<AppUser>) => void;

  addCourse: (data: Omit<Course, 'id' | 'studentIds' | 'isDeleted'>) => Course;
  deleteCourse: (id: number) => void;
  restoreCourse: (id: number) => void;
  updateCourse: (id: number, updates: Partial<Course>) => void;

  addStudentToCourse: (studentId: number, courseId: number) => void;
  removeStudentFromCourse: (studentId: number, courseId: number) => void;

  saveSession: (session: Session) => void;
  getOrCreateSession: (courseId: number, date: string) => Session;

  updateSettings: (updates: Partial<AcademySettings>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [users, setUsers] = useState<AppUser[]>([INITIAL_ADMIN]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [settings, setSettings] = useState<AcademySettings>({ name: 'Jafar Academy', logoUrl: null });
  const [nextStudentId, setNextStudentId] = useState(1);
  const [nextHalfTeacherId, setNextHalfTeacherId] = useState(-2); // -1 reserved for admin

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setUsers(data.users || [INITIAL_ADMIN]);
        setCourses(data.courses || []);
        setSessions(data.sessions || []);
        setSettings(data.settings || { name: 'Jafar Academy', logoUrl: null });
        setNextStudentId(data.nextStudentId || 1);
        setNextHalfTeacherId(data.nextHalfTeacherId ?? -2);
      } catch {
        initFresh();
      }
    } else {
      initFresh();
    }
  }, []);

  function initFresh() {
    setUsers([INITIAL_ADMIN]);
    setCourses([]);
    setSessions([]);
    setNextStudentId(1);
    setNextHalfTeacherId(-2);
  }

  function persist(
    u: AppUser[], c: Course[], s: Session[],
    st: AcademySettings, sid: number, htid: number
  ) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      users: u, courses: c, sessions: s, settings: st,
      nextStudentId: sid, nextHalfTeacherId: htid,
    }));
  }

  const login = useCallback((loginStr: string, password: string): boolean => {
    const found = users.find(u => !u.isDeleted && u.login === loginStr && u.password === password);
    if (found) { setCurrentUser(found); return true; }
    return false;
  }, [users]);

  const logout = useCallback(() => setCurrentUser(null), []);

  const addStudent = useCallback((name: string, password: string): AppUser => {
    const id = nextStudentId;
    const newUser: AppUser = {
      id, name, role: 'student',
      login: String(id), password,
      paymentStatus: 'unpaid', courseId: null, isDeleted: false,
    };
    const newUsers = [...users, newUser];
    const newSid = nextStudentId + 1;
    setUsers(newUsers);
    setNextStudentId(newSid);
    persist(newUsers, courses, sessions, settings, newSid, nextHalfTeacherId);
    return newUser;
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const addHalfTeacher = useCallback((name: string, login: string, password: string): AppUser => {
    // Validate login uniqueness
    if (users.some(u => !u.isDeleted && u.login === login)) {
      throw new Error(`Login "${login}" is already taken.`);
    }
    const id = nextHalfTeacherId;
    const newUser: AppUser = {
      id, name, role: 'half-teacher',
      login, password,
      paymentStatus: 'paid', courseId: null, isDeleted: false,
    };
    const newUsers = [...users, newUser];
    const newHtid = nextHalfTeacherId - 1;
    setUsers(newUsers);
    setNextHalfTeacherId(newHtid);
    persist(newUsers, courses, sessions, settings, nextStudentId, newHtid);
    return newUser;
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const deleteUser = useCallback((id: number) => {
    const user = users.find(u => u.id === id);
    const newUsers = users.map(u => u.id === id ? { ...u, isDeleted: true } : u);
    let newCourses = courses;
    if (user?.courseId) {
      newCourses = courses.map(c =>
        c.id === user.courseId
          ? { ...c, studentIds: c.studentIds.filter(sid => sid !== id) }
          : c
      );
    }
    setUsers(newUsers);
    setCourses(newCourses);
    persist(newUsers, newCourses, sessions, settings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const restoreUser = useCallback((id: number) => {
    const newUsers = users.map(u => u.id === id ? { ...u, isDeleted: false, courseId: null } : u);
    setUsers(newUsers);
    persist(newUsers, courses, sessions, settings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const updateUser = useCallback((id: number, updates: Partial<AppUser>) => {
    // If updating login for half-teacher, check uniqueness
    if (updates.login) {
      const conflict = users.find(u => u.id !== id && !u.isDeleted && u.login === updates.login);
      if (conflict) throw new Error(`Login "${updates.login}" is already taken.`);
    }
    const newUsers = users.map(u => u.id === id ? { ...u, ...updates } : u);
    const updated = newUsers.find(u => u.id === id);
    if (currentUser?.id === id && updated) setCurrentUser(updated);
    setUsers(newUsers);
    persist(newUsers, courses, sessions, settings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId, currentUser]);

  const addCourse = useCallback((data: Omit<Course, 'id' | 'studentIds' | 'isDeleted'>): Course => {
    const id = courses.length > 0 ? Math.max(...courses.map(c => c.id)) + 1 : 1;
    const newCourse: Course = { ...data, id, studentIds: [], isDeleted: false };
    const newCourses = [...courses, newCourse];
    setCourses(newCourses);
    persist(users, newCourses, sessions, settings, nextStudentId, nextHalfTeacherId);
    return newCourse;
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const deleteCourse = useCallback((id: number) => {
    const course = courses.find(c => c.id === id);
    const newCourses = courses.map(c => c.id === id ? { ...c, isDeleted: true } : c);
    let newUsers = users;
    if (course) {
      newUsers = users.map(u => course.studentIds.includes(u.id) ? { ...u, courseId: null } : u);
    }
    setCourses(newCourses);
    setUsers(newUsers);
    persist(newUsers, newCourses, sessions, settings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const restoreCourse = useCallback((id: number) => {
    const newCourses = courses.map(c => c.id === id ? { ...c, isDeleted: false } : c);
    setCourses(newCourses);
    persist(users, newCourses, sessions, settings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const updateCourse = useCallback((id: number, updates: Partial<Course>) => {
    const newCourses = courses.map(c => c.id === id ? { ...c, ...updates } : c);
    setCourses(newCourses);
    persist(users, newCourses, sessions, settings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const addStudentToCourse = useCallback((studentId: number, courseId: number) => {
    const newUsers = users.map(u => u.id === studentId ? { ...u, courseId } : u);
    const newCourses = courses.map(c =>
      c.id === courseId && !c.studentIds.includes(studentId)
        ? { ...c, studentIds: [...c.studentIds, studentId] }
        : c
    );
    setUsers(newUsers);
    setCourses(newCourses);
    persist(newUsers, newCourses, sessions, settings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const removeStudentFromCourse = useCallback((studentId: number, courseId: number) => {
    const newUsers = users.map(u => u.id === studentId ? { ...u, courseId: null } : u);
    const newCourses = courses.map(c =>
      c.id === courseId
        ? { ...c, studentIds: c.studentIds.filter(id => id !== studentId) }
        : c
    );
    setUsers(newUsers);
    setCourses(newCourses);
    persist(newUsers, newCourses, sessions, settings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const saveSession = useCallback((session: Session) => {
    const exists = sessions.some(s => s.id === session.id);
    const newSessions = exists
      ? sessions.map(s => s.id === session.id ? session : s)
      : [...sessions, session];
    setSessions(newSessions);
    persist(users, courses, newSessions, settings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  const getOrCreateSession = useCallback((courseId: number, date: string): Session => {
    const id = `${courseId}-${date}`;
    const existing = sessions.find(s => s.id === id);
    if (existing) return existing;
    const course = courses.find(c => c.id === courseId);
    const attendance: AttendanceEntry[] = (course?.studentIds || []).map(sid => ({
      studentId: sid, status: 'present' as AttendanceStatus, grade: null,
    }));
    return { id, courseId, date, lessonName: '', submitted: false, attendance };
  }, [sessions, courses]);

  const updateSettings = useCallback((updates: Partial<AcademySettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    persist(users, courses, sessions, newSettings, nextStudentId, nextHalfTeacherId);
  }, [users, courses, sessions, settings, nextStudentId, nextHalfTeacherId]);

  return (
    <AppContext.Provider value={{
      currentUser, users, courses, sessions, settings,
      nextStudentId, nextHalfTeacherId,
      login, logout,
      addStudent, addHalfTeacher,
      deleteUser, restoreUser, updateUser,
      addCourse, deleteCourse, restoreCourse, updateCourse,
      addStudentToCourse, removeStudentFromCourse,
      saveSession, getOrCreateSession,
      updateSettings,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
