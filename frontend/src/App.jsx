import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Briefcase, Award, UserCheck, Sparkles, Shield, Loader, RefreshCw } from 'lucide-react';

const BACKEND_URL = 'http://localhost:8000/api';

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    business_function: 'Tech',
    years_experience: 0,
  });

  // Fetch users on mount
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BACKEND_URL}/users`);
      setUsers(res.data.data || []);
      setError('');
    } catch (err) {
      setError('Failed to fetch allocated users from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Form handle change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'years_experience' ? parseInt(value) || 0 : value,
    }));
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const res = await axios.post(`${BACKEND_URL}/register`, formData);
      if (res.data.success) {
        // Prepend new record instantly for fluid experience
        setUsers((prev) => [res.data.record, ...prev]);
        setFormData({ name: '', email: '', business_function: 'Tech', years_experience: 0 });
      }
    } catch (err) {
      alert(err.response?.data?.detail || 'Registration failed.');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Mentor Badge Renderer
  const renderMentorBadge = (mentor) => {
    switch (mentor) {
      case 'ALPHA':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_12px_rgba(6,182,212,0.15)]">
            <UserCheck size={14} /> ALPHA
          </span>
        );
      case 'BETA':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_12px_rgba(168,85,247,0.15)]">
            <Sparkles size={14} /> BETA
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/20">
            <Shield size={14} /> GAMMA
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8 selection:bg-purple-500 selection:text-white">
      {/* Container header */}
      <header className="max-w-7xl mx-auto mb-8 flex justify-between items-center border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            Mentor Matching Pipeline
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">Automated business allocation rule engine</p>
        </div>
        <button onClick={fetchUsers} className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:border-slate-700 transition-colors">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </header>

      {/* Main Grid split layout */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Form Container */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-5 bg-slate-900/50 backdrop-blur-md border border-slate-800 p-6 rounded-2xl h-fit"
        >
          <h2 className="text-xl font-bold mb-6 text-slate-200 flex items-center gap-2">
            <User size={18} className="text-cyan-400" /> New Candidate Intake
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 text-slate-500" size={16} />
                <input required type="text" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl pl-10 pr-4 py-2.5 outline-none transition-colors text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-slate-500" size={16} />
                <input required type="email" name="email" value={formData.email} onChange={handleChange} placeholder="johndoe@company.com" className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl pl-10 pr-4 py-2.5 outline-none transition-colors text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Cluster/Role</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3.5 text-slate-500" size={16} />
                  <select name="business_function" value={formData.business_function} onChange={handleChange} className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl pl-10 pr-4 py-2.5 outline-none transition-colors text-sm appearance-none cursor-pointer">
                    <option value="Tech">Tech</option>
                    <option value="Sales">Sales</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Operations">Operations</option>
                    <option value="Senior Management">Senior</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Experience (Yrs)</label>
                <div className="relative">
                  <Award className="absolute left-3 top-3.5 text-slate-500" size={16} />
                  <input required type="number" min="0" max="50" name="years_experience" value={formData.years_experience} onChange={handleChange} className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl pl-10 pr-4 py-2.5 outline-none transition-colors text-sm" />
                </div>
              </div>
            </div>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={submitLoading} type="submit" className="w-full mt-2 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white py-3 rounded-xl font-medium tracking-wide text-sm shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20 transition-all flex justify-center items-center gap-2">
              {submitLoading ? <Loader className="animate-spin" size={16} /> : 'Process Allocation'}
            </motion.button>
          </form>
        </motion.div>

        {/* Right Live Allocations Grid */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden p-6">
            <h2 className="text-xl font-bold mb-6 text-slate-200 flex items-center gap-2">
              <Sparkles size={18} className="text-purple-400" /> Live Allocation Node List
            </h2>

            {error && <div className="p-3 mb-4 text-sm bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl">{error}</div>}

            {loading ? (
              <div className="py-20 flex flex-col justify-center items-center text-slate-500 gap-3">
                <Loader className="animate-spin" size={24} />
                <span className="text-sm">Reading Supabase records...</span>
              </div>
            ) : users.length === 0 ? (
              <div className="py-20 text-center text-slate-500 text-sm">No allocations handled by this environment yet.</div>
            ) : (
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto pr-1">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase tracking-wider">
                      <th className="pb-3 font-semibold">User</th>
                      <th className="pb-3 font-semibold">Metadata</th>
                      <th className="pb-3 font-semibold text-right">Mentor Assigned</th>
                    </tr>
                  </thead>
                  <motion.tbody layout>
                    <AnimatePresence>
                      {users.map((u, index) => (
                        <motion.tr key={u.id || index} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="border-b border-slate-900 hover:bg-slate-900/30 transition-colors group">
                          <td className="py-4">
                            <div className="font-medium text-slate-200 group-hover:text-white transition-colors">{u.name}</div>
                            <div className="text-xs text-slate-500 mt-0.5">{u.email}</div>
                          </td>
                          <td className="py-4">
                            <div className="text-xs text-slate-300 font-mono bg-slate-950 px-2 py-1 rounded border border-slate-800 w-fit">
                              {u.business_function} • {u.years_experience} Yrs
                            </div>
                          </td>
                          <td className="py-4 text-right">{renderMentorBadge(u.assigned_mentor)}</td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </motion.tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}