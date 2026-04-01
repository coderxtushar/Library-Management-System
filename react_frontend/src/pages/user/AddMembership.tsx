import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserPlus, CalendarRange, CheckCircle, AlertCircle, Copy, Check } from 'lucide-react';

export default function AddMembership() {
  const [duration, setDuration] = useState('6M');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const { token, user } = useAuth();

  useEffect(() => {
    if (!token) return;
    fetch('http://localhost:5000/api/user/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setProfile(data))
      .catch(console.error);
  }, [token]);

  const handleCopy = () => {
    if (profile?.membershipNumber) {
      navigator.clipboard.writeText(profile.membershipNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddMembership = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (!duration) {
        throw new Error('Please select a membership duration.');
      }

      const res = await fetch('http://localhost:5000/api/user/membership/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ duration })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || 'Failed to add membership.');
      
      setSuccess(data.message);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Subscribe Membership</h2>
          <p className="text-slate-500 font-medium">Activate a new membership plan immediately</p>
        </div>
        
        {profile?.membershipNumber && (
          <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-[20px] border border-indigo-100 shadow-sm transition-all hover:shadow-md group">
             <span className="text-xs font-bold uppercase tracking-widest opacity-70">ID:</span>
             <span className="text-sm font-bold tracking-wider">{profile.membershipNumber}</span>
             <button onClick={handleCopy} className="ml-2 p-1.5 hover:bg-indigo-100 rounded-md transition-colors text-indigo-500 hover:text-indigo-800" title="Copy Membership ID">
               {copied ? <Check size={16} /> : <Copy size={16} />}
             </button>
          </div>
        )}
      </div>

      <div className="card-minimal p-10 bg-white border-slate-100 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 text-emerald-50 opacity-20">
           <UserPlus size={240} />
        </div>
        
        <div className="relative">
          {error && (
            <div className="mb-8 bg-rose-50 text-rose-600 border border-rose-100 p-5 rounded-[24px] font-semibold flex items-center gap-4 text-sm animate-in zoom-in duration-300">
              <AlertCircle className="text-rose-500" size={20} />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-8 bg-emerald-50 text-emerald-700 border border-emerald-100 p-5 rounded-[24px] font-semibold flex items-center gap-4 text-sm animate-in zoom-in duration-300">
              <CheckCircle className="text-emerald-500" size={20} />
              {success}
            </div>
          )}

          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Subscriber Name *</label>
                <input type="text" value={user?.name || ''} readOnly disabled className="w-full py-4 px-5 bg-slate-100/50 border-0 font-semibold text-slate-600 rounded-2xl opacity-80 cursor-not-allowed" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Subscriber Context *</label>
                <input type="text" value="Premium Connect" readOnly disabled className="w-full py-4 px-5 bg-slate-100/50 border-0 font-semibold text-slate-600 rounded-2xl opacity-80 cursor-not-allowed uppercase" />
              </div>
            </div>

            <form onSubmit={handleAddMembership} className="space-y-8 bg-slate-50 p-8 rounded-[32px] border border-slate-100">
              <div className="space-y-4">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1">Select Duration *</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className={`flex items-center justify-center gap-3 p-5 rounded-[24px] border-2 transition-all cursor-pointer font-bold text-sm ${duration === '6M' ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xl shadow-indigo-600/10' : 'bg-white border-transparent text-slate-500 hover:bg-slate-100'}`}>
                    <input type="radio" value="6M" checked={duration === '6M'} onChange={() => setDuration('6M')} className="hidden" />
                    6 Months
                  </label>
                  <label className={`flex items-center justify-center gap-3 p-5 rounded-[24px] border-2 transition-all cursor-pointer font-bold text-sm ${duration === '1Y' ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xl shadow-indigo-600/10' : 'bg-white border-transparent text-slate-500 hover:bg-slate-100'}`}>
                    <input type="radio" value="1Y" checked={duration === '1Y'} onChange={() => setDuration('1Y')} className="hidden" />
                    1 Year
                  </label>
                  <label className={`flex items-center justify-center gap-3 p-5 rounded-[24px] border-2 transition-all cursor-pointer font-bold text-sm ${duration === '2Y' ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xl shadow-indigo-600/10' : 'bg-white border-transparent text-slate-500 hover:bg-slate-100'}`}>
                    <input type="radio" value="2Y" checked={duration === '2Y'} onChange={() => setDuration('2Y')} className="hidden" />
                    2 Years
                  </label>
                </div>
              </div>

              <div className="pt-4">
                <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-5 rounded-[24px] font-bold text-xs uppercase tracking-[0.2em] transition-all shadow-xl active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3">
                  <CalendarRange size={18} />
                  {loading ? 'Processing...' : 'Activate Membership'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
