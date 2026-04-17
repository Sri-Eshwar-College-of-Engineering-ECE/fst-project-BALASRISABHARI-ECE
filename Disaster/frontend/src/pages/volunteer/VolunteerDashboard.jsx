import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const taskStatusColor = { Assigned: 'bg-blue-500/20 text-blue-400', 'In Progress': 'bg-yellow-500/20 text-yellow-400', Completed: 'bg-green-500/20 text-green-400', Cancelled: 'bg-red-500/20 text-red-400' };
const urgencyColor = { Low: 'bg-gray-500', Normal: 'bg-blue-500', High: 'bg-orange-500', Critical: 'bg-red-500' };

export default function VolunteerDashboard() {
  const [tasks, setTasks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [tRes, rRes] = await Promise.all([
        api.get('/volunteers/tasks'),
        api.get('/requests'),
      ]);
      setTasks(tRes.data.tasks);
      setRequests(rRes.data.requests.filter(r => r.status === 'Pending' || r.status === 'Approved'));
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleTaskStatus = async (id, status) => {
    try {
      await api.put(`/volunteers/tasks/${id}`, { assignment_status: status });
      fetchData();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to update task');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-400">Volunteer Dashboard</h1>
        <p className="text-gray-400">View tasks and respond to critical situations.</p>
      </div>

      {error && <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">{error}</div>}

      {loading ? <div className="text-center py-10 text-gray-400">Loading...</div> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 border border-white/10 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Open Requests</h2>
            {requests.length === 0 ? (
              <div className="text-center py-10 text-gray-500">No open requests right now.</div>
            ) : (
              <div className="space-y-3">
                {requests.map(r => (
                  <div key={r.id} className="flex items-center justify-between py-2 border-b border-white/5">
                    <div>
                      <p className="text-sm text-white font-medium">{r.category} — {r.quantity_needed} units</p>
                      <p className="text-xs text-gray-400">{r.location_name || 'No location'} · {r.user_name}</p>
                      {r.description && <p className="text-xs text-gray-500 mt-0.5">{r.description}</p>}
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${urgencyColor[r.urgency]} text-white shrink-0 ml-2`}>{r.urgency}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-gray-800/50 border border-white/10 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">My Assignments</h2>
            {tasks.length === 0 ? (
              <div className="text-center py-10 text-gray-500">No assignments yet.</div>
            ) : (
              <div className="space-y-3">
                {tasks.map(t => (
                  <div key={t.id} className="py-2 border-b border-white/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white font-medium">{t.category} — {t.location_name || 'No location'}</p>
                        <p className="text-xs text-gray-400">{t.description}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${taskStatusColor[t.assignment_status]} shrink-0 ml-2`}>{t.assignment_status}</span>
                    </div>
                    {t.assignment_status !== 'Completed' && t.assignment_status !== 'Cancelled' && (
                      <div className="flex gap-2">
                        {t.assignment_status === 'Assigned' && (
                          <button onClick={() => handleTaskStatus(t.id, 'In Progress')}
                            className="bg-yellow-600/30 hover:bg-yellow-600/50 text-yellow-400 px-3 py-1 rounded text-xs">Start</button>
                        )}
                        {t.assignment_status === 'In Progress' && (
                          <button onClick={() => handleTaskStatus(t.id, 'Completed')}
                            className="bg-green-600/30 hover:bg-green-600/50 text-green-400 px-3 py-1 rounded text-xs">Complete</button>
                        )}
                        <button onClick={() => handleTaskStatus(t.id, 'Cancelled')}
                          className="bg-red-600/30 hover:bg-red-600/50 text-red-400 px-3 py-1 rounded text-xs">Cancel</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
