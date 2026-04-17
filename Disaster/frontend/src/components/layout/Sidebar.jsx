import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Home, Users, Package, Activity, ClipboardList, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';
import api from '../../services/api';

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const [showSOS, setShowSOS] = useState(false);
  const [sosForm, setSosForm] = useState({ category: 'Medical', location_name: '', description: '' });
  const [sosLoading, setSosLoading] = useState(false);
  const [sosSuccess, setSosSuccess] = useState(false);

  const handleSOS = async (e) => {
    e.preventDefault();
    setSosLoading(true);
    try {
      await api.post('/requests', { ...sosForm, urgency: 'Critical', quantity_needed: 1 });
      setSosSuccess(true);
      setTimeout(() => { setSosSuccess(false); setShowSOS(false); setSosForm({ category: 'Medical', location_name: '', description: '' }); }, 2500);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send SOS');
    } finally {
      setSosLoading(false);
    }
  };

  const navLinks = [
    { name: 'Dashboard', path: `/${user?.role}`, icon: Home, roles: ['admin', 'user', 'volunteer'] },
    { name: 'Requests', path: `/${user?.role}/requests`, icon: ClipboardList, roles: ['admin', 'user', 'volunteer'] },
    { name: 'Resources', path: `/${user?.role}/resources`, icon: Package, roles: ['admin', 'user', 'volunteer'] },
    { name: 'Volunteers', path: '/admin/volunteers', icon: Users, roles: ['admin'] },
  ];

  const links = navLinks.filter(link => link.roles.includes(user?.role));

  return (
    <>
      <div className="w-64 flex flex-col h-screen border-r border-white/[0.06] bg-black/20 backdrop-blur-xl z-20 shrink-0">
        {/* Logo */}
        <div className="p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">ReliefSync</h1>
              <p className="text-[10px] text-orange-400/80 uppercase tracking-widest font-medium">Disaster Relief</p>
            </div>
          </div>
        </div>

        {/* User Badge */}
        <div className="mx-4 mt-4 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-orange-400/70 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-medium px-3 mb-2">Navigation</p>
          {links.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150",
                  isActive
                    ? "sidebar-link-active"
                    : "text-gray-400 hover:text-white hover:bg-white/[0.05]"
                )}
              >
                <link.icon className={cn("w-4 h-4 shrink-0", isActive ? "text-orange-400" : "text-gray-500")} />
                {link.name}
                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-400" />}
              </Link>
            );
          })}
        </nav>

        {/* SOS */}
        <div className="p-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-red-950/60 to-red-900/30 border border-red-500/20">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-red-400" />
              <p className="text-xs font-semibold text-red-300">Emergency Alert</p>
            </div>
            <p className="text-[11px] text-red-400/70 mb-3 leading-relaxed">Tap below to instantly notify all responders of a critical situation.</p>
            <button
              onClick={() => setShowSOS(true)}
              className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-red-500/20 hover:shadow-red-500/30 hover:-translate-y-0.5 active:translate-y-0"
            >
              🚨 SOS Alert
            </button>
          </div>
        </div>
      </div>

      {/* SOS Modal */}
      {showSOS && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] border border-red-500/30 rounded-2xl p-6 w-full max-w-md shadow-2xl shadow-red-500/10">
            {sosSuccess ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">✅</span>
                </div>
                <p className="text-green-400 font-bold text-xl mb-1">SOS Sent!</p>
                <p className="text-gray-400 text-sm">Responders have been notified. Help is on the way.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center">
                      <span className="text-xl">🚨</span>
                    </div>
                    <div>
                      <h2 className="text-white font-bold">SOS Emergency</h2>
                      <p className="text-red-400 text-xs">Critical alert — all responders notified</p>
                    </div>
                  </div>
                  <button onClick={() => setShowSOS(false)} className="text-gray-500 hover:text-white w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">✕</button>
                </div>
                <form onSubmit={handleSOS} className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block font-medium uppercase tracking-wide">Emergency Type</label>
                    <select value={sosForm.category} onChange={e => setSosForm({ ...sosForm, category: e.target.value })}
                      className="w-full glass-input px-3 py-2.5 text-white text-sm">
                      <option className="bg-gray-900">Medical</option>
                      <option className="bg-gray-900">Food</option>
                      <option className="bg-gray-900">Water</option>
                      <option className="bg-gray-900">Shelter</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block font-medium uppercase tracking-wide">Your Location</label>
                    <input required value={sosForm.location_name} onChange={e => setSosForm({ ...sosForm, location_name: e.target.value })}
                      placeholder="Enter your current location"
                      className="w-full glass-input px-3 py-2.5 text-white text-sm placeholder:text-gray-600" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block font-medium uppercase tracking-wide">Description</label>
                    <textarea value={sosForm.description} onChange={e => setSosForm({ ...sosForm, description: e.target.value })}
                      rows={3} placeholder="Briefly describe the emergency..."
                      className="w-full glass-input px-3 py-2.5 text-white text-sm placeholder:text-gray-600 resize-none" />
                  </div>
                  <button type="submit" disabled={sosLoading}
                    className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 active:translate-y-0">
                    {sosLoading ? 'Sending Alert...' : '🚨 SEND SOS ALERT'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
