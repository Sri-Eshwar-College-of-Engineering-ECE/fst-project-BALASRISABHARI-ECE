import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, Package, Truck, Plus, X } from 'lucide-react';
import api from '../../services/api';

const badge = {
  status: { Pending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20', Approved: 'bg-blue-500/15 text-blue-400 border-blue-500/20', Delivered: 'bg-green-500/15 text-green-400 border-green-500/20', Rejected: 'bg-red-500/15 text-red-400 border-red-500/20' },
  urgency: { Low: 'bg-gray-500/15 text-gray-400 border-gray-500/20', Normal: 'bg-blue-500/15 text-blue-400 border-blue-500/20', High: 'bg-orange-500/15 text-orange-400 border-orange-500/20', Critical: 'bg-red-500/15 text-red-400 border-red-500/20' },
};
const card = 'bg-white/[0.03] border border-white/[0.07] rounded-2xl';
const input = 'w-full bg-black/30 border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-gray-600 outline-none focus:border-orange-500/40 focus:bg-black/40 transition-all';
const CATEGORIES = ['Food', 'Water', 'Medical', 'Shelter'];
const URGENCIES = ['Low', 'Normal', 'High', 'Critical'];

export default function UserDashboard() {
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: 'Food', description: '', quantity_needed: 1, location_name: '', urgency: 'Normal' });
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [sRes, rRes] = await Promise.all([api.get('/dashboard/my-stats'), api.get('/requests')]);
      setStats(sRes.data.stats);
      setRequests(rRes.data.requests);
    } catch (e) { setError(e.response?.data?.message || 'Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/requests', form);
      setShowForm(false);
      setForm({ category: 'Food', description: '', quantity_needed: 1, location_name: '', urgency: 'Normal' });
      fetchData();
    } catch (e) { setError(e.response?.data?.message || 'Failed to submit'); }
  };

  const statCards = stats ? [
    { label: 'Total', value: stats.totalRequests, icon: Package, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
    { label: 'Pending', value: stats.pendingRequests, icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
    { label: 'Approved', value: stats.approvedRequests, icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
    { label: 'Delivered', value: stats.deliveredRequests, icon: Truck, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
  ] : [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Track and manage your requests</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 px-4 py-2.5 text-sm">
          <Plus size={16} /> New Request
        </button>
      </div>

      {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? Array(4).fill(0).map((_, i) => <div key={i} className={`${card} p-5 h-20 animate-pulse`} />) :
          statCards.map(s => (
            <div key={s.label} className={`${card} p-5`}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500 uppercase tracking-wide">{s.label}</p>
                <div className={`p-1.5 rounded-lg border ${s.bg}`}><s.icon className={`w-3.5 h-3.5 ${s.color}`} /></div>
              </div>
              <p className="text-2xl font-bold text-white">{s.value}</p>
            </div>
          ))}
      </div>

      {/* New Request Form */}
      {showForm && (
        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">New Help Request</h2>
            <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-white w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"><X size={16} /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block uppercase tracking-wide">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={input}>
                {CATEGORIES.map(c => <option key={c} className="bg-gray-900">{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block uppercase tracking-wide">Urgency</label>
              <select value={form.urgency} onChange={e => setForm({ ...form, urgency: e.target.value })} className={input}>
                {URGENCIES.map(u => <option key={u} className="bg-gray-900">{u}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block uppercase tracking-wide">Quantity</label>
              <input type="number" min="1" value={form.quantity_needed} onChange={e => setForm({ ...form, quantity_needed: e.target.value })} className={input} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block uppercase tracking-wide">Location</label>
              <input value={form.location_name} onChange={e => setForm({ ...form, location_name: e.target.value })} placeholder="Your location" className={input} />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-gray-500 mb-1.5 block uppercase tracking-wide">Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Describe your situation..." className={input + ' resize-none'} />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary px-6 py-2.5 text-sm">Submit Request</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 text-sm bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.07] rounded-xl text-gray-300 transition-all">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Request History */}
      <div className={`${card} p-5`}>
        <h2 className="font-semibold text-white mb-4">Request History</h2>
        {loading ? <div className="text-gray-500 text-sm">Loading...</div> : requests.length === 0 ? (
          <div className="text-center py-12 text-gray-600">
            <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No requests yet. Submit your first request above.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {requests.map(r => (
              <div key={r.id} className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.05] transition-colors">
                <div className="min-w-0">
                  <p className="text-sm text-white font-medium">{r.category} <span className="text-gray-500">·</span> {r.quantity_needed} units</p>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{r.description || 'No description'} {r.location_name ? `· ${r.location_name}` : ''}</p>
                  {r.admin_notes && <p className="text-xs text-orange-400/80 mt-1">📝 {r.admin_notes}</p>}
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
    </div>
  );
}
