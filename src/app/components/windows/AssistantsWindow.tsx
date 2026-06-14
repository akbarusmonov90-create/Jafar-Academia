import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AppUser } from '../../types';
import {
  UserPlus, Pencil, Trash2, Check, X, Eye, EyeOff, KeyRound,
  AlertCircle, BookOpen
} from 'lucide-react';
import { formatUZS } from './CourseManagement';

function AssistantRow({ user }: { user: AppUser }) {
  const { updateUser, deleteUser, courses, sessions } = useApp();
  const [editingName, setEditingName] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editingLogin, setEditingLogin] = useState(false);
  const [editLogin, setEditLogin] = useState(user.login);
  const [showPass, setShowPass] = useState(false);
  const [editingPass, setEditingPass] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [error, setError] = useState('');

  // Courses where this half-teacher is the teacher
  const taughtCourses = courses.filter(c => !c.isDeleted && c.teacherLogin === user.login);

  // Calculate total salary for this teacher
  function calcMonthlySalary(): string {
    if (taughtCourses.length === 0) return '—';
    let total = 0;
    taughtCourses.forEach(c => {
      const perStudent = (c.paymentAmount * c.salaryPercent) / 100;
      total += perStudent * c.studentIds.length;
    });
    return total > 0 ? formatUZS(Math.round(total)) : '—';
  }

  function saveName() {
    if (editName.trim()) updateUser(user.id, { name: editName.trim() });
    setEditingName(false);
  }

  function saveLogin() {
    setError('');
    if (!editLogin.trim()) { setError('Login cannot be empty.'); return; }
    try {
      updateUser(user.id, { login: editLogin.trim() });
      setEditingLogin(false);
    } catch (e: any) {
      setError(e.message || 'Login already taken.');
    }
  }

  function savePass() {
    if (newPass.length < 4) { setError('Password must be at least 4 characters.'); return; }
    updateUser(user.id, { password: newPass });
    setNewPass(''); setEditingPass(false); setError('');
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          {/* Avatar + info */}
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <span className="text-indigo-700 font-bold text-lg">{user.name.charAt(0)}</span>
            </div>
            <div className="space-y-2">
              {/* Name */}
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input value={editName} onChange={e => setEditName(e.target.value)}
                    className="px-2 py-1 border border-indigo-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 min-w-40"
                    autoFocus onKeyDown={e => { if (e.key === 'Enter') saveName(); if (e.key === 'Escape') setEditingName(false); }} />
                  <button onClick={saveName} className="text-green-600 hover:text-green-700"><Check className="w-4 h-4" /></button>
                  <button onClick={() => setEditingName(false)} className="text-gray-400"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <button onClick={() => { setEditingName(true); setEditName(user.name); }}
                  className="group flex items-center gap-2 hover:text-indigo-700 transition-colors">
                  <span className="font-semibold text-gray-800 text-base">{user.name}</span>
                  <Pencil className="w-3.5 h-3.5 text-gray-300 group-hover:text-indigo-400" />
                </button>
              )}

              {/* Login */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 w-12 flex-shrink-0">Login:</span>
                {editingLogin ? (
                  <div className="flex items-center gap-1.5">
                    <input value={editLogin} onChange={e => setEditLogin(e.target.value)}
                      className="px-2 py-1 border border-indigo-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-300 w-32 font-mono"
                      autoFocus onKeyDown={e => { if (e.key === 'Enter') saveLogin(); if (e.key === 'Escape') setEditingLogin(false); }} />
                    <button onClick={saveLogin} className="text-green-600"><Check className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setEditingLogin(false)} className="text-gray-400"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ) : (
                  <button onClick={() => { setEditingLogin(true); setEditLogin(user.login); }}
                    className="group flex items-center gap-1.5">
                    <span className="text-sm font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">{user.login}</span>
                    <Pencil className="w-3 h-3 text-gray-300 group-hover:text-indigo-400" />
                  </button>
                )}
              </div>

              {/* Password */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 w-12 flex-shrink-0">Pass:</span>
                {editingPass ? (
                  <div className="flex items-center gap-1.5">
                    <input type="text" value={newPass} onChange={e => setNewPass(e.target.value)}
                      placeholder="New password" autoFocus
                      className="px-2 py-1 border border-indigo-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-300 w-32"
                      onKeyDown={e => { if (e.key === 'Enter') savePass(); if (e.key === 'Escape') setEditingPass(false); }} />
                    <button onClick={savePass} className="text-green-600"><Check className="w-3.5 h-3.5" /></button>
                    <button onClick={() => { setEditingPass(false); setNewPass(''); setError(''); }} className="text-gray-400"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-mono text-gray-600 bg-gray-50 px-2 py-0.5 rounded border border-gray-200 min-w-20 select-all">
                      {showPass ? user.password : '••••••••'}
                    </span>
                    <button onClick={() => setShowPass(v => !v)} className="text-gray-400 hover:text-gray-600 transition-colors">
                      {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => setEditingPass(true)} className="text-indigo-400 hover:text-indigo-600 transition-colors">
                      <KeyRound className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {error}
                </p>
              )}
            </div>
          </div>

          {/* Delete */}
          <button
            onClick={() => { if (confirm(`Remove assistant "${user.name}"?`)) deleteUser(user.id); }}
            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
            title="Delete assistant"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Taught courses + salary summary */}
        {taughtCourses.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-50">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Teaching</p>
            <div className="space-y-2">
              {taughtCourses.map(c => {
                const perStudent = (c.paymentAmount * c.salaryPercent) / 100;
                const totalEarning = perStudent * c.studentIds.length;
                return (
                  <div key={c.id} className="flex items-center justify-between bg-indigo-50/50 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="text-sm text-gray-700 font-medium">{c.name}</span>
                      <span className="text-xs text-indigo-600 bg-indigo-100 px-1.5 py-0.5 rounded-full">{c.salaryPercent}%</span>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">
                        {c.studentIds.length} student{c.studentIds.length !== 1 ? 's' : ''}
                      </div>
                      {totalEarning > 0 && (
                        <div className="text-xs font-semibold text-indigo-700">{formatUZS(Math.round(totalEarning))}/cycle</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-gray-400">Estimated total salary</span>
              <span className="font-semibold text-indigo-700">{calcMonthlySalary()}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AssistantsWindow() {
  const { users, addHalfTeacher } = useApp();
  const assistants = users.filter(u => u.role === 'half-teacher' && !u.isDeleted);

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Name is required.'); return; }
    if (!login.trim()) { setError('Login is required.'); return; }
    if (login.trim().includes(' ')) { setError('Login cannot contain spaces.'); return; }
    if (password.length < 4) { setError('Password must be at least 4 characters.'); return; }
    try {
      addHalfTeacher(name.trim(), login.trim(), password);
      setName(''); setLogin(''); setPassword('');
      setShowAdd(false);
    } catch (err: any) {
      setError(err.message || 'Failed to add assistant.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#1a3060]">Assistants</h2>
          <p className="text-gray-400 text-sm mt-0.5">
            {assistants.length} half-teacher{assistants.length !== 1 ? 's' : ''} · Custom login credentials
          </p>
        </div>
        <button
          onClick={() => setShowAdd(v => !v)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors"
        >
          <UserPlus className="w-4 h-4" /> Add Assistant
        </button>
      </div>

      {/* Add Form */}
      {showAdd && (
        <div className="bg-white rounded-xl border border-indigo-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-1">New Assistant</h3>
          <p className="text-xs text-gray-400 mb-4">
            Set a custom login name. The assistant will sign in with this login and their password.
            No sequential ID is assigned.
          </p>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Full Name *</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                placeholder="e.g. Yasmin Khalil"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Login (Username) *</label>
              <input
                value={login}
                onChange={e => setLogin(e.target.value.toLowerCase().replace(/\s/g, ''))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                placeholder="e.g. yasmin or teacher2"
              />
              <p className="text-xs text-gray-400 mt-1">No spaces. Any format you choose.</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Password *</label>
              <input
                type="text"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                placeholder="Min. 4 characters"
              />
            </div>
            {error && (
              <div className="sm:col-span-3 flex items-center gap-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}
            <div className="sm:col-span-3 flex gap-2">
              <button type="submit" className="px-5 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors">
                Create Assistant
              </button>
              <button type="button" onClick={() => { setShowAdd(false); setError(''); }}
                className="px-5 py-2.5 border border-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assistant list */}
      {assistants.length === 0 && !showAdd ? (
        <div className="bg-white rounded-xl border border-gray-100 py-20 flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center">
            <UserPlus className="w-7 h-7 text-indigo-300" />
          </div>
          <p className="text-gray-400 text-sm">No assistants yet. Add your first half-teacher above.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {assistants.map(u => <AssistantRow key={u.id} user={u} />)}
        </div>
      )}
    </div>
  );
}
