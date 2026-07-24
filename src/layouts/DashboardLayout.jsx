import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar/Sidebar';
import Navbar from '../components/Navbar/Navbar';

export const DashboardLayout = () => {
  const { isAuthenticated, loading } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // If loading user profile, show a loading canvas
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1120] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-widest">Loading Environment...</span>
        </div>
      </div>
    );
  }

  // Route protection - Redirect to login if user not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F9FAFB] flex overflow-hidden relative font-sans">
      {/* Background Mesh Glow Effects */}
      <div className="glow-orb w-[600px] h-[600px] bg-blue-500/10 top-[-200px] left-[-200px]" />
      <div className="glow-orb w-[600px] h-[600px] bg-purple-500/5 bottom-[-100px] right-[-100px]" />

      {/* Sidebar navigation */}
      <Sidebar 
        collapsed={sidebarCollapsed} 
        toggleCollapsed={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />

      {/* Main Panel Content Container */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        <Navbar />
        
        {/* Dynamic page outlet viewport */}
        <main className="flex-1 overflow-y-auto p-8 relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
