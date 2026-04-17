import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Activity, Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      const data = await register(formData.name, formData.email, formData.password, formData.role);
      navigate(data.user.role === 'volunteer' ? '/volunteer' : '/user');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setFormData({ ...formData, [key]: e.target.value });

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-bold text-xl">ReliefSync</span>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Create account</h1>
          <p className="text-gray-400">Join ReliefSync to get or provide help</p>
        </div>

        {error && (
          <div className="mb-5 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block font-medium uppercase tracking-wide">Full Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input placeholder="John Doe" value={formData.name} onChange={set('name')} required
                className="glass-input w-full pl-10 pr-4 py-3 text-sm text-white placeholder:text-gray-600" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block font-medium uppercase tracking-wide">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="email" placeholder="you@example.com" value={formData.email} onChange={set('email')} required
                className="glass-input w-full pl-10 pr-4 py-3 text-sm text-white placeholder:text-gray-600" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block font-medium uppercase tracking-wide">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="password" placeholder="••••••••" value={formData.password} onChange={set('password')} required
                className="glass-input w-full pl-10 pr-4 py-3 text-sm text-white placeholder:text-gray-600" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block font-medium uppercase tracking-wide">I want to</label>
            <div className="grid grid-cols-2 gap-3">
              {[['user', '🙋', 'Request Help', 'Get assistance during emergencies'], ['volunteer', '🤝', 'Volunteer', 'Help others in need']].map(([val, icon, title, desc]) => (
                <button key={val} type="button" onClick={() => setFormData({ ...formData, role: val })}
                  className={`p-4 rounded-xl border text-left transition-all ${formData.role === val ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/[0.07] bg-white/[0.03] hover:bg-white/[0.05]'}`}>
                  <div className="text-xl mb-1">{icon}</div>
                  <p className={`text-sm font-semibold ${formData.role === val ? 'text-orange-400' : 'text-white'}`}>{title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 mt-2">
            {loading ? <Loader2 size={18} className="animate-spin" /> : <>Create Account <ArrowRight size={16} /></>}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-orange-400 hover:text-orange-300 font-medium transition-colors">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
