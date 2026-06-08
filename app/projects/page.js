'use client';

import { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  X, 
  Loader2, 
  Calendar, 
  DollarSign, 
  FileText,
  AlertCircle
} from 'lucide-react';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  // Selected project for edit/details
  const [currentProject, setCurrentProject] = useState(null);
  
  // Form fields
  const [formData, setFormData] = useState({
    projectName: '',
    clientName: '',
    budget: '',
    startDate: '',
    endDate: '',
    status: 'Planning',
    completion: 0
  });

  // Search and filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    setLoading(true);
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('Failed to load projects');
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Open Edit Modal
  const openEdit = (project) => {
    setCurrentProject(project);
    setFormData({
      projectName: project.projectName,
      clientName: project.clientName,
      budget: project.budget,
      startDate: project.startDate,
      endDate: project.endDate,
      status: project.status,
      completion: project.completion
    });
    setIsEditOpen(true);
  };

  // Open Details Modal
  const openDetails = (project) => {
    setCurrentProject(project);
    setIsDetailOpen(true);
  };

  // Create Project
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to create project');
      
      setIsAddOpen(false);
      resetForm();
      fetchProjects();
    } catch (err) {
      alert(err.message);
    }
  };

  // Edit Project
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/projects/${currentProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to update project');
      
      setIsEditOpen(false);
      resetForm();
      fetchProjects();
    } catch (err) {
      alert(err.message);
    }
  };

  // Delete Project
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this project? All associated progress logs will also be deleted from MongoDB.')) {
      return;
    }
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete project');
      fetchProjects();
    } catch (err) {
      alert(err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      projectName: '',
      clientName: '',
      budget: '',
      startDate: '',
      endDate: '',
      status: 'Planning',
      completion: 0
    });
    setCurrentProject(null);
  };

  // Filter & Search Logic
  const filteredProjects = projects.filter(project => {
    const matchesSearch = (project.projectName || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (project.clientName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'All' || project.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-950/60 text-emerald-400 border-emerald-900/60';
      case 'In Progress':
        return 'bg-amber-950/60 text-amber-400 border-amber-900/60';
      case 'Planning':
        return 'bg-blue-950/60 text-blue-400 border-blue-900/60';
      case 'Suspended':
        return 'bg-red-950/60 text-red-400 border-red-900/60';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  if (loading && projects.length === 0) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
        <p className="text-sm font-medium text-slate-400">Loading project inventory...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top action block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Active Contracts</h1>
          <p className="text-xs text-slate-550">MongoDB Atlas Synced</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          className="flex items-center gap-2 px-4.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/10 transition-all cursor-pointer hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-md">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search projects or clients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-955 border border-slate-850 rounded-xl py-2 pl-10 pr-4 text-xs font-medium text-slate-200 placeholder-slate-550 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-none">
          {['All', 'Planning', 'In Progress', 'Completed', 'Suspended'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                statusFilter === status
                  ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                  : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid/Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/30 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-4.5 px-6">Project details</th>
                <th className="py-4.5 px-6">Client</th>
                <th className="py-4.5 px-6">Budget</th>
                <th className="py-4.5 px-6">Timeline</th>
                <th className="py-4.5 px-6 text-center">Status</th>
                <th className="py-4.5 px-6 text-center">Progress</th>
                <th className="py-4.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {filteredProjects.map((project) => (
                <tr 
                  key={project.id} 
                  className="text-xs font-medium text-slate-300 hover:bg-slate-950/20 transition-colors"
                >
                  <td className="py-4.5 px-6">
                    <div className="font-bold text-slate-100">{project.projectName}</div>
                    <div className="text-[10px] text-slate-550">ID: {project.id}</div>
                  </td>
                  <td className="py-4.5 px-6 font-semibold text-slate-350">{project.clientName}</td>
                  <td className="py-4.5 px-6">
                    <span className="font-bold text-amber-500">${project.budget.toLocaleString()}</span>
                  </td>
                  <td className="py-4.5 px-6">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      <span>{project.startDate}</span>
                      <span className="text-slate-600">→</span>
                      <span>{project.endDate}</span>
                    </div>
                  </td>
                  <td className="py-4.5 px-6 text-center">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadgeColor(project.status)}`}>
                      {project.status}
                    </span>
                  </td>
                  <td className="py-4.5 px-6">
                    <div className="flex items-center gap-2 max-w-[100px] mx-auto">
                      <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-850 p-0.5">
                        <div 
                          className="h-full bg-amber-500 rounded-full" 
                          style={{ width: `${project.completion}%` }}
                        />
                      </div>
                      <span className="font-bold text-white">{project.completion}%</span>
                    </div>
                  </td>
                  <td className="py-4.5 px-6 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => openDetails(project)}
                        className="p-2 bg-slate-950/60 border border-slate-850 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => openEdit(project)}
                        className="p-2 bg-slate-950/60 border border-slate-850 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(project.id)}
                        className="p-2 bg-slate-950/60 border border-slate-850 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProjects.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500 font-medium">
                    No projects found matching the filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= ADD MODAL ================= */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-zoom-in animate-duration-200">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-955/30 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="h-4.5 w-4.5 text-amber-500" />
                Add New Project Contract
              </h3>
              <button 
                onClick={() => setIsAddOpen(false)}
                className="text-slate-500 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Project Name</label>
                  <input
                    type="text"
                    name="projectName"
                    required
                    placeholder="e.g. Apex Office Center"
                    value={formData.projectName}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Client Name</label>
                  <input
                    type="text"
                    name="clientName"
                    required
                    placeholder="e.g. Apex Corp"
                    value={formData.clientName}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Budget ($ USD)</label>
                  <input
                    type="number"
                    name="budget"
                    required
                    placeholder="e.g. 500000"
                    value={formData.budget}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    required
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">End Date (Est.)</label>
                  <input
                    type="date"
                    name="endDate"
                    required
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <div className="flex justify-between">
                    <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Initial Completion (%)</label>
                    <span className="text-xs text-amber-550 font-bold">{formData.completion}%</span>
                  </div>
                  <input
                    type="range"
                    name="completion"
                    min="0"
                    max="100"
                    value={formData.completion}
                    onChange={handleInputChange}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4.5 py-2.5 bg-slate-950 border border-slate-855 hover:bg-slate-805 text-slate-400 hover:text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/10 transition-colors"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT MODAL ================= */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-zoom-in animate-duration-200">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-955/30 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Edit className="h-4.5 w-4.5 text-amber-500" />
                Modify Contract Settings
              </h3>
              <button 
                onClick={() => setIsEditOpen(false)}
                className="text-slate-500 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Project Name</label>
                  <input
                    type="text"
                    name="projectName"
                    required
                    value={formData.projectName}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Client Name</label>
                  <input
                    type="text"
                    name="clientName"
                    required
                    value={formData.clientName}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Budget ($ USD)</label>
                  <input
                    type="number"
                    name="budget"
                    required
                    value={formData.budget}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    required
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    required
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <div className="flex justify-between">
                    <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wide">Completion (%)</label>
                    <span className="text-xs text-amber-555 font-bold">{formData.completion}%</span>
                  </div>
                  <input
                    type="range"
                    name="completion"
                    min="0"
                    max="100"
                    value={formData.completion}
                    onChange={handleInputChange}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4.5 py-2.5 bg-slate-950 border border-slate-855 hover:bg-slate-805 text-slate-400 hover:text-white text-xs font-semibold rounded-xl transition-colors"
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

      {/* ================= DETAILS MODAL ================= */}
      {isDetailOpen && currentProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-zoom-in animate-duration-200 text-slate-350">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-955/30 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FileText className="h-4.5 w-4.5 text-amber-500" />
                Project Details Sheet
              </h3>
              <button 
                onClick={() => setIsDetailOpen(false)}
                className="text-slate-500 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Top summary row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl">
                  <p className="text-[10px] uppercase font-bold text-slate-550 mb-1">Contract Name</p>
                  <p className="text-sm font-bold text-slate-100">{currentProject.projectName}</p>
                  <p className="text-[10px] text-slate-550 mt-1">ID: {currentProject.id}</p>
                </div>
                <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl">
                  <p className="text-[10px] uppercase font-bold text-slate-550 mb-1">Client Representative</p>
                  <p className="text-sm font-bold text-slate-100">{currentProject.clientName}</p>
                </div>
                <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl">
                  <p className="text-[10px] uppercase font-bold text-slate-550 mb-1">Status Code</p>
                  <span className={`inline-flex mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeColor(currentProject.status)}`}>
                    {currentProject.status}
                  </span>
                </div>
              </div>

              {/* Middle row: budget, calendar, progress */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-955/40 text-amber-500 border border-amber-900/40 rounded-xl">
                      <DollarSign className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500">Project Budget</p>
                      <p className="text-base font-black text-white">${currentProject.budget.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-955/40 text-blue-450 border border-blue-900/40 rounded-xl">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-550">Work Timeline</p>
                      <p className="text-xs font-semibold text-slate-200">
                        {currentProject.startDate} <span className="text-slate-500">to</span> {currentProject.endDate}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Milestone Progress</span>
                    <span className="text-xs font-bold text-amber-500">{currentProject.completion}%</span>
                  </div>
                  <div className="h-4 w-full bg-slate-950 border border-slate-855 rounded-full overflow-hidden p-0.5">
                    <div 
                      className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                      style={{ width: `${currentProject.completion}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-550 text-center leading-relaxed">
                    Completion metric updated dynamically inside MongoDB databases.
                  </p>
                </div>
              </div>

              {/* Action shortcuts */}
              <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                <div className="text-[10px] text-slate-550">
                  Synced with MongoDB Atlas
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setIsDetailOpen(false);
                      openEdit(currentProject);
                    }}
                    className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-855 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    Edit Details
                  </button>
                  <button
                    onClick={() => setIsDetailOpen(false)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Close Sheet
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
