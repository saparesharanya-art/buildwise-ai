'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Clock, 
  Upload, 
  Plus, 
  Calendar, 
  User, 
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function ProgressPage() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [logs, setLogs] = useState([]);
  
  // Loading & error states
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Form inputs
  const [note, setNote] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [customDate, setCustomDate] = useState(new Date().toISOString().split('T')[0]);

  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      fetchLogs(selectedProjectId);
    } else {
      setLogs([]);
    }
  }, [selectedProjectId]);

  async function fetchProjects() {
    setProjectsLoading(true);
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('Failed to load projects');
      const data = await res.json();
      setProjects(data);
      if (data.length > 0) {
        setSelectedProjectId(data[0].id);
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setProjectsLoading(false);
    }
  }

  async function fetchLogs(projectId) {
    setLogsLoading(true);
    try {
      const res = await fetch(`/api/progress?project_id=${projectId}`);
      if (!res.ok) throw new Error('Failed to load progress logs');
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLogsLoading(false);
    }
  }

  // Handle image file selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit progress entry
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProjectId || !note.trim()) {
      alert('Please select a project and enter a progress note');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('project_id', selectedProjectId);
      formData.append('note', note);
      formData.append('created_at', customDate);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await fetch('/api/progress', {
        method: 'POST',
        body: formData // Send as multipart/form-data
      });

      if (!res.ok) throw new Error('Failed to save progress entry');
      
      // Reset form
      setNote('');
      setImageFile(null);
      setImagePreview('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      // Reload logs
      fetchLogs(selectedProjectId);
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (projectsLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
        <p className="text-sm font-medium text-slate-400">Loading operational timeline...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Site Progress Tracking</h1>
          <p className="text-xs text-slate-555">Maintain chronological construction logs and visual proof</p>
        </div>
        
        {/* Project Selector Dropdown */}
        <div className="w-full sm:w-64">
          <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Select Project</label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 text-xs font-bold text-amber-450 rounded-xl px-4 py-3 focus:outline-none focus:border-amber-500 transition-colors"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id} className="bg-slate-900 text-slate-200">
                {p.name} ({p.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Panel: Add Progress log (5 spans) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-6">
            <Plus className="h-4.5 w-4.5 text-amber-500" />
            Add Daily Site Entry
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Note Area */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Daily Activity Journal</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                required
                rows="4"
                placeholder="e.g. Masonry crew completed brick laying on the north wall. Electricians began routing cables on Level 1. Safe inspector certified scaffold setup."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-amber-500 transition-colors leading-relaxed resize-none"
              />
            </div>

            {/* Date and Image picker grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Journal Date</label>
                <input
                  type="date"
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Site Image Upload</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    ref={fileInputRef}
                    className="hidden"
                    id="site-image-input"
                  />
                  <label
                    htmlFor="site-image-input"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-400 hover:text-white border-dashed hover:border-slate-600 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Upload className="h-4 w-4 text-slate-500" />
                    <span>Choose File</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Image Preview Panel */}
            {imagePreview && (
              <div className="mt-4 p-2 bg-slate-950 border border-slate-850 rounded-xl relative group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={imagePreview} 
                  alt="Upload Preview" 
                  className="w-full h-36 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImageFile(null);
                    setImagePreview('');
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="absolute top-4 right-4 bg-black/70 hover:bg-black p-1.5 rounded-full text-slate-400 hover:text-white transition-colors"
                >
                  Remove
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-4 py-3 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-600/50 disabled:cursor-not-allowed text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Entry...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Progress Log
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Panel: Progress History Timeline (7 spans) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 min-h-[500px]">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-6">
            <Clock className="h-4.5 w-4.5 text-amber-500" />
            Project Progress Timeline
          </h3>

          {logsLoading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-8 w-8 text-amber-500 animate-spin" />
              <p className="text-xs text-slate-500 font-semibold">Retrieving journal logs...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center gap-2 text-slate-500">
              <AlertCircle className="h-8 w-8 text-slate-650" />
              <p className="text-xs font-semibold">No timeline entries recorded for this project.</p>
              <p className="text-[10px] text-slate-600">Use the left editor to file your first daily log report.</p>
            </div>
          ) : (
            <div className="relative border-l border-slate-800 ml-3 pl-6 space-y-8 py-2">
              {logs.map((log) => (
                <div key={log.id} className="relative group">
                  {/* Circle indicator node */}
                  <span className="absolute -left-[31px] top-1.5 h-4.5 w-4.5 bg-slate-950 border-2 border-amber-500 rounded-full group-hover:bg-amber-500 transition-colors duration-200" />
                  
                  {/* Card Container */}
                  <div className="bg-slate-950/40 border border-slate-850 hover:border-slate-700/80 rounded-xl p-4.5 space-y-3 transition-all">
                    {/* Timestamp header */}
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-amber-500" />
                        <span>{log.created_at}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3 text-slate-600" />
                        <span>Site Supervisor</span>
                      </div>
                    </div>

                    {/* Progress Note content */}
                    <p className="text-xs text-slate-350 leading-relaxed font-medium">
                      {log.note}
                    </p>

                    {/* Image Attachment (optional) */}
                    {log.image_url && (
                      <div className="mt-3 rounded-lg overflow-hidden border border-slate-850 bg-slate-900 aspect-video relative max-w-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={log.image_url}
                          alt="Timeline site proof"
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
