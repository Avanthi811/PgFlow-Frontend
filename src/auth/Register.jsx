import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Lock, Mail, User as UserIcon, Shield, ArrowRight, AlertCircle } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // 'user' or 'owner'
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, register } = useAuth();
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

    if (!name || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await register(name, email, password, role);
      const userRole = res.user?.role || role;
      if (userRole === 'owner') {
        navigate('/owner/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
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
            Join PGFlow Today.
          </h2>
          <p className="text-slate-400 text-sm max-w-md leading-relaxed">
            Create an account as a PG Owner to manage properties, rooms, payments & analytics, or as a User/Tenant to manage rent payments, room information & complaints.
          </p>
        </div>

        {/* Register Panel Right Column */}
        <div className="md:col-span-6 flex flex-col justify-center">
          <div className="glass-panel p-8 w-full">
            
            <h3 className="text-xl font-bold text-white mb-2">
              Create Account
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Select your account type and fill in your details below.
            </p>

            {/* Role Selector Pills */}
            <div className="flex bg-slate-950/60 p-1.5 rounded-xl border border-slate-850 mb-6">
              <button 
                type="button"
                onClick={() => setRole('user')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  role === 'user' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserIcon size={13} />
                User (Tenant)
              </button>
              <button 
                type="button"
                onClick={() => setRole('owner')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  role === 'owner' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Shield size={13} />
                PG Owner
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-rose-400 text-xs">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <UserIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                  <input 
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Rahul Sharma"
                    className="glass-input-icon text-sm w-full"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="e.g. rahul@pgflow.com"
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
                    placeholder="Minimum 6 characters"
                    className="glass-input-icon text-sm w-full"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Creating Account...' : `Register as ${role === 'owner' ? 'PG Owner' : 'Tenant'}`}</span>
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="mt-6 text-center border-t border-slate-800/80 pt-4">
              <p className="text-xs text-slate-400">
                Already have an account?{' '}
                <Link to="/login" className="text-brand-400 font-semibold hover:underline">
                  Sign In
                </Link>
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
