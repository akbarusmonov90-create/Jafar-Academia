import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Upload, Save } from 'lucide-react';

export function ProfileSettings() {
  const { settings, updateSettings, currentUser, updateUser } = useApp();
  const [academyName, setAcademyName] = useState(settings.name);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [nameMsg, setNameMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function saveSettings() {
    updateSettings({ name: academyName });
    setNameMsg({ type: 'success', text: 'Academy settings saved.' });
    setTimeout(() => setNameMsg(null), 3000);
  }

  function changePassword() {
    setPassMsg(null);
    if (!currentUser) return;
    if (oldPass !== currentUser.password) {
      setPassMsg({ type: 'error', text: 'Current password is incorrect.' });
      return;
    }
    if (newPass.length < 6) {
      setPassMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPass !== confirmPass) {
      setPassMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    updateUser(currentUser.id, { password: newPass });
    setOldPass(''); setNewPass(''); setConfirmPass('');
    setPassMsg({ type: 'success', text: 'Password updated successfully.' });
    setTimeout(() => setPassMsg(null), 3000);
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      updateSettings({ logoUrl: ev.target?.result as string });
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-[#1a3060] mb-1">Profile & Settings</h2>
        <p className="text-gray-400 text-sm">Manage academy branding and your account credentials.</p>
      </div>

      {/* Academy Branding */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
        <h3 className="font-semibold text-gray-800">Academy Branding</h3>

        <div>
          <label className="block text-sm text-gray-500 mb-2">Logo</label>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center overflow-hidden">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-[#1a3060]">J</span>
              )}
            </div>
            <div>
              <input type="file" accept="image/*" ref={fileRef} className="hidden" onChange={handleLogoUpload} />
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <Upload className="w-4 h-4" /> Upload Logo
              </button>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG, SVG up to 2MB</p>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-500 mb-2">Academy Name</label>
          <input
            type="text"
            value={academyName}
            onChange={e => setAcademyName(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060] transition-all"
          />
        </div>

        {nameMsg && (
          <div className={`text-sm px-4 py-2.5 rounded-lg ${nameMsg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
            {nameMsg.text}
          </div>
        )}

        <button
          onClick={saveSettings}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors"
        >
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h3 className="font-semibold text-gray-800">Change Password</h3>

        {[
          { label: 'Current Password', value: oldPass, set: setOldPass },
          { label: 'New Password', value: newPass, set: setNewPass },
          { label: 'Confirm New Password', value: confirmPass, set: setConfirmPass },
        ].map(f => (
          <div key={f.label}>
            <label className="block text-sm text-gray-500 mb-1.5">{f.label}</label>
            <input
              type="password"
              value={f.value}
              onChange={e => f.set(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1a3060]/20 focus:border-[#1a3060] transition-all"
            />
          </div>
        ))}

        {passMsg && (
          <div className={`text-sm px-4 py-2.5 rounded-lg ${passMsg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
            {passMsg.text}
          </div>
        )}

        <button
          onClick={changePassword}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#1a3060] text-white rounded-lg text-sm font-medium hover:bg-[#1a3060]/90 transition-colors"
        >
          Update Password
        </button>
      </div>
    </div>
  );
}
