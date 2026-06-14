import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  UserPlus, Pencil, Trash2, Check, X,
  ToggleLeft, ToggleRight, Eye, EyeOff, KeyRound
} from 'lucide-react';
import { AppUser } from '../../types';

function useStudentMetrics(userId: number) {
  const { sessions } = useApp();
  const studentSessions = sessions.filter(s =>
    s.submitted && s.attendance.some(a => a.studentId === userId)
  );
  const total = studentSessions.length;
  if (total === 0) return { gpa: 'N/A', attendance: 'N/A' };

  let present = 0, late = 0;
  const grades: number[] = [];
  for (const s of studentSessions) {
    const e = s.attendance.find(a => a.studentId === userId);
    if (!e) continue;
    if (e.status === 'present') present++;
    else if (e.status === 'late') late++;
    if (e.grade !== null && e.grade !== undefined) grades.push(e.grade);
  }
  const pct = Math.round(((present + late) / total) * 100);
  const gpa = grades.length > 0
    ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1)
    : 'N/A';
  return { gpa, attendance: `${pct}%` };
}

function PasswordCell({ user }: { user: AppUser }) {
  const { updateUser } = useApp();
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [err, setErr] = useState('');

  function save() {
    if (newPass.trim().length < 4) { setErr('Min 4 chars'); return; }
    updateUser(user.id, { password: newPass.trim() });
    setNewPass(''); setEditing(false); setErr(''); setVisible(false);
  }

  if (editing) return (
    <div className="flex items-center gap-1.5">
      <input type="text" value={newPass} onChange={e => setNewPass(e.target.value)}
        placeholder="New password" autoFocus
        className="w-28 px-2 py-1 border border-indigo-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-300"
        onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { setEditing(false); setErr(''); } }} />
      <button onClick={save} className="text-green-600"><Check className="w-3.5 h-3.5" /></button>
      <button onClick={() => { setEditing(false); setErr(''); }} className="text-gray-400"><X className="w-3.5 h-3.5" /></button>
      {err && <span className="text-xs text-red-500">{err}</span>}
    </div>
  );

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs font-mono text-gray-600 bg-gray-50 px-2 py-1 rounded border border-gray-200 min-w-20 select-all">
        {visible ? user.password : '••••••••'}
      </span>
      <button onClick={() => setVisible(v => !v)} className="p-1 text-gray-400 hover:text-gray-600">
        {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
      </button>
      <button onClick={() => setEditing(true)} className="p-1 text-indigo-400 hover:text-indigo-600" title="Reset password">
        <KeyRound className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function StudentRow({ u }: { u: AppUser }) {
  const { courses, updateUser, deleteUser, currentUser } = useApp();
  const { gpa, attendance } = useStudentMetrics(u.id);
  const isAdmin = currentUser?.role === 'admin';
  const [editingName, setEditingName] = useState(false);
  const [editName, setEditName] = useState(u.name);

  function getCourse() {
    if (!u.courseId) return <span className="text-gray-300 italic text-xs">Unassigned</span>;
    const c = courses.find(c => c.id === u.courseId);
    return c ? <span className="text-gray-700 text-sm">{c.name}</span> : <span className="text-gray-300 text-xs">—</span>;
  }

  const attColor = attendance === 'N/A' ? 'text-gray-300' :
    parseInt(attendance) >= 80 ? 'text-green-600' :
    parseInt(attendance) >= 60 ? 'text-amber-600' : 'text-red-600';
  const gpaColor = gpa === 'N/A' ? 'text-gray-300' :
    parseFloat(gpa) >= 70 ? 'text-green-600' :
    parseFloat(gpa) >= 50 ? 'text-amber-600' : 'text-red-600';

  return (
    <tr className="hover:bg-gray-50/60 transition-colors border-b border-gray-50 last:border-0">
      <td className="px-4 py-3.5 whitespace-nowrap">
        <span className="text-xs font-mono bg-gray-100 text-gray-500 px-2 py-1 rounded-md">{u.id}</span>
      </td>
      <td className="px-4 py-3.5 whitespace-nowrap">
        {editingName ? (
          <div className="flex items-center gap-1.5">
            <input value={editName} onChange={e => setEditName(e.target.value)}
              className="px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 min-w-32"
              autoFocus
              onKeyDown={e => {
                if (e.key === 'Enter') { if (editName.trim()) updateUser(u.id, { name: editName.trim() }); setEditingName(false); }
                if (e.key === 'Escape') setEditingName(false);
              }} />
            <button onClick={() => { if (editName.trim()) updateUser(u.id, { name: editName.trim() }); setEditingName(false); }} className="text-green-600"><Check className="w-3.5 h-3.5" /></button>
            <button onClick={() => setEditingName(false)} className="text-gray-400"><X className="w-3.5 h-3.5" /></button>
          </div>
        ) : (
          <span className="text-sm font-medium text-gray-800">{u.name}</span>
        )}
      </td>
      <td className="px-4 py-3.5 text-xs font-mono text-gray-400 whitespace-nowrap">{u.login}</td>
      {isAdmin && (
        <td className="px-4 py-3.5 whitespace-nowrap"><PasswordCell user={u} /></td>
      )}
      <td className="px-4 py-3.5 whitespace-nowrap">{getCourse()}</td>
      <td className="px-4 py-3.5 whitespace-nowrap">
        <span className={`text-sm font-semibold ${attColor}`}>{attendance}</span>
      </td>
      <td className="px-4 py-3.5 whitespace-nowrap">
        <span className={`text-sm font-semibold ${gpaColor}`}>{gpa}</span>
      </td>
      <td className="px-4 py-3.5 whitespace-nowrap">
        <button onClick={() => updateUser(u.id, { paymentStatus: u.paymentStatus === 'paid' ? 'unpaid' : 'paid' })}
          className="flex items-center gap-1.5 transition-colors">
          {u.paymentStatus === 'paid'
            ? <><ToggleRight className="w-5 h-5 text-green-500" /><span className="text-xs font-medium text-green-600">Paid</span></>
            : <><ToggleLeft className="w-5 h-5 text-red-400" /><span className="text-xs font-medium text-red-500">Unpaid</span></>}
        </button>
      </td>
      <td className="px-4 py-3.5 whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          <button onClick={() => { setEditingName(true); setEditName(u.name); }}
            className="p-1.5 text-gray-400 hover:text-[#1a3060] hover:bg-blue-50 rounded-md transition-colors" title="Edit name">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          {isAdmin && (
            <button onClick={() => { if (confirm(`Move "${u.name}" to trash?`)) deleteUser(u.id); }}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Delete">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

export function StudentManagement() {
  const { users, currentUser, addStudent, nextStudentId } = useApp();
  const isAdmin = currentUser?.role === 'admin';

  // Students only — half-teachers managed in Assistants window
  const activeStudents = users.filter(u => !u.isDeleted && u.role === 'student');

  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPass, setNewPass] = useState('');
  const [addError, setAddError] = useState('');

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAddError('');
    if (!newName.trim()) { setAddError('Name is required.'); return; }
    if (newPass.length < 4) { setAddError('Password must be at least 4 characters.'); return; }
    addStudent(newName.trim(), newPass);
    setNewName(''); setNewPass('');
    setShowAdd(false);
  }

  const headerCols = isAdmin
    ? ['ID', 'Name', 'Login', 'Password', 'Course', 'Attendance', 'GPA', 'Payment', 'Actions']
    : ['ID', 'Name', 'Login', 'Course', 'Attendance', 'GPA', 'Payment', 'Actions'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#1a3060]">Students</h2>
          <p className="text-gray-400 text-sm mt-0.5">{activeStudents.length} active student{activeStudents.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowAdd(v => !v)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors">
            <UserPlus className="w-4 h-4" /> Add Student
          </button>
        )}
      </div>

      {showAdd && isAdmin && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-1">New Student</h3>
          <p className="text-xs text-gray-400 mb-4">
            Login is auto-assigned as their sequential ID number.
            Next ID: <span className="font-mono font-bold text-[#1a3060]">#{nextStudentId}</span> → login: <span className="font-mono font-bold text-[#1a3060]">{nextStudentId}</span>
          </p>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Full Name *</label>
              <input value={newName} onChange={e => setNewName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]"
                placeholder="e.g. Ahmad Karimov" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Initial Password *</label>
              <input type="text" value={newPass} onChange={e => setNewPass(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]"
                placeholder="Min. 4 characters" />
            </div>
            {addError && <p className="sm:col-span-2 text-red-600 text-sm">{addError}</p>}
            <div className="sm:col-span-2 flex gap-2">
              <button type="submit" className="px-5 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors">
                Create Student
              </button>
              <button type="button" onClick={() => { setShowAdd(false); setAddError(''); }}
                className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                {headerCols.map(h => (
                  <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">
                    {h === 'Password' ? <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> Password</span> : h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeStudents.length === 0 && (
                <tr>
                  <td colSpan={headerCols.length} className="text-center py-16 text-gray-400 text-sm">
                    <UserPlus className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                    No students yet. Add your first student above.
                  </td>
                </tr>
              )}
              {activeStudents.map(u => <StudentRow key={u.id} u={u} />)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
