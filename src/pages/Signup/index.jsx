import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Loader2, AlertCircle } from 'lucide-react';

export const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all compliance inputs.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Keys do not match. Please verify passwords.');
      return;
    }

    if (password.length < 6) {
      setError('Key length must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await signup(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Auditor profile creation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-panel p-8 rounded-3xl w-full border border-white/10 shadow-2xl relative"
    >
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-white tracking-tight">Create Auditor Profile</h3>
        <p className="text-gray-500 text-xs mt-1">Register corporate credentials to start</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Error panel */}
        {error && (
          <div className="p-3.5 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Full Name */}
        <div>
          <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold block mb-1.5">
            Officer Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Inspector John Doe"
              className="glass-input pl-11 pr-4 py-3 w-full text-sm font-medium"
              required
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold block mb-1.5">
            Corporate Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. j.doe@company.com"
              className="glass-input pl-11 pr-4 py-3 w-full text-sm font-medium"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold block mb-1.5">
            Auditor Security Key
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              className="glass-input pl-11 pr-4 py-3 w-full text-sm font-medium"
              required
            />
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold block mb-1.5">
            Re-enter Security Key
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Match key above"
              className="glass-input pl-11 pr-4 py-3 w-full text-sm font-medium"
              required
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer pt-3"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating security file...
            </>
          ) : (
            'Complete Registration'
          )}
        </button>
      </form>

      {/* Footer link */}
      <p className="text-center text-xs text-gray-500 mt-6">
        Already registered?{' '}
        <Link to="/login" className="text-blue-400 hover:text-blue-300 font-bold cursor-pointer">
          Access Auditor Space
        </Link>
      </p>
    </motion.div>
  );
};

export default Signup;
