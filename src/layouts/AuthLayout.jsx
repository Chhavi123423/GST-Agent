import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck } from 'lucide-react';

export const AuthLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1120] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F9FAFB] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Dynamic Glow Circles */}
      <div className="absolute w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] top-[-10%] left-[-10%] animate-[pulse_8s_infinite_alternate]" />
      <div className="absolute w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] bottom-[-10%] right-[-10%] animate-[pulse_10s_infinite_alternate]" />

      {/* Auth Box Container */}
      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-600 p-3.5 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/30 mb-3 border border-blue-400/20">
            <ShieldCheck className="w-8 h-8 text-white animate-[pulse_3s_infinite]" />
          </div>
          <h2 className="text-white text-2xl font-bold tracking-tight">ANTIGRAVITY GST</h2>
          <p className="text-xs text-gray-500 font-semibold uppercase tracking-widest mt-1">Multi-Agent Verification Pipeline</p>
        </div>

        {/* Dynamic route forms */}
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
