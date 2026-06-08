'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Briefcase, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Wrench, 
  ArrowUpRight,
  Loader2,
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [projectsRes, workersRes, logsRes] = await Promise.all([
          fetch('/api/projects'),
          fetch('/api/workers'),
          fetch('/api/progress')
        ]);

        if (!projectsRes.ok || !workersRes.ok || !logsRes.ok) {
          throw new Error('Failed to load dashboard data');
        }

        const projectsData = await projectsRes.json();
        const workersData = await workersRes.json();
        const logsData = await logsRes.json();

        setProjects(projectsData);
        setWorkers(workersData);
        setLogs(logsData);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 text-amber-550 animate-spin" />
        <p className="text-sm font-medium text-slate-400">Loading enterprise intelligence...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3 text-red-400">
        <AlertCircle className="h-10 w-10 text-red-500" />
        <p className="text-sm font-semibold">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
        >
          Retry Load
        </button>
      </div>
    );
  }

  // Calculate Metrics
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'In Progress').length;
  const totalWorkers = workers.length;
  
  // Total Estimated Revenue (Sum of all budgets)
  const totalRevenue = projects.reduce((acc, p) => acc + (p.budget || 0), 0);
  
  const formatRevenue = (value) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(2)}M`;
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`;
    }
    return `$${value}`;
  };

  // Material usage calculations (Scaled to active project count)
  const materialUsage = {
    cement: activeProjects * 480 + 1100, // bags
    bricks: activeProjects * 16000 + 35000, // pcs
    steel: activeProjects * 4.2 + 10.5, // tons
    sand: activeProjects * 850 + 2200, // cu ft
  };

  const materialCapacities = {
    cement: 5000,
    bricks: 150000,
    steel: 40,
    sand: 10000
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/20 p-6 border border-slate-800/80">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[10px] font-bold text-amber-550 uppercase tracking-widest mb-3">
              <span>Operational Dashboard</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              BuildWise HQ Control
            </h1>
            <p className="text-slate-400 text-xs mt-1 max-w-xl">
              Platform active. Connected to MongoDB Atlas. Supervising <span className="text-amber-400 font-bold">{activeProjects} active operations</span>. Cost limits, staffing, and progress timeline are synced.
            </p>
          </div>
          <div className="flex gap-3">
            <Link 
              href="/projects" 
              className="px-4.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/15 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              New Contract
            </Link>
            <Link 
              href="/progress" 
              className="px-4.5 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-xl border border-slate-800 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              Upload Logs
            </Link>
          </div>
        </div>
      </div>

      {/* Premium KPI Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1: Total Projects */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 hover:bg-slate-900/80 transition-all duration-300 group shadow-md shadow-black/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Projects</span>
            <div className="p-2.5 bg-blue-950/40 border border-blue-900/40 text-blue-400 rounded-xl group-hover:scale-105 transition-transform duration-200">
              <Briefcase className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{totalProjects}</span>
            <span className="text-xs font-medium text-slate-550">managed</span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-slate-850 text-[10px] text-slate-450 flex items-center gap-1">
            <span className="text-emerald-450 font-bold">Atlas Sync</span>
            <span>projects loaded successfully</span>
          </div>
        </div>

        {/* KPI 2: Active Projects */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 hover:bg-slate-900/80 transition-all duration-300 group shadow-md shadow-black/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Projects</span>
            <div className="p-2.5 bg-amber-950/40 border border-amber-900/40 text-amber-500 rounded-xl group-hover:scale-105 transition-transform duration-200">
              <Wrench className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{activeProjects}</span>
            <span className="text-xs font-bold text-amber-450 font-sans">dispatching</span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-slate-850 text-[10px] text-slate-450 flex items-center gap-1">
            <span className="text-amber-500 font-bold">{Math.round((activeProjects/totalProjects)*100 || 0)}%</span>
            <span>of portfolio active</span>
          </div>
        </div>

        {/* KPI 3: Total Workers */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 hover:bg-slate-900/80 transition-all duration-300 group shadow-md shadow-black/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Workers</span>
            <div className="p-2.5 bg-indigo-950/40 border border-indigo-900/40 text-indigo-400 rounded-xl group-hover:scale-105 transition-transform duration-200">
              <Users className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{totalWorkers}</span>
            <span className="text-xs font-medium text-slate-550">active staff</span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-slate-850 text-[10px] text-slate-450 flex items-center gap-1">
            <span className="text-indigo-400 font-bold">100%</span>
            <span>dispatched on schedules</span>
          </div>
        </div>

        {/* KPI 4: Estimated Revenue */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 hover:bg-slate-900/80 transition-all duration-300 group shadow-md shadow-black/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Estimated Revenue</span>
            <div className="p-2.5 bg-emerald-950/40 border border-emerald-900/40 text-emerald-450 rounded-xl group-hover:scale-105 transition-transform duration-200">
              <DollarSign className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{formatRevenue(totalRevenue)}</span>
            <span className="text-xs font-medium text-slate-550">gross value</span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-slate-850 text-[10px] text-slate-450 flex items-center gap-1">
            <span className="text-emerald-450 font-bold">Atlas Live</span>
            <span>revenue book value</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Projects Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Material Usage Summary & Cost Estimator Card */}
        <div className="lg:col-span-1 space-y-8">
          {/* Material Usage Summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md shadow-black/10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Material Usage Summary</h3>
                <p className="text-[11px] text-slate-500">Resource capacity analysis</p>
              </div>
              <TrendingUp className="h-4 w-4 text-amber-500" />
            </div>

            <div className="space-y-5">
              {/* Cement Progress Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-350">Cement (Bags)</span>
                  <span className="text-amber-450">{materialUsage.cement} / {materialCapacities.cement}</span>
                </div>
                <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-850">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-550 to-orange-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (materialUsage.cement / materialCapacities.cement) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Bricks Progress Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-350">Bricks (Pieces)</span>
                  <span className="text-amber-450">{materialUsage.bricks.toLocaleString()} / {materialCapacities.bricks.toLocaleString()}</span>
                </div>
                <div className="h-2.5 w-full bg-slate-955 rounded-full overflow-hidden p-0.5 border border-slate-855">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-550 to-orange-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (materialUsage.bricks / materialCapacities.bricks) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Steel Progress Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-350">Steel (Tons)</span>
                  <span className="text-amber-450">{materialUsage.steel.toFixed(1)} / {materialCapacities.steel}</span>
                </div>
                <div className="h-2.5 w-full bg-slate-955 rounded-full overflow-hidden p-0.5 border border-slate-855">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-550 to-orange-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (materialUsage.steel / materialCapacities.steel) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Sand Progress Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-350">Sand (Cu Ft)</span>
                  <span className="text-amber-450">{materialUsage.sand.toLocaleString()} / {materialCapacities.sand.toLocaleString()}</span>
                </div>
                <div className="h-2.5 w-full bg-slate-955 rounded-full overflow-hidden p-0.5 border border-slate-855">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-550 to-orange-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (materialUsage.sand / materialCapacities.sand) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Estimator Tooltip Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20 border border-slate-800 rounded-2xl p-6 shadow-md shadow-black/10">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Interactive Estimator</h3>
            <p className="text-[11px] text-slate-450 leading-relaxed mb-4">
              Need material approximations for a new bid? Run structural calculations instantly.
            </p>
            <Link 
              href="/estimator" 
              className="w-full py-2.5 bg-slate-950 border border-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              Open Calculator Tool
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Right Column (2 spans): Active Projects & Recent Site Updates */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Projects Tracker */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md shadow-black/10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Active Projects Tracker</h3>
                <p className="text-[11px] text-slate-500">Live milestone progress</p>
              </div>
              <Link href="/projects" className="text-xs font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1 transition-colors">
                <span>View Table</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {projects.filter(p => p.status === 'In Progress').map((project) => (
                <div 
                  key={project.id} 
                  className="p-4 bg-slate-955/30 hover:bg-slate-955/70 border border-slate-850/80 rounded-xl transition-all duration-200"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div>
                      <h4 className="text-xs font-bold text-white">{project.projectName}</h4>
                      <p className="text-[10px] text-slate-500">Client: {project.clientName}</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-xs font-bold text-amber-550">${project.budget.toLocaleString()}</span>
                      <p className="text-[9px] text-slate-500 uppercase font-bold">Contract Budget</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-455 mb-1">
                      <span>Curing & Structural Casting</span>
                      <span className="text-white font-black">{project.completion}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-855">
                      <div 
                        className="h-full bg-amber-500 rounded-full" 
                        style={{ width: `${project.completion}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {projects.filter(p => p.status === 'In Progress').length === 0 && (
                <div className="text-center py-8 text-xs text-slate-500">
                  No active projects currently under execution.
                </div>
              )}
            </div>
          </div>

          {/* Recent Site Progress Updates */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md shadow-black/10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recent Site Updates</h3>
                <p className="text-[11px] text-slate-500">Supervisor timeline journals</p>
              </div>
              <Link href="/progress" className="text-xs font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1 transition-colors">
                <span>Open Timeline</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {logs.slice(0, 3).map((log) => {
                const project = projects.find(p => p.id === log.projectId);
                return (
                  <div 
                    key={log.id} 
                    className="flex gap-4 p-3 bg-slate-955/20 hover:bg-slate-955/50 border border-slate-850 rounded-xl transition-all duration-200"
                  >
                    {/* Log Image */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-slate-800 border border-slate-700 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={log.imageUrl} 
                        alt="Site Log" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=100&q=80';
                        }}
                      />
                    </div>
                    {/* Log Note */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-bold text-slate-350 truncate">
                          {project ? project.projectName : 'Unknown Project'}
                        </span>
                        <span className="text-[10px] font-medium text-slate-550 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {log.date}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {log.notes}
                      </p>
                    </div>
                  </div>
                );
              })}
              
              {logs.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-550">
                  No site logs recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
