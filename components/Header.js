'use client';

import { usePathname } from 'next/navigation';
import { Calendar, Bell, ChevronRight, Construction } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();

  // Convert route path to readable titles
  const getPageTitle = () => {
    switch (pathname) {
      case '/':
        return { title: 'Operational Dashboard', subtitle: 'Overview of construction projects and resources' };
      case '/projects':
        return { title: 'Project Management', subtitle: 'Manage contracts, schedules, budgets, and milestones' };
      case '/workers':
        return { title: 'Worker Directory', subtitle: 'Staffing, roles, daily wages, and dispatch details' };
      case '/estimator':
        return { title: 'Material Estimator', subtitle: 'Algorithmic builder resource and cost projection' };
      case '/progress':
        return { title: 'Site Progress Logs', subtitle: 'Daily journals, timeline records, and photographic updates' };
      default:
        return { title: 'BuildWise Platform', subtitle: 'Construction Management & Operations' };
    }
  };

  const { title, subtitle } = getPageTitle();

  const getTodayDateString = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <header className="h-20 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 lg:px-8">
      {/* Page Title & Breadcrumb */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-500 uppercase tracking-widest mb-0.5">
          <span>BuildWise Portal</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-400 font-medium">
            {pathname === '/' ? 'Dashboard' : title}
          </span>
        </div>
        <h2 className="text-lg font-bold text-white tracking-tight">{title}</h2>
      </div>

      {/* Date & Quick Actions */}
      <div className="flex items-center gap-4 lg:gap-6">
        {/* Date Display */}
        <div className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-400 bg-slate-850 px-4 py-2 rounded-xl border border-slate-800">
          <Calendar className="h-4 w-4 text-amber-500" />
          <span>{getTodayDateString()}</span>
        </div>

        {/* Notifications and status */}
        <div className="flex items-center gap-2.5">
          <div className="relative p-2 text-slate-400 hover:text-white bg-slate-850 border border-slate-800 rounded-xl hover:bg-slate-800 cursor-pointer transition-colors">
            <Bell className="h-4.5 w-4.5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-amber-500 rounded-full ring-2 ring-slate-900" />
          </div>
          
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-3.5 py-2 rounded-xl">
            <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse mr-1" />
            <span>Site Live</span>
          </div>
        </div>
      </div>
    </header>
  );
}
