import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Library, LogIn, ShieldCheck, User, Lock } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const success = await login(username, password);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Access Denied: Credentials not recognized by system audit.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden font-inter selection:bg-indigo-500 selection:text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,_var(--tw-gradient-stops))] from-indigo-600/10 via-transparent to-transparent" />
      
      <div className="w-full max-w-md p-8 relative animate-in fade-in zoom-in duration-700">
        <div className="card-minimal p-10 bg-white/95 backdrop-blur-xl border-white shadow-2xl shadow-indigo-500/10 rounded-[32px]">
          <div className="flex flex-col items-center mb-10">
            <div className="bg-indigo-600 p-4 rounded-3xl text-white shadow-xl shadow-indigo-600/30 mb-6 scale-110">
               <Library size={32} strokeWidth={2} />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tighter mb-2">Library Login</h1>
            <p className="text-slate-500 font-medium text-center text-sm px-4">Sign in to access the Library Management System.</p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl text-xs font-semibold uppercase tracking-widest flex items-center gap-3 animate-in shake duration-500">
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-2 group">
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-[0.2em] px-1 transition-colors group-focus-within:text-indigo-600">Credential Account</label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-indigo-600" />
                  <input 
                    type="text" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    placeholder="Enter system alias..." 
                    className="!pl-16 py-4 bg-slate-50 border-slate-100 font-normal focus:bg-white focus:shadow-lg focus:shadow-indigo-500/5 transition-all text-sm w-full rounded-2xl outline-none border transition-all"
                    required 
                  />
                </div>
              </div>

              <div className="space-y-2 group">
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-[0.2em] px-1 transition-colors group-focus-within:text-indigo-600">Core Access Key</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-indigo-600" />
                  <input 
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    placeholder="Enter security key..." 
                    className="!pl-16 py-4 bg-slate-50 border-slate-100 font-normal focus:bg-white focus:shadow-lg focus:shadow-indigo-500/5 transition-all text-sm w-full rounded-2xl outline-none border transition-all"
                    required 
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary py-4 text-xs font-bold uppercase tracking-[0.2em] shadow-2xl shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center gap-4 group"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Establish Session
                  <LogIn size={16} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-10 border-t border-slate-50 flex flex-col items-center gap-4 text-center">
             <div className="flex items-center gap-2 text-slate-400">
                <ShieldCheck size={14} />
                <p className="text-[10px] font-semibold uppercase tracking-widest">End-to-End Encrypted Audit</p>
             </div>
             <p className="text-[10px] text-slate-300 font-medium leading-relaxed">System monitoring in effect. All unauthorized attempts will be flagged to central administration.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
