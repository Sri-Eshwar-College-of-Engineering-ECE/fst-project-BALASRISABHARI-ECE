import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const CATEGORIES = ['Food', 'Water', 'Medical', 'Shelter'];

export default function ResourcesPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '', category: 'Food', quantity: 0, unit: 'units', location_name: '' });
  const [error, setError] = useState('');

  const fetchResources = async () => {
    try {
      const res = await api.get('/resources');
      setResources(res.data.resources);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResources(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await api.put(`/resources/${editItem.id}`, form);
        setEditItem(null);
      } else {
        await api.post('/resources', form);
        setShowForm(false);
      }
      setForm({ name: '', category: 'Food', quantity: 0, unit: 'units', location_name: '' });
      fetchResources();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to save resource');
    }
  };

  const handleEdit = (r) => {
    setEditItem(r);
    setForm({ name: r.name, category: r.category, quantity: r.quantity, unit: r.unit, location_name: r.location_name || '' });
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    try {
      await api.delete(`/resources/${id}`);
      fetchResources();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to delete');
    }
  };

  const categoryColor = { Food: 'bg-yellow-500/20 text-yellow-400', Water: 'bg-blue-500/20 text-blue-400', Medical: 'bg-red-500/20 text-red-400', Shelter: 'bg-purple-500/20 text-purple-400' };

  const FormPanel = ({ title, onCancel }) => (
    <div className="bg-gray-800/50 border border-white/10 rounded-xl p-6">
      <h2 className="text-lg font-semibold text-white mb-4">{title}</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Name</label>
          <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Category</label>
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
            className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm">
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Quantity</label>
          <input type="number" min="0" required value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })}
            className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Unit</label>
          <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}
            className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm text-gray-400 mb-1 block">Location</label>
          <input value={form.location_name} onChange={e => setForm({ ...form, location_name: e.target.value })}
            className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
        </div>
        <div className="md:col-span-2 flex gap-3">
          <button type="submit" className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6 py-2 rounded-lg text-sm font-medium shadow-lg shadow-orange-500/20">Save</button>
          <button type="button" onClick={onCancel} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-400">Resources</h1>
          <p className="text-gray-400">Manage available relief resources</p>
        </div>
        {user.role === 'admin' && (
          <button onClick={() => { setShowForm(!showForm); setEditItem(null); }}
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg shadow-orange-500/20">
            + Add Resource
          </button>
        )}
      </div>

      {error && <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">{error}</div>}

      {showForm && <FormPanel title="Add Resource" onCancel={() => setShowForm(false)} />}
      {editItem && <FormPanel title="Edit Resource" onCancel={() => setEditItem(null)} />}

      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map(r => (
            <div key={r.id} className="bg-gray-800/50 border border-white/10 rounded-xl p-5 space-y-3">
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-white">{r.name}</h3>
                <span className={`text-xs px-2 py-1 rounded-full ${categoryColor[r.category]}`}>{r.category}</span>
              </div>
              <div className="text-2xl font-bold text-white">{r.quantity} <span className="text-sm text-gray-400 font-normal">{r.unit}</span></div>
              {r.location_name && <p className="text-sm text-gray-400">📍 {r.location_name}</p>}
              <div className="flex items-center justify-between">
                <span className={`text-xs px-2 py-1 rounded-full ${r.is_available ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {r.is_available ? 'Available' : 'Unavailable'}
                </span>
                {user.role === 'admin' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(r)} className="bg-blue-600/30 hover:bg-blue-600/50 text-blue-400 px-3 py-1 rounded text-xs">Edit</button>
                    <button onClick={() => handleDelete(r.id)} className="bg-red-600/30 hover:bg-red-600/50 text-red-400 px-3 py-1 rounded text-xs">Delete</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
