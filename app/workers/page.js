'use client';

import { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  X, 
  Loader2, 
  Phone, 
  DollarSign, 
  User, 
  Briefcase,
  AlertCircle
} from 'lucide-react';

export default function WorkersPage() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [currentWorker, setCurrentWorker] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    daily_wage: '',
    role: 'General Laborer'
  });

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  useEffect(() => {
    fetchWorkers();
  }, []);

  async function fetchWorkers() {
    setLoading(true);
    try {
      const res = await fetch('/api/workers');
      if (!res.ok) throw new Error('Failed to load workers');
      const data = await res.json();
      setWorkers(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openEdit = (worker) => {
    setCurrentWorker(worker);
    setFormData({
      name: worker.name,
      phone: worker.phone,
      daily_wage: worker.daily_wage,
      role: worker.role
    });
    setIsEditOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/workers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to add worker');
      
      setIsAddOpen(false);
      resetForm();
      fetchWorkers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/workers/${currentWorker.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to update worker');
      
      setIsEditOpen(false);
      resetForm();
      fetchWorkers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to remove this worker from the directory?')) {
      return;
    }
    try {
      const res = await fetch(`/api/workers/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete worker');
      fetchWorkers();
    } catch (err) {
      alert(err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      daily_wage: '',
      role: 'General Laborer'
    });
    setCurrentWorker(null);
  };

  // Filter logic
  const filteredWorkers = workers.filter(worker => {
    const matchesSearch = worker.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          worker.phone.includes(searchTerm) || 
                          worker.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = roleFilter === 'All' || worker.role === roleFilter;
    return matchesSearch && matchesFilter;
  });

  // Calculate metrics
  const totalDailyOverhead = workers.reduce((acc, w) => acc + (w.daily_wage || 0), 0);
  const averageWage = workers.length > 0 ? Math.round(totalDailyOverhead / workers.length) : 0;

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'Site Supervisor':
        return 'bg-amber-950/60 text-amber-400 border-amber-900/60';
      case 'Structural Engineer':
        return 'bg-purple-950/60 text-purple-400 border-purple-900/60';
      case 'Master Mason':
        return 'bg-sky-950/60 text-sky-400 border-sky-900/60';
      case 'General Laborer':
        return 'bg-slate-800 text-slate-400 border-slate-700';
      case 'Safety Officer':
        return 'bg-emerald-950/60 text-emerald-400 border-emerald-900/60';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading && workers.length === 0) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
        <p className="text-sm font-medium text-slate-400">Loading workforce directory...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top action block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Staffing Directory</h1>
          <p className="text-xs text-slate-550">Manage personnel, role classes, and daily payouts</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          className="flex items-center gap-2 px-4.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/10 transition-all cursor-pointer hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" />
          Add Worker
        </button>
      </div>

      {/* Workforce Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-md shadow-black/10">
          <div className="p-3 bg-amber-950/45 text-amber-500 border border-amber-900/40 rounded-2xl">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-500">Active Staff count</p>
            <p className="text-xl font-black text-white">{workers.length} Personnel</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-md shadow-black/10">
          <div className="p-3 bg-emerald-950/45 text-emerald-400 border border-emerald-900/40 rounded-2xl">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-500">Daily Payroll Overhead</p>
            <p className="text-xl font-black text-white">${totalDailyOverhead.toLocaleString()} / Day</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-md shadow-black/10">
          <div className="p-3 bg-indigo-950/45 text-indigo-400 border border-indigo-900/40 rounded-2xl">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-500">Avg Daily Wage Rate</p>
            <p className="text-xl font-black text-white">${averageWage} / Day</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-md shadow-black/10">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search workers by name, role or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 pl-10 pr-4 text-xs font-medium text-slate-200 placeholder-slate-550 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-none">
          {['All', 'Site Supervisor', 'Structural Engineer', 'Master Mason', 'General Laborer', 'Safety Officer'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                roleFilter === role
                  ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                  : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Workers Management Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md shadow-black/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/30 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-4.5 px-6">Personnel Details</th>
                <th className="py-4.5 px-6">Assigned Role</th>
                <th className="py-4.5 px-6">Phone Number</th>
                <th className="py-4.5 px-6">Daily Wage Rate</th>
                <th className="py-4.5 px-6">Monthly Projection</th>
                <th className="py-4.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {filteredWorkers.map((worker) => (
                <tr 
                  key={worker.id}
                  className="text-xs font-medium text-slate-350 hover:bg-slate-950/20 transition-all duration-150"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-center font-extrabold text-xs text-amber-500">
                        {getInitials(worker.name)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-105">{worker.name}</div>
                        <div className="text-[10px] text-slate-550">ID: {worker.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${getRoleBadgeColor(worker.role)}`}>
                      {worker.role}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-semibold">
                    <a 
                      href={`tel:${worker.phone}`} 
                      className="flex items-center gap-1.5 text-slate-350 hover:text-amber-500 transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5 text-slate-500" />
                      <span>{worker.phone || 'N/A'}</span>
                    </a>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-bold text-amber-500">${worker.daily_wage}</span>
                    <span className="text-slate-550 font-normal text-[10px]"> / Day</span>
                  </td>
                  <td className="py-4 px-6 font-semibold">
                    {/* Projection based on 22 working days in a month */}
                    <span className="text-white">${(worker.daily_wage * 22).toLocaleString()}</span>
                    <span className="text-slate-550 font-normal text-[10px]"> / Mo</span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(worker)}
                        className="p-2 bg-slate-950/60 border border-slate-850 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Edit Worker"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(worker.id)}
                        className="p-2 bg-slate-950/60 border border-slate-850 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Remove Worker"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredWorkers.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-550">
                    <AlertCircle className="h-8 w-8 text-slate-650 mx-auto mb-2" />
                    <p className="text-xs font-semibold">No personnel records found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= ADD WORKER MODAL ================= */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-zoom-in animate-duration-200">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950/30 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Users className="h-4.5 w-4.5 text-amber-500" />
                Add New Worker
              </h3>
              <button 
                onClick={() => setIsAddOpen(false)}
                className="text-slate-500 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. John Doe"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    required
                    placeholder="e.g. +1 (555) 012-3456"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Daily Wage Rate ($ USD / Day)</label>
                  <input
                    type="number"
                    name="daily_wage"
                    required
                    placeholder="e.g. 150"
                    value={formData.daily_wage}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Specialist Role</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="Site Supervisor">Site Supervisor</option>
                    <option value="Structural Engineer">Structural Engineer</option>
                    <option value="Master Mason">Master Mason</option>
                    <option value="General Laborer">General Laborer</option>
                    <option value="Safety Officer">Safety Officer</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4.5 py-2.5 bg-slate-950 border border-slate-855 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/10 transition-colors"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT WORKER MODAL ================= */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-zoom-in animate-duration-200">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950/30 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Edit className="h-4.5 w-4.5 text-amber-500" />
                Edit Worker Profile
              </h3>
              <button 
                onClick={() => setIsEditOpen(false)}
                className="text-slate-500 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Daily Wage Rate ($ USD / Day)</label>
                  <input
                    type="number"
                    name="daily_wage"
                    required
                    value={formData.daily_wage}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Specialist Role</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="Site Supervisor">Site Supervisor</option>
                    <option value="Structural Engineer">Structural Engineer</option>
                    <option value="Master Mason">Master Mason</option>
                    <option value="General Laborer">General Laborer</option>
                    <option value="Safety Officer">Safety Officer</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4.5 py-2.5 bg-slate-950 border border-slate-855 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/10 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
