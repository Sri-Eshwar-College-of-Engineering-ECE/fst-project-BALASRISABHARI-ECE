import React, { useState, useEffect } from 'react';
import { Users, FileText, Package, AlertTriangle, TrendingUp } from 'lucide-react';
import api from '../../services/api';

const badge = {
  status: { Pending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20', Approved: 'bg-blue-500/15 text-blue-400 border-blue-500/20', Delivered: 'bg-green-500/15 text-green-400 border-green-500/20', Rejected: 'bg-red-500/15 text-red-400 border-red-500/20' },
  urgency: { Low: 'bg-gray-500/15 text-gray-400 border-gray-500/20', Normal: 'bg-blue-500/15 text-blue-400 border-blue-500/20', High: 'bg-orange-500/15 text-orange-400 border-orange-500/20', Critical: 'bg-red-500/15 text-red-400 border-red-500/20' },
};

const card = 'bg-white/[0.03] border border-white/[0.07] rounded-2xl';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data.stats)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const statCards = stats ? [
    { label: 'Active Requests', value: stats.activeRequests, icon: FileText, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
    { label: 'Total Resources', value: stats.totalResources, icon: Package, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
    { label: 'Volunteers Available', value: stats.volunteersAvailable, icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    { label: 'Pending Requests', value: stats.pendingRequests, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
  ] : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
        <p className="text-gray-500 text-sm mt-1">System status and key metrics</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? Array(4).fill(0).map((_, i) => (
          <div key={i} className={`${card} p-5 h-24 animate-pulse`} />
        )) : statCards.map(s => (
          <div key={s.label} className={`${card} p-5 hover:border-white/[0.12] transition-colors`}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{s.label}</p>
              <div className={`p-2 rounded-lg border ${s.bg}`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Bottom panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={`${card} p-5`}>
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-orange-400" />
            <h2 className="font-semibold text-white">Recent Requests</h2>
          </div>
          {loading ? <div className="text-gray-500 text-sm">Loading...</div> : (
            <div className="space-y-3">
              {!stats?.recentRequests?.length && <p className="text-gray-500 text-sm">No requests yet.</p>}
              {stats?.recentRequests?.map(r => (
                <div key={r.id} className="flex items-center justify-between py-2.5 border-b border-white/[0.05] last:border-0">
                  <div>
                    <p className="text-sm text-white font-medium">{r.user_name} <span className="text-gray-500">·</span> {r.category}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{r.location_name || 'No location'}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0 ml-3">
                    <span className={`badge border ${badge.urgency[r.urgency]}`}>{r.urgency}</span>
                    <span className={`badge border ${badge.status[r.status]}`}>{r.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${card} p-5`}>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-orange-400" />
            <h2 className="font-semibold text-white">Resources by Category</h2>
          </div>
          {loading ? <div className="text-gray-500 text-sm">Loading...</div> : (
            <div className="space-y-4">
              {stats?.resourcesByCategory?.map(r => {
                const pct = Math.min((r.total_quantity / 2000) * 100, 100);
                return (
                  <div key={r.category}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-gray-300 font-medium">{r.category}</span>
                      <span className="text-gray-500">{r.total_quantity} units</span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
