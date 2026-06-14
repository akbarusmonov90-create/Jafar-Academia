import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Session, AttendanceEntry, AttendanceStatus, Course } from '../../types';
import { ChevronLeft, ChevronRight, Lock, Unlock, Save, X, Calendar } from 'lucide-react';
import { format, addDays, startOfWeek, addWeeks } from 'date-fns';

const DAY_ABBR = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getWeekDates(weekOffset: number): Date[] {
  const base = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekStart = addWeeks(base, weekOffset);
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

function dayAbbr(date: Date): string {
  return DAY_ABBR[date.getDay() === 0 ? 6 : date.getDay() - 1];
}

const STATUS_CONFIG: Record<AttendanceStatus, { label: string; bg: string; text: string; dot: string }> = {
  present: { label: 'Present', bg: 'bg-green-100 hover:bg-green-200', text: 'text-green-700', dot: 'bg-green-500' },
  late: { label: 'Late', bg: 'bg-amber-100 hover:bg-amber-200', text: 'text-amber-700', dot: 'bg-amber-500' },
  absent: { label: 'Absent', bg: 'bg-red-100 hover:bg-red-200', text: 'text-red-700', dot: 'bg-red-500' },
};

function SessionSheet({ courseId, date, onClose }: { courseId: number; date: string; onClose: () => void }) {
  const { users, courses, getOrCreateSession, saveSession } = useApp();
  const course = courses.find(c => c.id === courseId);
  const [session, setSession] = useState<Session>(() => getOrCreateSession(courseId, date));
  const [editing, setEditing] = useState(!session.submitted);

  useEffect(() => {
    // Sync students who may have been added after session was first created
    if (!session.submitted && course) {
      const existingIds = session.attendance.map(a => a.studentId);
      const newEntries: AttendanceEntry[] = course.studentIds
        .filter(sid => !existingIds.includes(sid))
        .map(sid => ({ studentId: sid, status: 'present', grade: null }));
      if (newEntries.length > 0) {
        setSession(s => ({ ...s, attendance: [...s.attendance, ...newEntries] }));
      }
    }
  }, []);

  function setStatus(studentId: number, status: AttendanceStatus) {
    setSession(s => ({
      ...s,
      attendance: s.attendance.map(a =>
        a.studentId === studentId
          ? { ...a, status, grade: status === 'absent' ? null : a.grade }
          : a
      ),
    }));
  }

  function setGrade(studentId: number, grade: string) {
    const val = grade === '' ? null : parseFloat(grade);
    setSession(s => ({
      ...s,
      attendance: s.attendance.map(a =>
        a.studentId === studentId ? { ...a, grade: val } : a
      ),
    }));
  }

  function setLessonName(name: string) {
    setSession(s => ({ ...s, lessonName: name }));
  }

  function handleSubmit() {
    saveSession({ ...session, submitted: true });
    setSession(s => ({ ...s, submitted: true }));
    setEditing(false);
  }

  function handleUnlock() {
    setEditing(true);
  }

  function handleClose() {
    // Auto-save draft when closing without submitting
    if (editing && !session.submitted) {
      saveSession(session);
    }
    onClose();
  }

  function handleSaveEdit() {
    saveSession(session);
    setEditing(false);
  }

  const enrolledStudents = users.filter(u =>
    course?.studentIds.includes(u.id) && !u.isDeleted
  );

  // Also show students in session who may no longer be in course
  const sessionStudentIds = session.attendance.map(a => a.studentId);
  const allStudents = users.filter(u => sessionStudentIds.includes(u.id) || (course?.studentIds.includes(u.id) && !u.isDeleted));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm pt-8 px-4 pb-8 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-gray-900 text-lg">{course?.name}</h2>
            <p className="text-sm text-gray-400 mt-0.5">{format(new Date(date + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}</p>
          </div>
          <div className="flex items-center gap-2">
            {session.submitted && !editing && (
              <button onClick={handleUnlock} className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-amber-200 text-amber-700 rounded-lg hover:bg-amber-50 transition-colors">
                <Unlock className="w-3.5 h-3.5" /> Unlock
              </button>
            )}
            {session.submitted && !editing && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-100 text-gray-500 rounded-lg">
                <Lock className="w-3.5 h-3.5" /> Submitted
              </div>
            )}
            <button onClick={handleClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Lesson name */}
          <div>
            <label className="block text-sm text-gray-500 mb-1.5">Lesson / Session Name</label>
            <input
              value={session.lessonName}
              onChange={e => setLessonName(e.target.value)}
              disabled={!editing}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060] disabled:bg-gray-50 disabled:text-gray-400"
              placeholder="e.g. Introduction to Tajweed"
            />
          </div>

          {/* Attendance table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-700">Attendance & Grades</h3>
              {editing && (
                <p className="text-xs text-gray-400">Click status buttons to change · Grade is locked for Absent students</p>
              )}
            </div>

            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Student</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Grade (0–100)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {allStudents.length === 0 && (
                    <tr><td colSpan={3} className="text-center py-10 text-gray-400 text-sm">No students enrolled in this course.</td></tr>
                  )}
                  {allStudents.map(student => {
                    const entry = session.attendance.find(a => a.studentId === student.id) || { studentId: student.id, status: 'present' as AttendanceStatus, grade: null };
                    const statusCfg = STATUS_CONFIG[entry.status];
                    return (
                      <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-[#1a3060]/10 flex items-center justify-center text-xs font-medium text-[#1a3060]">
                              {student.name.charAt(0)}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-800">{student.name}</div>
                              <div className="text-xs text-gray-400 font-mono">#{student.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          {editing ? (
                            <div className="flex gap-1">
                              {(['present', 'late', 'absent'] as AttendanceStatus[]).map(s => {
                                const cfg = STATUS_CONFIG[s];
                                return (
                                  <button
                                    key={s}
                                    onClick={() => setStatus(student.id, s)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${entry.status === s ? cfg.bg.replace('hover:', '') + ' ' + cfg.text + ' ring-2 ring-inset ' + (s === 'present' ? 'ring-green-400' : s === 'late' ? 'ring-amber-400' : 'ring-red-400') : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                                  >
                                    {cfg.label}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <div className={`w-2.5 h-2.5 rounded-full ${statusCfg.dot}`} />
                              <span className={`text-sm font-medium ${statusCfg.text}`}>{statusCfg.label}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          {editing && entry.status !== 'absent' ? (
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={entry.grade ?? ''}
                              onChange={e => setGrade(student.id, e.target.value)}
                              className="w-24 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]"
                              placeholder="—"
                            />
                          ) : entry.status === 'absent' ? (
                            <span className="text-sm text-red-400 italic">N/A (Absent)</span>
                          ) : (
                            <span className="text-sm font-medium text-gray-700">{entry.grade ?? <span className="text-gray-300">—</span>}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary row */}
          {session.attendance.length > 0 && (
            <div className="flex gap-4 text-xs text-gray-500">
              {(['present', 'late', 'absent'] as AttendanceStatus[]).map(s => {
                const count = session.attendance.filter(a => a.status === s).length;
                return (
                  <div key={s} className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${STATUS_CONFIG[s].dot}`} />
                    <span>{count} {STATUS_CONFIG[s].label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={handleClose} className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
              {editing && !session.submitted ? 'Save Draft & Close' : 'Close'}
            </button>
            {editing && !session.submitted && (
              <button onClick={handleSubmit} className="flex items-center gap-2 px-5 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors">
                <Lock className="w-4 h-4" /> Submit & Lock
              </button>
            )}
            {editing && session.submitted && (
              <button onClick={handleSaveEdit} className="flex items-center gap-2 px-5 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors">
                <Save className="w-4 h-4" /> Save Changes
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ScheduleGradebook() {
  const { courses, sessions } = useApp();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedSession, setSelectedSession] = useState<{ courseId: number; date: string } | null>(null);

  const weekDates = getWeekDates(weekOffset);
  const activeCourses = courses.filter(c => !c.isDeleted);

  function getCoursesForDay(date: Date): Course[] {
    const abbr = dayAbbr(date);
    return activeCourses.filter(c => c.days.includes(abbr));
  }

  function getSessionStatus(courseId: number, date: string): 'submitted' | 'draft' | 'none' {
    const s = sessions.find(s => s.id === `${courseId}-${date}`);
    if (!s) return 'none';
    return s.submitted ? 'submitted' : 'draft';
  }

  const weekLabel = `${format(weekDates[0], 'MMM d')} – ${format(weekDates[6], 'MMM d, yyyy')}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#1a3060]">Schedule & Gradebook</h2>
          <p className="text-gray-400 text-sm mt-0.5">Click any session to manage attendance and grades.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setWeekOffset(w => w - 1)} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-600">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-gray-700 min-w-40 text-center">{weekLabel}</span>
          <button onClick={() => setWeekOffset(w => w + 1)} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-600">
            <ChevronRight className="w-4 h-4" />
          </button>
          {weekOffset !== 0 && (
            <button onClick={() => setWeekOffset(0)} className="px-3 py-2 text-sm text-[#1a3060] border border-[#1a3060]/20 rounded-lg hover:bg-blue-50 transition-colors">
              Today
            </button>
          )}
        </div>
      </div>

      {/* Weekly calendar grid */}
      <div className="grid grid-cols-7 gap-3">
        {weekDates.map((date, i) => {
          const dateStr = format(date, 'yyyy-MM-dd');
          const isToday = format(new Date(), 'yyyy-MM-dd') === dateStr;
          const dayCourses = getCoursesForDay(date);

          return (
            <div key={i} className={`min-h-36 rounded-xl border ${isToday ? 'border-[#1a3060]/30 bg-blue-50/30' : 'border-gray-100 bg-white'} p-3`}>
              <div className="mb-2">
                <div className={`text-xs font-semibold ${isToday ? 'text-[#1a3060]' : 'text-gray-400'}`}>
                  {DAY_ABBR[i]}
                </div>
                <div className={`text-lg font-semibold ${isToday ? 'text-[#1a3060]' : 'text-gray-700'}`}>
                  {format(date, 'd')}
                </div>
              </div>
              <div className="space-y-1.5">
                {dayCourses.map(course => {
                  const status = getSessionStatus(course.id, dateStr);
                  return (
                    <button
                      key={course.id}
                      onClick={() => setSelectedSession({ courseId: course.id, date: dateStr })}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-all hover:scale-[1.02] ${
                        status === 'submitted'
                          ? 'bg-green-50 border border-green-100 text-green-700'
                          : status === 'draft'
                          ? 'bg-amber-50 border border-amber-100 text-amber-700'
                          : 'bg-[#1a3060]/5 border border-[#1a3060]/10 text-[#1a3060]'
                      }`}
                    >
                      <div className="font-semibold truncate">{course.name}</div>
                      <div className="text-xs opacity-70 mt-0.5">{course.time}</div>
                      {status === 'submitted' && (
                        <div className="flex items-center gap-1 mt-1 text-green-600">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Submitted</span>
                        </div>
                      )}
                      {status === 'draft' && (
                        <div className="text-amber-500 mt-1">● Draft</div>
                      )}
                    </button>
                  );
                })}
                {dayCourses.length === 0 && (
                  <div className="text-xs text-gray-200 text-center pt-3">—</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 text-xs text-gray-400">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[#1a3060]/10 border border-[#1a3060]/15" />
          <span>Not started</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-amber-100 border border-amber-200" />
          <span>Draft saved</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-green-100 border border-green-200" />
          <span>Submitted & locked</span>
        </div>
      </div>

      {/* Session Sheet Modal */}
      {selectedSession && (
        <SessionSheet
          courseId={selectedSession.courseId}
          date={selectedSession.date}
          onClose={() => setSelectedSession(null)}
        />
      )}
    </div>
  );
}
