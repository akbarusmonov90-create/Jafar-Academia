import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const { login, settings, users, courses, sessions } = useApp();
  const [loginStr, setLoginStr] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      const ok = login(loginStr.trim(), password);
      if (!ok) setError('Invalid credentials. Please try again.');
      setLoading(false);
    }, 300);
  }

  return (
    <div className="min-h-screen bg-[#f4f4f1] flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1a3060] flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full border border-white/30" />
          <div className="absolute top-40 left-40 w-96 h-96 rounded-full border border-white/20" />
          <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full border border-white/20" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt="Logo" className="w-10 h-10 rounded object-cover" />
            ) : (
              <div className="w-10 h-10 rounded bg-white/20 flex items-center justify-center">
                <span className="text-white font-bold text-lg">J</span>
              </div>
            )}
            <span className="text-white font-semibold text-xl tracking-tight">{settings.name}</span>
          </div>
          <div>
            <h1 className="text-white text-5xl leading-tight mb-6" style={{ fontWeight: 300, letterSpacing: '-0.02em' }}>
              Education<br />Excellence<br />Platform
            </h1>
            <p className="text-white/60 text-lg leading-relaxed max-w-sm">
              A unified space for teachers, assistants, and students to manage coursework, attendance, and academic performance.
            </p>
          </div>
        </div>
        <div className="relative z-10 grid grid-cols-3 gap-6">
          {[
            { label: 'Students', value: String(users.filter(u => u.role === 'student' && !u.isDeleted).length) },
            { label: 'Courses', value: String(courses.filter(c => !c.isDeleted).length) },
            { label: 'Sessions', value: String(sessions.filter(s => s.submitted).length) },
          ].map(stat => (
            <div key={stat.label}>
              <div className="text-white text-2xl font-semibold mb-1">{stat.value}</div>
              <div className="text-white/50 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt="Logo" className="w-8 h-8 rounded object-cover" />
            ) : (
              <div className="w-8 h-8 rounded bg-[#1a3060] flex items-center justify-center">
                <span className="text-white font-bold">J</span>
              </div>
            )}
            <span className="font-semibold text-[#1a3060] text-lg">{settings.name}</span>
          </div>

          <h2 className="text-[#1a3060] mb-1" style={{ fontWeight: 600 }}>Welcome back</h2>
          <p className="text-gray-500 text-sm mb-8">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">Username / ID</label>
              <input
                type="text"
                value={loginStr}
                onChange={e => setLoginStr(e.target.value)}
                placeholder="Username or student ID"
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060] transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060] transition-all"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1a3060] text-white py-2.5 rounded-lg font-medium hover:bg-[#1a3060]/90 transition-colors disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <div className="space-y-2 text-xs text-gray-400">
              <p><strong className="text-gray-500">Students:</strong> enter your student number as username (e.g. <span className="font-mono">5</span>)</p>
              <p><strong className="text-gray-500">Assistants:</strong> enter your ID login (e.g. <span className="font-mono">ID2</span>)</p>
              <p><strong className="text-gray-500">Admin:</strong> <span className="font-mono">admin</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
