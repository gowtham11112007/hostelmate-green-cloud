import { useState } from 'react';
import { motion } from 'framer-motion';
import { Leaf, Eye, EyeOff, ArrowRight, LogIn, Lock } from 'lucide-react';
import { supabase, HOSTEL } from '../lib/supabase';

export function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Email and password are required.'); return; }

    setLoading(true);
    try {
      const { data, error: sbError } = await supabase.from('students').select('*').eq('email', email.trim()).single();
      if (sbError || !data) throw new Error('No account found with this email.');
      
      if (data.password !== password) {
        throw new Error('Incorrect password. Please try again.');
      }
      
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-5 relative overflow-hidden">
      <div className="app-bg" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-brand-300/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-56 h-56 bg-indigo-300/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />

      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="w-full max-w-md relative z-10">
        <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.1 }} className="w-18 h-18 rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-brand-500/30">
          <Leaf className="w-9 h-9 text-white" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">HostelMate</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Student Portal · {HOSTEL.name}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="clay-card p-7 space-y-6">
          <div className="flex items-center justify-center gap-2 text-slate-700 dark:text-slate-200 font-extrabold text-base pb-2 border-b border-slate-100 dark:border-slate-800">
            <LogIn className="w-5 h-5 text-brand-500" /><span>Student Sign In</span>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1.5 ml-1">Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@college.edu" className="clay-input" />
            </div>
            <div className="relative">
              <label className="text-xs font-bold text-slate-500 block mb-1.5 ml-1">Password</label>
              <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="clay-input pr-12" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 bottom-3.5 text-slate-400 hover:text-slate-600 transition-colors">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/60 text-rose-700 text-xs font-bold">{error}</motion.div>}
            <button type="submit" disabled={loading} className="clay-btn w-full py-4 text-sm">
              {loading ? <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white" style={{ animation: 'spin-slow 0.8s linear infinite' }} /> : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-slate-500 dark:text-slate-400 text-xs font-medium flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" /><p>Student accounts are created by Hostel Staff. Contact your hostel administrator if you need login credentials.</p>
          </div>
        </motion.div>
        <p className="text-center text-xs font-medium text-slate-400 mt-6">{HOSTEL.name} · SDG 11 & 12 Aligned</p>
      </motion.div>
    </div>
  );
}
