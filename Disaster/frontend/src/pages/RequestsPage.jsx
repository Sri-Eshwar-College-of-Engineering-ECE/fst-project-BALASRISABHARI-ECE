import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const CATEGORIES = ['Food', 'Water', 'Medical', 'Shelter'];
const URGENCIES = ['Low', 'Normal', 'High', 'Critical'];
const STATUSES = ['Pending', 'Approved', 'Delivered', 'Rejected'];

const urgencyColor = { Low: 'bg-gray-500', Normal: 'bg-blue-500', High: 'bg-orange-500', Critical: 'bg-red-500' };
const statusColor = { Pending: 'bg-yellow-500', Approved: 'bg-blue-500', Delivered: 'bg-green-500', Rejected: 'bg-red-500' };

export default function RequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editStatus, setEditStatus] = useState(null); // { id, status, admin_notes }
  const [form, setForm] = useState({ category: 'Food', description: '', quantity_needed: 1, location_name: '', urgency: 'Normal' });
  const [error, setError] = useState('');

  const fetchRequests = async () => {
    try {
      const res = await api.get('/requests');
      setRequests(res.data.requests);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/requests', form);
      setShowForm(false);
      setForm({ category: 'Food', description: '', quantity_needed: 1, location_name: '', urgency: 'Normal' });
      fetchRequests();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to create request');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/requests/${editStatus.id}/status`, { status: editStatus.status, admin_notes: editStatus.admin_notes });
      setEditStatus(null);
      fetchRequests();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this request?')) return;
    try {
      await api.delete(`/requests/${id}`);
      fetchRequests();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-400">
            {user.role === 'user' ? 'My Requests' : 'All Requests'}
          </h1>
          <p className="text-gray-400">Manage help requests</p>
        </div>
        {user.role === 'user' && (
          <button onClick={() => setShowForm(!showForm)} className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg shadow-orange-500/20">
            + New Request
          </button>
        )}
      </div>

      {error && <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">{error}</div>}

      {showForm && (
        <div className="bg-gray-800/50 border border-white/10 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">New Help Request</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Urgency</label>
              <select value={form.urgency} onChange={e => setForm({ ...form, urgency: e.target.value })}
                className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm">
                {URGENCIES.map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Quantity Needed</label>
              <input type="number" min="1" value={form.quantity_needed} onChange={e => setForm({ ...form, quantity_needed: e.target.value })}
                className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Location</label>
              <input type="text" value={form.location_name} onChange={e => setForm({ ...form, location_name: e.target.value })}
                placeholder="Your location" className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-gray-400 mb-1 block">Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                rows={3} placeholder="Describe your situation..."
                className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6 py-2 rounded-lg text-sm font-medium shadow-lg shadow-orange-500/20">Submit</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {editStatus && (
        <div className="bg-gray-800/50 border border-white/10 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Update Request Status</h2>
          <form onSubmit={handleStatusUpdate} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Status</label>
              <select value={editStatus.status} onChange={e => setEditStatus({ ...editStatus, status: e.target.value })}
                className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Admin Notes</label>
              <textarea value={editStatus.admin_notes} onChange={e => setEditStatus({ ...editStatus, admin_notes: e.target.value })}
                rows={2} className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6 py-2 rounded-lg text-sm font-medium shadow-lg shadow-orange-500/20">Update</button>
              <button type="button" onClick={() => setEditStatus(null)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading...</div>
      ) : requests.length === 0 ? (
        <div className="text-center py-10 text-gray-500">No requests found.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-800/80 text-gray-400 uppercase text-xs">
              <tr>
                {user.role !== 'user' && <th className="px-4 py-3">User</th>}
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                {user.role === 'admin' && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {requests.map(r => (
                <tr key={r.id} className="bg-gray-900/40 hover:bg-gray-800/40 transition-colors">
                  {user.role !== 'user' && <td className="px-4 py-3 text-white">{r.user_name}</td>}
                  <td className="px-4 py-3 text-white">{r.category}</td>
                  <td className="px-4 py-3 text-gray-300 max-w-xs truncate">{r.description || '-'}</td>
                  <td className="px-4 py-3 text-white">{r.quantity_needed}</td>
                  <td className="px-4 py-3 text-gray-300">{r.location_name || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`${urgencyColor[r.urgency]} text-white text-xs px-2 py-1 rounded-full`}>{r.urgency}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`${statusColor[r.status]} text-white text-xs px-2 py-1 rounded-full`}>{r.status}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{new Date(r.created_at).toLocaleDateString()}</td>
                  {user.role === 'admin' && (
                    <td className="px-4 py-3 flex gap-2">
                      <button onClick={() => setEditStatus({ id: r.id, status: r.status, admin_notes: r.admin_notes || '' })}
                        className="bg-blue-600/30 hover:bg-blue-600/50 text-blue-400 px-3 py-1 rounded text-xs">Edit</button>
                      <button onClick={() => handleDelete(r.id)}
                        className="bg-red-600/30 hover:bg-red-600/50 text-red-400 px-3 py-1 rounded text-xs">Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
