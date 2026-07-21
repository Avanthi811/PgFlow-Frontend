import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Lock, Mail, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
import { api } from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'owner') {
        navigate('/owner/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const res = await login(email, password);
      const userRole = res.user?.role;
      if (userRole === 'owner') {
        navigate('/owner/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setIsSubmitting(true);
    try {
      const res = await login(demoEmail, demoPassword);
      if (res.user?.role === 'owner') {
        navigate('/owner/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Quick login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetDB = async () => {
    if (window.confirm('Reset database to seed defaults? All uploads and edits will be lost.')) {
      try {
        await api.resetDatabase();
        alert('Database reset successfully! Demo credentials restored.');
      } catch (err) {
        alert(err.message || 'Failed to reset database');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-950">
      {/* Background Glow Spheres */}
      <div className="absolute top-[-10%] left-[-10%] h-[50vh] w-[50vh] bg-indigo-600/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] h-[50vh] w-[50vh] bg-brand-600/10 rounded-full blur-3xl"></div>
      
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-8 z-10">
        
        {/* Brand Introduction Left Column */}
        <div className="md:col-span-6 flex flex-col justify-center space-y-6 text-left">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
              <span className="text-2xl font-bold text-white">⚡</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-wider glow-text">PGFlow</h1>
          </div>
          
          <h2 className="text-4xl font-black text-white leading-tight">
            Digitize & Automate your PG business operations.
          </h2>
          <p className="text-slate-400 text-sm max-w-md leading-relaxed">
            Unified authentication portal for PG Owners and Tenants. Track rent clearances, submit & review tickets, review transactions, and consult our Gemini AI Copilot all in one hub.
          </p>

          <div className="border-t border-slate-800 pt-6 space-y-3 max-w-md">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">System Demonstration Quick Logins:</span>
            <div className="flex flex-wrap gap-2">
              <button 
                type="button"
                onClick={() => handleQuickLogin('owner@pgflow.com', 'password')}
                className="bg-brand-600/20 hover:bg-brand-600/30 text-brand-300 border border-brand-500/30 font-semibold py-1.5 px-3 rounded-lg text-xs transition-colors cursor-pointer"
              >
                Owner (owner@pgflow.com)
              </button>
              <button 
                type="button"
                onClick={() => handleQuickLogin('anasuya@gmail.com', 'password')}
                className="bg-brand-600/20 hover:bg-brand-600/30 text-emerald-300 border border-emerald-500/30 font-semibold py-1.5 px-3 rounded-lg text-xs transition-colors cursor-pointer"
              >
                Tenant (anasuya@gmail.com)
              </button>
              <button 
                type="button"
                onClick={() => handleQuickLogin('rahul@pgflow.com', 'password')}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold py-1.5 px-3 rounded-lg text-xs border border-slate-800 transition-colors cursor-pointer"
              >
                Tenant (rahul@pgflow.com)
              </button>
              <button 
                type="button"
                onClick={() => handleQuickLogin('priya@pgflow.com', 'password')}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold py-1.5 px-3 rounded-lg text-xs border border-slate-800 transition-colors cursor-pointer"
              >
                Tenant (priya@pgflow.com)
              </button>
              <button 
                type="button"
                onClick={handleResetDB}
                className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 font-semibold py-1.5 px-3 rounded-lg text-xs border border-slate-800 transition-colors cursor-pointer"
              >
                <RefreshCw size={12} />
                <span>Reset Seed Data</span>
              </button>
            </div>
          </div>
        </div>

        {/* Login Panel Right Column */}
        <div className="md:col-span-6 flex flex-col justify-center">
          <div className="glass-panel p-8 w-full">
            
            <h3 className="text-xl font-bold text-white mb-2">
              Sign In to PGFlow
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Enter your registered email and password to access your dashboard.
            </p>

            {error && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-rose-400 text-xs">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="e.g. owner@pgflow.com or rahul@pgflow.com"
                    className="glass-input-icon text-sm w-full"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                  <input 
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="glass-input-icon text-sm w-full"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Authenticating...' : 'Sign In'}</span>
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="mt-6 text-center border-t border-slate-800/80 pt-4">
              <p className="text-xs text-slate-400">
                Don't have an account?{' '}
                <Link to="/register" className="text-brand-400 font-semibold hover:underline">
                  Create an account
                </Link>
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
