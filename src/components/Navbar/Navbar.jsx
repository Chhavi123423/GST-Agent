import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Bell, Search, User, LogOut, ChevronDown, CheckCircle, AlertTriangle, Info } from 'lucide-react';

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  // Mock Notifications List
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'success',
      title: 'Invoice Verified Successfully',
      desc: 'Reliance Retail (INV-2026-908) achieved 97% trust.',
      time: '5 mins ago',
      unread: true,
    },
    {
      id: 2,
      type: 'warning',
      title: 'Calculations Overcharge Warning',
      desc: 'Apex Technologies (TAX-99881) lists 1.4k surplus tax.',
      time: '1 hour ago',
      unread: true,
    },
    {
      id: 3,
      type: 'error',
      title: 'Invalid Entity GSTIN Flagged',
      desc: 'Super Cleaners Inc supplier identity check failed registry lookup.',
      time: '1 day ago',
      unread: false,
    }
  ]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Close dropdowns on outside clicks
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Title selector based on path
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'System Audit Analytics';
      case '/upload':
        return 'Upload GST Document';
      case '/processing':
        return 'Multi-Agent Execution Tunnel';
      case '/results':
        return 'Verification Report Analytics';
      case '/history':
        return 'Audit History Ledger';
      case '/settings':
        return 'Agent Framework Parameters';
      default:
        return 'GST Invoice Audit System';
    }
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <header className="glass-panel border-b border-white/5 h-20 px-8 flex items-center justify-between relative z-20 w-full">
      {/* Page Title */}
      <div>
        <h1 className="text-white text-xl font-bold tracking-tight">{getPageTitle()}</h1>
        <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">AI pipeline verification environment</p>
      </div>

      {/* Global Utilities */}
      <div className="flex items-center gap-6">
        {/* Global Search */}
        <div className="relative max-w-xs hidden md:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text"
            placeholder="Search ledgers, vendors, scores..."
            className="glass-input pl-10 pr-4 py-2 w-64 text-sm font-medium focus:w-72"
          />
        </div>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-gray-300 hover:text-white transition-colors duration-200 cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse ring-2 ring-gray-900" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass-panel border border-white/10 rounded-2xl shadow-2xl p-4 overflow-hidden z-50">
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
                <span className="text-xs text-white font-bold tracking-wider uppercase">Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-[10px] text-blue-400 hover:text-blue-300 font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto">
                {notifications.map((notif) => {
                  let IconColor = 'text-blue-400';
                  let Icon = Info;
                  if (notif.type === 'success') { Icon = CheckCircle; IconColor = 'text-green-500'; }
                  if (notif.type === 'warning') { Icon = AlertTriangle; IconColor = 'text-yellow-500'; }
                  if (notif.type === 'error') { Icon = AlertTriangle; IconColor = 'text-red-500'; }

                  return (
                    <div 
                      key={notif.id}
                      className={`flex gap-3 p-2.5 rounded-xl transition-colors duration-150 ${
                        notif.unread ? 'bg-white/5 border-l-2 border-blue-500' : 'bg-transparent hover:bg-white/5'
                      }`}
                    >
                      <Icon className={`w-5 h-5 shrink-0 ${IconColor}`} />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-white leading-normal truncate">{notif.title}</h4>
                        <p className="text-[10px] text-gray-400 mt-0.5 leading-snug">{notif.desc}</p>
                        <span className="text-[9px] text-gray-500 mt-1 block">{notif.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        {user && (
          <div className="relative" ref={profileRef}>
            <button 
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2.5 p-1 px-2.5 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all duration-200 cursor-pointer"
            >
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-500/30"
              />
              <span className="text-sm font-semibold text-gray-200 hidden sm:block">{user.name}</span>
              <ChevronDown className="w-4 h-4 text-gray-500 hidden sm:block" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-3 w-56 glass-panel border border-white/10 rounded-2xl shadow-2xl p-2 z-50">
                <div className="px-3 py-2.5 border-b border-white/5 mb-1.5">
                  <h4 className="text-xs font-semibold text-white leading-none">{user.name}</h4>
                  <span className="text-[10px] text-blue-400 font-medium mt-1 inline-block">{user.role}</span>
                </div>
                
                <button
                  onClick={() => { setShowProfileMenu(false); navigate('/settings'); }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-gray-300 hover:text-white hover:bg-white/5 transition-colors duration-150 cursor-pointer"
                >
                  <User className="w-4 h-4 text-gray-400" />
                  Account Profile
                </button>
                
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-colors duration-150 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out Session
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
