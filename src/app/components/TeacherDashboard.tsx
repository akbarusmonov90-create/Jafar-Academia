import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProfileSettings } from './windows/ProfileSettings';
import { StudentManagement } from './windows/StudentManagement';
import { AssistantsWindow } from './windows/AssistantsWindow';
import { CourseManagement } from './windows/CourseManagement';
import { TrashBin } from './windows/TrashBin';
import { ScheduleGradebook } from './windows/ScheduleGradebook';
import {
  Settings, Users, BookOpen, Trash2, Calendar, LogOut,
  ChevronRight, Menu, KeyRound, X as XIcon, GraduationCap,
  UserCog
} from 'lucide-react';

type Window = 'profile' | 'students' | 'assistants' | 'courses' | 'trash' | 'schedule';

const NAV_ITEMS: {
  id: Window;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}[] = [
  { id: 'schedule',   label: 'Schedule & Grades', icon: Calendar },
  { id: 'students',   label: 'Students',           icon: GraduationCap },
  { id: 'assistants', label: 'Assistants',         icon: UserCog, adminOnly: true },
  { id: 'courses',    label: 'Courses',            icon: BookOpen },
  { id: 'trash',      label: 'Trash Bin',          icon: Trash2 },
  { id: 'profile',    label: 'Settings',           icon: Settings, adminOnly: true },
];

function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const { currentUser, updateUser } = useApp();
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!currentUser) return;
    if (oldPass !== currentUser.password) { setMsg({ type: 'error', text: 'Current password is incorrect.' }); return; }
    if (newPass.length < 4) { setMsg({ type: 'error', text: 'New password must be at least 4 characters.' }); return; }
    if (newPass !== confirmPass) { setMsg({ type: 'error', text: 'Passwords do not match.' }); return; }
    updateUser(currentUser.id, { password: newPass });
    setMsg({ type: 'success', text: 'Password updated!' });
    setTimeout(() => onClose(), 1200);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-800">Change Password</h3>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <XIcon className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          {[
            { label: 'Current Password', value: oldPass, set: setOldPass },
            { label: 'New Password', value: newPass, set: setNewPass },
            { label: 'Confirm New Password', value: confirmPass, set: setConfirmPass },
          ].map(f => (
            <div key={f.label}>
              <label className="block text-xs text-gray-500 mb-1">{f.label}</label>
              <input type="password" value={f.value} onChange={e => f.set(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060]" required />
            </div>
          ))}
          {msg && (
            <div className={`text-sm px-3 py-2.5 rounded-lg ${msg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {msg.text}
            </div>
          )}
          <button type="submit" className="w-full py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors mt-2">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}

export function TeacherDashboard() {
  const { currentUser, logout, settings } = useApp();
  const isAdmin = currentUser?.role === 'admin';
  const [activeWindow, setActiveWindow] = useState<Window>('schedule');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showChangePass, setShowChangePass] = useState(false);

  const visibleItems = NAV_ITEMS.filter(item => !item.adminOnly || isAdmin);

  function renderWindow() {
    switch (activeWindow) {
      case 'profile':     return <ProfileSettings />;
      case 'students':    return <StudentManagement />;
      case 'assistants':  return <AssistantsWindow />;
      case 'courses':     return <CourseManagement />;
      case 'trash':       return <TrashBin />;
      case 'schedule':    return <ScheduleGradebook />;
    }
  }

  const activeLabel = visibleItems.find(i => i.id === activeWindow)?.label || '';

  return (
    <div className="flex h-screen bg-[#f4f4f1] overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full z-50 w-64 bg-[#1a3060] flex flex-col transition-transform duration-300
        lg:relative lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt="Logo" className="w-8 h-8 rounded object-cover" />
            ) : (
              <div className="w-8 h-8 rounded bg-white/20 flex items-center justify-center">
                <span className="text-white font-bold text-sm">J</span>
              </div>
            )}
            <div>
              <div className="text-white font-semibold text-sm leading-tight">{settings.name}</div>
              <div className={`text-xs mt-0.5 ${isAdmin ? 'text-amber-300' : 'text-indigo-300'}`}>
                {isAdmin ? 'Administrator' : 'Half-Teacher'}
              </div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div className="px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-white text-sm font-semibold">{currentUser?.name.charAt(0)}</span>
            </div>
            <div>
              <div className="text-white text-sm font-medium truncate max-w-32">{currentUser?.name}</div>
              <div className="text-white/50 text-xs font-mono">{currentUser?.login}</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {visibleItems.map(item => {
            const Icon = item.icon;
            const active = activeWindow === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveWindow(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                  active ? 'bg-white/15 text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm font-medium flex-1">{item.label}</span>
                {active && <ChevronRight className="w-3.5 h-3.5 text-white/40" />}
              </button>
            );
          })}
        </nav>

        {/* Account */}
        <div className="p-4 border-t border-white/10 space-y-1">
          {!isAdmin && (
            <button
              onClick={() => setShowChangePass(true)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:bg-white/10 hover:text-white transition-colors text-sm font-medium"
            >
              <KeyRound className="w-4 h-4" /> Change Password
            </button>
          )}
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:bg-white/10 hover:text-white transition-colors text-sm font-medium"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-semibold text-gray-900">{activeLabel}</h1>
              <p className="text-xs text-gray-400 mt-0.5">{settings.name}</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-xs text-green-700 font-medium">{currentUser?.name}</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          {renderWindow()}
        </div>
      </main>

      {showChangePass && <ChangePasswordModal onClose={() => setShowChangePass(false)} />}
    </div>
  );
}
