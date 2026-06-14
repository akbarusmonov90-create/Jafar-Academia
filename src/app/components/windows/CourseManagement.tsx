import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Pencil, Trash2, UserPlus, UserMinus, X, ChevronDown, ChevronUp, BookOpen, Percent } from 'lucide-react';
import { Course } from '../../types';

const DAY_OPTIONS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function formatUZS(amount: number): string {
  return `${amount.toLocaleString('en-US')} UZS`;
}

function CourseForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<Course>;
  onSave: (data: Omit<Course, 'id' | 'studentIds' | 'isDeleted'>) => void;
  onCancel: () => void;
}) {
  const { users } = useApp();

  const adminUser = users.find(u => u.role === 'admin');
  const halfTeachers = users.filter(u => u.role === 'half-teacher' && !u.isDeleted);
  const teacherOptions = [
    ...(adminUser ? [{ name: adminUser.name, login: adminUser.login, isHalfTeacher: false }] : []),
    ...halfTeachers.map(u => ({ name: u.name, login: u.login, isHalfTeacher: true })),
  ];

  const [name, setName] = useState(initial?.name || '');
  const [selectedLogin, setSelectedLogin] = useState<string>(initial?.teacherLogin || adminUser?.login || '');
  const [totalSessions, setTotalSessions] = useState(String(initial?.totalSessions || 20));
  const [days, setDays] = useState<string[]>(initial?.days || []);
  const [time, setTime] = useState(initial?.time || '');
  const [paymentAmount, setPaymentAmount] = useState(String(initial?.paymentAmount || ''));
  const [salaryPercent, setSalaryPercent] = useState(String(initial?.salaryPercent || 0));
  const [roomNumber, setRoomNumber] = useState(initial?.roomNumber || '');
  const [error, setError] = useState('');

  const selectedTeacher = teacherOptions.find(t => t.login === selectedLogin);
  const isHalfTeacher = selectedTeacher?.isHalfTeacher ?? false;

  function toggleDay(d: string) {
    setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError('Course name is required.'); return; }
    if (!selectedLogin) { setError('Please select a teacher.'); return; }
    if (days.length === 0) { setError('Select at least one day.'); return; }
    if (!time.trim()) { setError('Time is required.'); return; }
    const pct = parseFloat(salaryPercent) || 0;
    if (isHalfTeacher && (pct < 0 || pct > 100)) { setError('Salary % must be between 0 and 100.'); return; }

    onSave({
      name: name.trim(),
      teacherName: selectedTeacher?.name || '',
      teacherLogin: selectedLogin,
      salaryPercent: isHalfTeacher ? pct : 0,
      totalSessions: parseInt(totalSessions) || 20,
      days,
      time: time.trim(),
      paymentAmount: parseFloat(paymentAmount) || 0,
      roomNumber: roomNumber.trim(),
    });
  }

  const fee = parseFloat(paymentAmount) || 0;
  const pct = parseFloat(salaryPercent) || 0;
  const salaryPerStudent = isHalfTeacher && fee > 0 ? (fee * pct) / 100 : 0;

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5">Course Name *</label>
        <input value={name} onChange={e => setName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]"
          placeholder="e.g. Arabic Language" />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5">Teacher *</label>
        <select value={selectedLogin} onChange={e => { setSelectedLogin(e.target.value); setSalaryPercent('0'); }}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]">
          <option value="">Select teacher...</option>
          {teacherOptions.map(t => (
            <option key={t.login} value={t.login}>
              {t.name}{t.isHalfTeacher ? ` (${t.login})` : ' — Admin'}
            </option>
          ))}
        </select>
      </div>

      {/* Salary % — only when half-teacher selected */}
      {isHalfTeacher && (
        <div className="sm:col-span-2">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Percent className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <label className="block text-sm font-semibold text-indigo-800 mb-1">
                  Teacher Salary — % of Course Fee
                </label>
                <p className="text-xs text-indigo-600 mb-3">
                  Enter what percentage of each student's course fee goes to <strong>{selectedTeacher?.name}</strong> as salary.
                </p>
                <div className="flex items-center gap-3">
                  <div className="relative w-32">
                    <input
                      type="number" min="0" max="100" step="1"
                      value={salaryPercent}
                      onChange={e => setSalaryPercent(e.target.value)}
                      className="w-full px-3 py-2 pr-8 border border-indigo-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300 font-semibold text-indigo-900"
                      placeholder="e.g. 30"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 font-bold text-sm pointer-events-none">%</span>
                  </div>
                  {fee > 0 && pct > 0 && (
                    <div className="flex-1 text-sm text-indigo-700">
                      <span className="font-semibold">{formatUZS(Math.round(salaryPerStudent))}</span>
                      <span className="text-indigo-500"> per student</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5">Total Sessions *</label>
        <input type="number" min="1" value={totalSessions} onChange={e => setTotalSessions(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]" />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5">Time *</label>
        <input value={time} onChange={e => setTime(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]"
          placeholder="e.g. 4:00 PM" />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5">Course Fee (UZS)</label>
        <div className="relative">
          <input type="number" min="0" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)}
            className="w-full px-3 py-2 pr-14 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]"
            placeholder="e.g. 1200000" />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium pointer-events-none">UZS</span>
        </div>
        {fee > 0 && <p className="text-xs text-gray-400 mt-1">{formatUZS(fee)}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5">Room Number</label>
        <input value={roomNumber} onChange={e => setRoomNumber(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]"
          placeholder="e.g. A1" />
      </div>

      <div className="sm:col-span-2">
        <label className="block text-xs font-medium text-gray-500 mb-2">Days *</label>
        <div className="flex flex-wrap gap-2">
          {DAY_OPTIONS.map(d => (
            <button type="button" key={d} onClick={() => toggleDay(d)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${days.includes(d) ? 'bg-[#1a3060] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {d}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="sm:col-span-2 text-red-600 text-sm">{error}</p>}

      <div className="sm:col-span-2 flex gap-2">
        <button type="submit" className="px-5 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors">Save Course</button>
        <button type="button" onClick={onCancel} className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors">Cancel</button>
      </div>
    </form>
  );
}

function CourseCard({ course }: { course: Course }) {
  const { users, currentUser, addStudentToCourse, removeStudentFromCourse, updateCourse, deleteCourse } = useApp();
  const isAdmin = currentUser?.role === 'admin';
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  const enrolledStudents = users.filter(u => course.studentIds.includes(u.id) && !u.isDeleted);
  const availableStudents = users.filter(u => u.role === 'student' && !u.isDeleted && u.courseId === null);

  const isHalfTeacherCourse = course.salaryPercent > 0;
  const totalSalary = isHalfTeacherCourse
    ? Math.round((course.paymentAmount * course.salaryPercent / 100) * enrolledStudents.length)
    : 0;

  function handleEnroll() {
    if (!selectedStudentId) return;
    addStudentToCourse(parseInt(selectedStudentId), course.id);
    setSelectedStudentId('');
  }

  if (editing && isAdmin) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Edit: {course.name}</h3>
          <button onClick={() => setEditing(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <CourseForm initial={course} onSave={(data) => { updateCourse(course.id, data); setEditing(false); }} onCancel={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#1a3060]/8 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-[#1a3060]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-gray-800">{course.name}</h3>
              <p className="text-sm text-gray-400 mt-0.5">
                {course.teacherName}
                {isHalfTeacherCourse && (
                  <span className="ml-2 text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-medium">
                    {course.salaryPercent}% salary
                  </span>
                )}
                {course.roomNumber && ` · Room ${course.roomNumber}`}
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-gray-500">
                <span>{course.days.join(' / ')} · {course.time}</span>
                <span>·</span>
                <span>{course.totalSessions} sessions</span>
                {course.paymentAmount > 0 && (
                  <><span>·</span><span className="font-medium text-[#1a3060]">{formatUZS(course.paymentAmount)}/student</span></>
                )}
              </div>
              {isHalfTeacherCourse && totalSalary > 0 && (
                <div className="mt-2 text-xs text-indigo-600 bg-indigo-50 inline-flex items-center gap-1 px-2 py-1 rounded-lg">
                  <Percent className="w-3 h-3" />
                  Teacher earns {formatUZS(totalSalary)} total ({enrolledStudents.length} students × {formatUZS(Math.round(course.paymentAmount * course.salaryPercent / 100))})
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isAdmin && (
              <>
                <button onClick={() => setEditing(true)} className="p-1.5 text-gray-400 hover:text-[#1a3060] hover:bg-blue-50 rounded-md transition-colors"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => { if (confirm(`Archive "${course.name}"?`)) deleteCourse(course.id); }} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 className="w-4 h-4" /></button>
              </>
            )}
            <button onClick={() => setExpanded(v => !v)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-md transition-colors">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3">
          <div className="flex -space-x-1.5">
            {enrolledStudents.slice(0, 6).map(s => (
              <div key={s.id} className="w-6 h-6 rounded-full bg-[#1a3060] flex items-center justify-center text-white text-xs border-2 border-white font-medium">
                {s.name.charAt(0)}
              </div>
            ))}
            {enrolledStudents.length > 6 && (
              <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs border-2 border-white">
                +{enrolledStudents.length - 6}
              </div>
            )}
          </div>
          <span className="text-xs text-gray-400">{enrolledStudents.length} student{enrolledStudents.length !== 1 ? 's' : ''} enrolled</span>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-50 p-5 bg-gray-50/30">
          <h4 className="text-sm font-semibold text-gray-600 mb-3">Course Roster</h4>
          <div className="space-y-2 mb-4">
            {enrolledStudents.length === 0 && <p className="text-sm text-gray-400 italic">No students enrolled yet.</p>}
            {enrolledStudents.map(s => (
              <div key={s.id} className="flex items-center justify-between bg-white rounded-lg px-4 py-2.5 border border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 font-mono">#{s.id}</span>
                  <span className="text-sm text-gray-800 font-medium">{s.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.paymentStatus === 'paid' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                    {s.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                  </span>
                </div>
                <button
                  onClick={() => { if (confirm(`Remove ${s.name} from ${course.name}?`)) removeStudentFromCourse(s.id, course.id); }}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                >
                  <UserMinus className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <select value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]">
              <option value="">Enroll a student...</option>
              {availableStudents.map(s => (
                <option key={s.id} value={s.id}>#{s.id} — {s.name}</option>
              ))}
            </select>
            <button onClick={handleEnroll} disabled={!selectedStudentId}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors disabled:opacity-40">
              <UserPlus className="w-4 h-4" /> Enroll
            </button>
          </div>
          {availableStudents.length === 0 && (
            <p className="text-xs text-gray-400 mt-2">All active students are already enrolled in a course.</p>
          )}
        </div>
      )}
    </div>
  );
}

export function CourseManagement() {
  const { courses, currentUser, addCourse } = useApp();
  const isAdmin = currentUser?.role === 'admin';
  const activeCourses = courses.filter(c => !c.isDeleted);
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#1a3060]">Courses</h2>
          <p className="text-gray-400 text-sm mt-0.5">{activeCourses.length} active course{activeCourses.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowAdd(v => !v)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors">
            <Plus className="w-4 h-4" /> New Course
          </button>
        )}
      </div>

      {showAdd && isAdmin && (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">New Course</h3>
          <CourseForm onSave={(data) => { addCourse(data); setShowAdd(false); }} onCancel={() => setShowAdd(false)} />
        </div>
      )}

      <div className="space-y-4">
        {activeCourses.length === 0 && !showAdd && (
          <div className="bg-white rounded-xl border border-gray-100 py-20 flex flex-col items-center gap-3">
            <BookOpen className="w-10 h-10 text-gray-200" />
            <p className="text-gray-400 text-sm">No courses yet. Create your first course above.</p>
          </div>
        )}
        {activeCourses.map(c => <CourseCard key={c.id} course={c} />)}
      </div>
    </div>
  );
}
