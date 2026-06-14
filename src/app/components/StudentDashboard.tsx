import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatUZS } from './windows/CourseManagement';
import { LogOut, GraduationCap, BookOpen, Calendar, TrendingUp, Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { Session, AttendanceStatus } from '../types';
import { format } from 'date-fns';

type Tab = 'overview' | 'grades' | 'attendance';

const STATUS_DOT: Record<AttendanceStatus, { dot: string; label: string; bg: string; text: string }> = {
  present: { dot: 'bg-green-500', label: 'Present', bg: 'bg-green-50', text: 'text-green-700' },
  late: { dot: 'bg-amber-500', label: 'Late', bg: 'bg-amber-50', text: 'text-amber-700' },
  absent: { dot: 'bg-red-500', label: 'Absent', bg: 'bg-red-50', text: 'text-red-600' },
};

function AttendanceRing({ present, late, absent }: { present: number; late: number; absent: number }) {
  const total = present + late + absent;
  if (total === 0) return <div className="w-28 h-28 rounded-full border-8 border-gray-100 flex items-center justify-center text-gray-300 text-sm">N/A</div>;

  const pPct = (present / total) * 100;
  const lPct = (late / total) * 100;
  const aPct = (absent / total) * 100;

  const r = 44;
  const circ = 2 * Math.PI * r;
  const pDash = (pPct / 100) * circ;
  const lDash = (lPct / 100) * circ;
  const aDash = (aPct / 100) * circ;

  const pOffset = 0;
  const lOffset = -pDash;
  const aOffset = -(pDash + lDash);

  return (
    <div className="relative w-28 h-28">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#f3f4f6" strokeWidth="12" />
        {aPct > 0 && (
          <circle cx="50" cy="50" r={r} fill="none" stroke="#ef4444" strokeWidth="12"
            strokeDasharray={`${aDash} ${circ - aDash}`}
            strokeDashoffset={aOffset} strokeLinecap="round" />
        )}
        {lPct > 0 && (
          <circle cx="50" cy="50" r={r} fill="none" stroke="#f59e0b" strokeWidth="12"
            strokeDasharray={`${lDash} ${circ - lDash}`}
            strokeDashoffset={lOffset} strokeLinecap="round" />
        )}
        {pPct > 0 && (
          <circle cx="50" cy="50" r={r} fill="none" stroke="#22c55e" strokeWidth="12"
            strokeDasharray={`${pDash} ${circ - pDash}`}
            strokeDashoffset={pOffset} strokeLinecap="round" />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-gray-800">{Math.round(pPct + lPct)}%</span>
        <span className="text-xs text-gray-400">Attend.</span>
      </div>
    </div>
  );
}

export function StudentDashboard() {
  const { currentUser, users, courses, sessions, logout, settings, updateUser } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!currentUser) return null;

  const course = currentUser.courseId ? courses.find(c => c.id === currentUser.courseId && !c.isDeleted) : null;

  // Get all sessions for student's course
  const studentSessions = sessions
    .filter(s => s.courseId === currentUser.courseId && s.submitted)
    .sort((a, b) => a.date.localeCompare(b.date));

  const myAttendance = studentSessions.map(s => {
    const entry = s.attendance.find(a => a.studentId === currentUser.id);
    return { session: s, entry };
  }).filter(x => x.entry);

  const presentCount = myAttendance.filter(x => x.entry?.status === 'present').length;
  const lateCount = myAttendance.filter(x => x.entry?.status === 'late').length;
  const absentCount = myAttendance.filter(x => x.entry?.status === 'absent').length;
  const totalSessions = myAttendance.length;

  const gradesWithValues = myAttendance.filter(x => x.entry?.grade !== null && x.entry?.grade !== undefined);
  const gpa = gradesWithValues.length > 0
    ? (gradesWithValues.reduce((sum, x) => sum + (x.entry?.grade || 0), 0) / gradesWithValues.length).toFixed(1)
    : 'N/A';

  const attendancePct = totalSessions > 0 ? Math.round(((presentCount + lateCount) / totalSessions) * 100) : 0;

  function changePassword() {
    setPassMsg(null);
    if (oldPass !== currentUser!.password) { setPassMsg({ type: 'error', text: 'Current password is incorrect.' }); return; }
    if (newPass.length < 4) { setPassMsg({ type: 'error', text: 'New password must be at least 4 characters.' }); return; }
    if (newPass !== confirmPass) { setPassMsg({ type: 'error', text: 'Passwords do not match.' }); return; }
    updateUser(currentUser!.id, { password: newPass });
    setOldPass(''); setNewPass(''); setConfirmPass('');
    setPassMsg({ type: 'success', text: 'Password updated!' });
    setTimeout(() => setPassMsg(null), 3000);
  }

  return (
    <div className="min-h-screen bg-[#f4f4f1]">
      {/* Header */}
      <header className="bg-[#1a3060] text-white">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt="Logo" className="w-8 h-8 rounded object-cover" />
            ) : (
              <div className="w-8 h-8 rounded bg-white/20 flex items-center justify-center">
                <span className="font-bold text-sm">J</span>
              </div>
            )}
            <span className="font-semibold text-lg">{settings.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="font-medium text-sm">{currentUser.name}</div>
              <div className="text-white/50 text-xs font-mono">ID: {currentUser.id}</div>
            </div>
            <button onClick={logout} className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-4xl mx-auto px-6 flex gap-1 border-t border-white/10">
          {([
            { id: 'overview', label: 'Overview' },
            { id: 'grades', label: 'Grade History' },
            { id: 'attendance', label: 'Attendance Ledger' },
          ] as { id: Tab; label: string }[]).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3.5 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'text-white border-white'
                  : 'text-white/50 border-transparent hover:text-white/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            {/* Payment banner */}
            <div className={`rounded-xl px-5 py-4 flex items-center gap-3 ${
              currentUser.paymentStatus === 'paid'
                ? 'bg-green-50 border border-green-100'
                : 'bg-red-50 border border-red-100'
            }`}>
              {currentUser.paymentStatus === 'paid' ? (
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              )}
              <div>
                <span className={`font-semibold text-sm ${currentUser.paymentStatus === 'paid' ? 'text-green-700' : 'text-red-700'}`}>
                  Payment Status: {currentUser.paymentStatus === 'paid' ? 'Paid ✓' : 'Unpaid — Please contact admin'}
                </span>
                {course && (
                  <p className={`text-xs mt-0.5 ${currentUser.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-500'}`}>
                    Course fee: {course.paymentAmount > 0 ? formatUZS(course.paymentAmount) : 'N/A'}
                  </p>
                )}
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'GPA', value: gpa, sub: 'Average grade', color: 'text-[#1a3060]' },
                { label: 'Attendance', value: `${attendancePct}%`, sub: `${presentCount + lateCount} of ${totalSessions} sessions`, color: 'text-green-600' },
                { label: 'Sessions', value: String(totalSessions), sub: 'Completed sessions', color: 'text-gray-700' },
                { label: 'Absences', value: String(absentCount), sub: `${lateCount} late`, color: absentCount > 0 ? 'text-red-600' : 'text-gray-700' },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-5">
                  <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mt-1">{s.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{s.sub}</div>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              {/* Attendance ring */}
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-800 mb-5">Attendance Breakdown</h3>
                <div className="flex items-center gap-6">
                  <AttendanceRing present={presentCount} late={lateCount} absent={absentCount} />
                  <div className="space-y-2.5">
                    {[
                      { status: 'present' as AttendanceStatus, count: presentCount },
                      { status: 'late' as AttendanceStatus, count: lateCount },
                      { status: 'absent' as AttendanceStatus, count: absentCount },
                    ].map(({ status, count }) => {
                      const cfg = STATUS_DOT[status];
                      const pct = totalSessions > 0 ? Math.round((count / totalSessions) * 100) : 0;
                      return (
                        <div key={status} className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${cfg.dot} flex-shrink-0`} />
                          <span className="text-sm text-gray-600 min-w-14">{cfg.label}</span>
                          <span className="text-sm font-semibold text-gray-800">{count}</span>
                          <span className="text-xs text-gray-400">({pct}%)</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Course info */}
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#1a3060]" /> Current Course
                </h3>
                {course ? (
                  <div className="space-y-3">
                    <div>
                      <div className="font-semibold text-gray-900">{course.name}</div>
                    </div>
                    {[
                      { label: 'Teacher', value: course.teacherName },
                      { label: 'Schedule', value: `${course.days.join(' / ')} at ${course.time}` },
                      { label: 'Room', value: course.roomNumber },
                      { label: 'Total Sessions', value: `${course.totalSessions}` },
                    ].map(d => (
                      <div key={d.label} className="flex justify-between text-sm">
                        <span className="text-gray-400">{d.label}</span>
                        <span className="font-medium text-gray-700">{d.value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">Not enrolled in any course.</p>
                )}
              </div>
            </div>

            {/* Change Password */}
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Change Password</h3>
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { label: 'Current', value: oldPass, set: setOldPass },
                  { label: 'New Password', value: newPass, set: setNewPass },
                  { label: 'Confirm New', value: confirmPass, set: setConfirmPass },
                ].map(f => (
                  <div key={f.label}>
                    <label className="block text-xs text-gray-500 mb-1.5">{f.label}</label>
                    <input type="password" value={f.value} onChange={e => f.set(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]"
                    />
                  </div>
                ))}
              </div>
              {passMsg && (
                <div className={`mt-3 text-sm px-4 py-2.5 rounded-lg ${passMsg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{passMsg.text}</div>
              )}
              <button onClick={changePassword} className="mt-4 px-5 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors">
                Update Password
              </button>
            </div>
          </div>
        )}

        {/* Grade History Tab */}
        {activeTab === 'grades' && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-50">
              <h2 className="font-semibold text-gray-800">Grade History</h2>
              <p className="text-sm text-gray-400 mt-0.5">Your grades across all submitted sessions.</p>
            </div>
            {gradesWithValues.length === 0 ? (
              <div className="py-16 text-center text-gray-400 text-sm">No grades recorded yet.</div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {['Date', 'Lesson', 'Status', 'Grade'].map(h => (
                      <th key={h} className="text-left px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {myAttendance.map(({ session, entry }) => {
                    if (!entry) return null;
                    const cfg = STATUS_DOT[entry.status];
                    return (
                      <tr key={session.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {format(new Date(session.date + 'T00:00:00'), 'MMM d, yyyy')}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800 font-medium">
                          {session.lessonName || <span className="text-gray-300 italic">Untitled</span>}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                            <span className={`text-xs font-medium ${cfg.text}`}>{cfg.label}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {entry.grade !== null
                            ? <span className="font-semibold text-gray-800">{entry.grade}</span>
                            : <span className="text-gray-300 italic">—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {gradesWithValues.length > 0 && (
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between text-sm">
                <span className="text-gray-500">Average GPA</span>
                <span className="font-semibold text-[#1a3060]">{gpa}</span>
              </div>
            )}
          </div>
        )}

        {/* Attendance Ledger Tab */}
        {activeTab === 'attendance' && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-50">
              <h2 className="font-semibold text-gray-800">Attendance Ledger</h2>
              <p className="text-sm text-gray-400 mt-0.5">Chronological record of your attendance.</p>
            </div>
            {myAttendance.length === 0 ? (
              <div className="py-16 text-center text-gray-400 text-sm">No attendance records yet.</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {myAttendance.map(({ session, entry }) => {
                  if (!entry) return null;
                  const cfg = STATUS_DOT[entry.status];
                  return (
                    <div key={session.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                          {entry.status === 'present' && <CheckCircle className={`w-5 h-5 text-green-500`} />}
                          {entry.status === 'late' && <Clock className={`w-5 h-5 text-amber-500`} />}
                          {entry.status === 'absent' && <XCircle className={`w-5 h-5 text-red-500`} />}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-800">
                            {format(new Date(session.date + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            {session.lessonName || 'Session'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
                          {cfg.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
