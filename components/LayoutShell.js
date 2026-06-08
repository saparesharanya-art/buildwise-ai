'use client';

import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function LayoutShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row">
      {/* Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64 min-h-screen">
        {/* Top Header */}
        <Header />
        
        {/* Scrollable Page Body */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-slate-950/95 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
