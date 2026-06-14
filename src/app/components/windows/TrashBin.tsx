import { useApp } from '../../context/AppContext';
import { Trash2, RotateCcw, User, BookOpen } from 'lucide-react';
import { formatUZS } from './CourseManagement';

export function TrashBin() {
  const { users, courses, restoreUser, restoreCourse } = useApp();

  const deletedUsers = users.filter(u => u.isDeleted);
  const deletedCourses = courses.filter(c => c.isDeleted);
  const isEmpty = deletedUsers.length === 0 && deletedCourses.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#1a3060]">Trash Bin</h2>
        <p className="text-gray-400 text-sm mt-0.5">Restore deleted students, teachers, and archived courses.</p>
      </div>

      {isEmpty && (
        <div className="bg-white rounded-xl border border-gray-100 py-20 flex flex-col items-center">
          <Trash2 className="w-12 h-12 text-gray-200 mb-3" />
          <p className="text-gray-400 text-sm">Trash is empty.</p>
        </div>
      )}

      {deletedUsers.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-50 bg-gray-50/40">
            <h3 className="text-sm font-semibold text-gray-600 flex items-center gap-2">
              <User className="w-4 h-4" /> Deleted Members ({deletedUsers.length})
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {deletedUsers.map(u => (
              <div key={u.id} className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-500">{u.name.charAt(0)}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">{u.name}</span>
                      <span className="text-xs text-gray-400 font-mono">#{u.id}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${u.role === 'half-teacher' ? 'bg-indigo-50 text-indigo-600' : 'bg-sky-50 text-sky-600'}`}>
                        {u.role === 'half-teacher' ? 'Half-Teacher' : 'Student'}
                      </span>
                      <span className="text-xs text-gray-400 font-mono">Login: {u.login}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => restoreUser(u.id)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restore
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {deletedCourses.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-50 bg-gray-50/40">
            <h3 className="text-sm font-semibold text-gray-600 flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Archived Courses ({deletedCourses.length})
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {deletedCourses.map(c => (
              <div key={c.id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">{c.name}</span>
                    <span className="text-xs text-gray-400 font-mono">ID:{c.id}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {c.teacherName} · Room {c.roomNumber || '—'} · {c.days.join('/')} {c.time}
                    {c.paymentAmount > 0 ? ` · ${formatUZS(c.paymentAmount)}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => restoreCourse(c.id)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restore
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
