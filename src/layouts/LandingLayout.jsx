import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ArrowRight } from 'lucide-react';

export const LandingLayout = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F9FAFB] flex flex-col font-sans relative overflow-hidden">
      {/* Background glow meshes */}
      <div className="absolute w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-[120px] top-[-300px] left-[-300px]" />
      <div className="absolute w-[800px] h-[800px] bg-purple-500/5 rounded-full blur-[120px] bottom-[-300px] right-[-300px]" />

      {/* Top Glass Header */}
      <header className="glass-panel border-b border-white/5 sticky top-0 left-0 w-full h-20 px-6 md:px-12 flex items-center justify-between z-50">
        <Link to="/" className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col font-bold leading-none">
            <span className="text-white text-base tracking-wide"></span>
            <span className="text-blue-500 text-[9px] uppercase tracking-widest font-extrabold">GST AUDITOR</span>
          </div>
        </Link>

        {/* Center Nav Anchors */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
          <a href="#features" className="hover:text-white transition-colors duration-150">Features</a>
          <a href="#pipeline" className="hover:text-white transition-colors duration-150">Multi-Agent Flow</a>
          <a href="#pricing" className="hover:text-white transition-colors duration-150">Pricing</a>
        </nav>

        {/* Action Button */}
        <div>
          {isAuthenticated ? (
            <button 
              onClick={() => navigate('/dashboard')}
              className="bg-blue-600 hover:bg-blue-500 border border-blue-500/30 text-white font-medium text-sm px-5 py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 flex items-center gap-2 hover:scale-[1.02] cursor-pointer"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-medium text-gray-400 hover:text-white transition-colors duration-150">
                Sign In
              </Link>
              <Link 
                to="/signup"
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium text-sm px-5 py-2.5 rounded-xl transition-all duration-200 hover:scale-[1.02] cursor-pointer"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 relative z-10">
        <Outlet />
      </main>

      {/* Premium Footer */}
      <footer className="glass-panel border-t border-white/5 mt-auto relative z-10 py-12 px-6 md:px-12 bg-black/30">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="space-y-4 col-span-1 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-xl flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="text-white text-lg font-bold tracking-tight"> GST</span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              State-of-the-art multi-agent verification system designed for deep audits, OCR data classification, and fraud detection. Built for next-gen financial compliance.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Core Agents</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>Gemini OCR Parser</li>
              <li>Registry Entity Lookup</li>
              <li>Calculations Auditor</li>
              <li>Risk Profiler Agent</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Resources</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>API Documentation</li>
              <li>GSTIN Integration Guide</li>
              <li>Privacy Protocol</li>
              <li className="flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors duration-150">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.867 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.479C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" clipRule="evenodd" />
                </svg>
                GitHub Repository
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-[11px] text-gray-500 gap-4">
          <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-gray-300">Terms of Use</a>
            <a href="#" className="hover:text-gray-300">Privacy Standards</a>
            <a href="#" className="hover:text-gray-300">ISO 27001 Protocol</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingLayout;
