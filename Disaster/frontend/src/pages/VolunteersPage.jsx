import React, { useState, useEffect } from 'react';
import api from '../services/api';

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAssign, setShowAssign] = useState(false);
  const [assignForm, setAssignForm] = useState({ volunteer_id: '', request_id: '', notes: '' });
  const [error, setError] = useState('');

  const fetchAll = async () => {
    try {
      const [vRes, tRes, rRes] = await Promise.all([
        api.get('/volunteers'),
        api.get('/volunteers/tasks'),
        api.get('/requests'),
      ]);
      setVolunteers(vRes.data.volunteers);
      setTasks(tRes.data.tasks);
      setRequests(rRes.data.requests.filter(r => r.status === 'Pending' || r.status === 'Approved'));
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      await api.post('/volunteers/tasks', assignForm);
      setShowAssign(false);
      setAssignForm({ volunteer_id: '', request_id: '', notes: '' });
      fetchAll();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to assign task');
    }
  };

  const handleToggleAvailability = async (id, current) => {
    try {
      await api.put(`/volunteers/${id}/availability`, { is_available: !current });
      fetchAll();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to update availability');
    }
  };

  const handleTaskStatus = async (id, status) => {
    try {
      await api.put(`/volunteers/tasks/${id}`, { assignment_status: status });
      fetchAll();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to update task');
    }
  };

  const taskStatusColor = { Assigned: 'bg-blue-500/20 text-blue-400', 'In Progress': 'bg-yellow-500/20 text-yellow-400', Completed: 'bg-green-500/20 text-green-400', Cancelled: 'bg-red-500/20 text-red-400' };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-400">Volunteers</h1>
          <p className="text-gray-400">Manage volunteers and task assignments</p>
        </div>
        <button onClick={() => setShowAssign(!showAssign)}
          className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg shadow-orange-500/20">
          + Assign Task
        </button>
      </div>

      {error && <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">{error}</div>}

      {showAssign && (
        <div className="bg-gray-800/50 border border-white/10 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Assign Task to Volunteer</h2>
          <form onSubmit={handleAssign} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Volunteer</label>
              <select required value={assignForm.volunteer_id} onChange={e => setAssignForm({ ...assignForm, volunteer_id: e.target.value })}
                className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm">
                <option value="">Select volunteer</option>
                {volunteers.map(v => <option key={v.id} value={v.id}>{v.name} {v.is_available ? '(Available)' : '(Busy)'}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Request</label>
              <select required value={assignForm.request_id} onChange={e => setAssignForm({ ...assignForm, request_id: e.target.value })}
                className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm">
                <option value="">Select request</option>
                {requests.map(r => <option key={r.id} value={r.id}>#{r.id} - {r.category} ({r.urgency}) - {r.location_name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-gray-400 mb-1 block">Notes</label>
              <input value={assignForm.notes} onChange={e => setAssignForm({ ...assignForm, notes: e.target.value })}
                className="w-full bg-gray-700 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6 py-2 rounded-lg text-sm font-medium shadow-lg shadow-orange-500/20">Assign</button>
              <button type="button" onClick={() => setShowAssign(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="text-center py-10 text-gray-400">Loading...</div> : (
        <>
          <div>
            <h2 className="text-lg font-semibold text-white mb-3">Volunteer List</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {volunteers.map(v => (
                <div key={v.id} className="bg-gray-800/50 border border-white/10 rounded-xl p-5 space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-white">{v.name}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${v.is_available ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {v.is_available ? 'Available' : 'Busy'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400">{v.email}</p>
                  {v.phone && <p className="text-sm text-gray-400">📞 {v.phone}</p>}
                  {v.location_name && <p className="text-sm text-gray-400">📍 {v.location_name}</p>}
                  <button onClick={() => handleToggleAvailability(v.id, v.is_available)}
                    className="w-full mt-2 bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium">
                    Mark as {v.is_available ? 'Busy' : 'Available'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-3">Task Assignments</h2>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-800/80 text-gray-400 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3">Volunteer</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Urgency</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {tasks.map(t => (
                    <tr key={t.id} className="bg-gray-900/40 hover:bg-gray-800/40 transition-colors">
                      <td className="px-4 py-3 text-white">{t.volunteer_name}</td>
                      <td className="px-4 py-3 text-white">{t.category}</td>
                      <td className="px-4 py-3 text-gray-300">{t.location_name || '-'}</td>
                      <td className="px-4 py-3 text-gray-300">{t.urgency}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full ${taskStatusColor[t.assignment_status]}`}>{t.assignment_status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <select value={t.assignment_status} onChange={e => handleTaskStatus(t.id, e.target.value)}
                          className="bg-gray-700 border border-white/10 rounded px-2 py-1 text-white text-xs">
                          {['Assigned', 'In Progress', 'Completed', 'Cancelled'].map(s => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
