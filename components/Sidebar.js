'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  Calculator, 
  Clock, 
  Menu, 
  X,
  Hammer
} from 'lucide-react';

export default function Sidebar({ isOpen, setIsOpen }) {
  const pathname = usePathname();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Project Management', path: '/projects', icon: Briefcase },
    { name: 'Worker Management', path: '/workers', icon: Users },
    { name: 'Material Estimator', path: '/estimator', icon: Calculator },
    { name: 'Site Progress', path: '/progress', icon: Clock },
  ];

  return (
    <>
      {/* Mobile Hamburger Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 bg-slate-900 text-amber-500 rounded-lg shadow-lg hover:bg-slate-800 transition-colors focus:outline-none"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-45 w-64 bg-slate-900 border-r border-slate-800 text-slate-100 flex flex-col justify-between transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Logo Header */}
          <div className="h-20 flex items-center px-6 bg-slate-950/40 border-b border-slate-800/60">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="p-2 bg-amber-500 rounded-lg text-slate-950 font-bold shadow-md group-hover:scale-105 transition-transform duration-200">
                <Hammer className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold tracking-wider bg-gradient-to-r from-amber-400 to-amber-200 bg-clip-text text-transparent">
                  BUILDWISE <span className="text-white">AI</span>
                </h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
                  Contractor SaaS
                </p>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="mt-8 px-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  onClick={() => setIsOpen(false)} // Close sidebar on mobile select
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 font-semibold'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-slate-950' : 'text-slate-400 group-hover:text-amber-400 transition-colors'}`} />
                  {item.name}
                  {isActive && (
                    <span className="absolute right-3 w-1.5 h-1.5 bg-slate-950 rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Info */}
        <div className="p-6 border-t border-slate-800/80 bg-slate-950/20">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-amber-500">
              BW
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">Site Supervisor Mode</p>
              <p className="text-[10px] text-slate-500">v1.0.0 Active</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
