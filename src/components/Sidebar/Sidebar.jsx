import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  FileUp, 
  History, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export const Sidebar = ({ collapsed, toggleCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Upload Invoice', icon: FileUp, path: '/upload' },
    { name: 'History Logs', icon: History, path: '/history' },
    { name: 'Agent Settings', icon: Settings, path: '/settings' },
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div 
      className={`glass-panel border-r border-white/8 flex flex-col h-screen transition-all duration-300 relative z-30 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/5 h-20">
        <div className="bg-blue-600 p-2 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>
        {!collapsed && (
          <div className="flex flex-col font-bold">
            <span className="text-white text-base tracking-wide leading-tight">ANTIGRAVITY</span>
            <span className="text-blue-500 text-[10px] uppercase tracking-widest font-extrabold">GST AGENTS</span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || 
                           (item.path === '/upload' && location.pathname === '/processing') ||
                           (item.path === '/upload' && location.pathname === '/results');
          
          return (
            <button
              key={item.name}
              onClick={() => handleNavigation(item.path)}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                isActive 
                  ? 'bg-blue-600/15 border-l-4 border-blue-500 text-blue-400 font-semibold shadow-inner' 
                  : 'text-gray-400 hover:text-gray-100 hover:bg-white/5'
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-gray-200'
              }`} />
              
              {!collapsed && <span>{item.name}</span>}

              {/* Active neon dot indicator */}
              {isActive && collapsed && (
                <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_#3b82f6]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-white/5 bg-black/10">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-2 py-2 mb-3 rounded-xl bg-white/5">
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-10 h-10 rounded-lg bg-blue-500/20 border border-blue-500/30"
            />
            <div className="flex-1 overflow-hidden">
              <h4 className="text-white text-xs font-semibold truncate leading-none mb-1">{user.name}</h4>
              <p className="text-[10px] text-gray-500 truncate leading-none">{user.company}</p>
            </div>
          </div>
        )}
        
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-colors duration-200 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>

      {/* Collapse Toggle Trigger */}
      <button
        onClick={toggleCollapsed}
        className="absolute -right-3 top-24 bg-gray-900 border border-white/10 p-1.5 rounded-full hover:bg-blue-600 hover:border-blue-500 text-gray-400 hover:text-white transition-colors duration-200 hidden md:block cursor-pointer shadow-md"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </div>
  );
};

export default Sidebar;
