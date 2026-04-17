import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, LogOut, Search } from 'lucide-react';

export default function Header() {
  const { user, logout } = useAuth();

  const roleColors = {
    admin: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    volunteer: 'bg-green-500/20 text-green-300 border-green-500/30',
    user: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  };

  return (
    <header className="h-16 border-b border-white/[0.06] bg-black/20 backdrop-blur-xl px-6 flex items-center justify-between shrink-0 z-10">
      {/* Search */}
      <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.07] rounded-xl px-3 py-2 w-64 focus-within:border-orange-500/40 focus-within:bg-white/[0.06] transition-all">
        <Search size={15} className="text-gray-500 shrink-0" />
        <input
          type="text"
          placeholder="Search..."
          className="bg-transparent border-none text-sm text-gray-300 outline-none w-full placeholder:text-gray-600"
        />
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Role badge */}
        <span className={`text-xs font-semibold px-3 py-1 rounded-full border capitalize ${roleColors[user?.role]}`}>
          {user?.role}
        </span>

        {/* Notification */}
        <button className="relative w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.07] hover:bg-white/[0.08] flex items-center justify-center text-gray-400 hover:text-white transition-all">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full border border-black"></span>
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-white/[0.08]" />

        {/* User */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-orange-500/20">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-white leading-tight">{user?.name}</p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          title="Logout"
          className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.07] hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 flex items-center justify-center text-gray-400 transition-all"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
