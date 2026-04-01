import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Search, CheckCircle, AlertCircle, CalendarRange } from 'lucide-react';

export default function UpdateMembership() {
  const [membershipNumber, setMembershipNumber] = useState('');
  const [userData, setUserData] = useState<any>(null);
  
  const [action, setAction] = useState<'extend' | 'cancel'>('extend');
  const [duration, setDuration] = useState('6');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { token } = useAuth();

  const handleFetchMembership = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!membershipNumber.trim()) {
      setError('Membership Number is mandatory.');
      return;
    }
    
    setError('');
    setSuccess('');
    setUserData(null);
    setLoading(true);

    try {
      const res = await fetch(`http://localhost:5000/api/user/membership/${encodeURIComponent(membershipNumber.trim())}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || 'Failed to fetch membership details.');
      
      setUserData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/user/membership/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ membershipNumber: membershipNumber.trim(), action, duration })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || 'Failed to update membership.');
      
      setSuccess(data.message);
      if (action === 'cancel') {
        setUserData({ ...userData, membershipId: null });
      }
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
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Update Membership</h2>
          <p className="text-slate-500 font-medium">Extend or cancel your current library membership</p>
        </div>
      </div>

      <div className="card-minimal p-10 bg-white border-slate-100 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 text-indigo-50 opacity-10">
           <Shield size={240} />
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
            <div className="w-full">
              <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1 mb-2 block">Membership Number *</label>
              <form onSubmit={handleFetchMembership} className="flex gap-4">
                <div className="relative flex-1">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    value={membershipNumber} 
                    onChange={e => setMembershipNumber(e.target.value)} 
                    placeholder="Enter your mandatory membership number..." 
                    className="w-full !pl-14 py-4 bg-slate-50 border-0 font-semibold rounded-[20px] focus:ring-2 focus:ring-indigo-500 text-slate-900 placeholder:font-normal placeholder:text-sm" 
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary py-4 px-8 min-w-[120px] shadow-lg shadow-indigo-600/20 text-xs font-bold uppercase tracking-widest disabled:opacity-50">
                  {loading ? 'Fetching...' : 'Verify'}
                </button>
              </form>
              <p className="text-xs text-slate-400 mt-3 px-2 font-medium">Membership Number is mandatory, based on which the rest of the fields are populated.</p>
            </div>

            {userData && (
              <div className="animate-in fade-in slide-in-from-bottom-2 pt-8 border-t border-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Member Name (Populated)</label>
                    <input type="text" value={userData.name} readOnly disabled className="w-full py-4 px-5 bg-slate-100/50 border-0 font-semibold text-slate-600 rounded-2xl opacity-80 cursor-not-allowed" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Current Plan (Populated)</label>
                    <input type="text" value={userData.membershipId?.name || 'No Active Plan'} readOnly disabled className="w-full py-4 px-5 bg-slate-100/50 border-0 font-semibold text-slate-600 rounded-2xl opacity-80 cursor-not-allowed uppercase" />
                  </div>
                </div>

                <form onSubmit={handleUpdate} className="space-y-8 bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                  <div className="space-y-4">
                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1">Choose Action</label>
                    <div className="grid grid-cols-2 gap-4">
                      <label className={`flex items-center justify-center gap-3 p-5 rounded-[24px] border-2 transition-all cursor-pointer font-bold text-sm ${action === 'extend' ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xl shadow-indigo-600/10' : 'bg-white border-transparent text-slate-500 hover:bg-slate-100'}`}>
                        <input type="radio" value="extend" checked={action === 'extend'} onChange={() => setAction('extend')} className="hidden" />
                        Extend Membership
                      </label>
                      <label className={`flex items-center justify-center gap-3 p-5 rounded-[24px] border-2 transition-all cursor-pointer font-bold text-sm ${action === 'cancel' ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-xl shadow-rose-500/10' : 'bg-white border-transparent text-slate-500 hover:bg-slate-100'}`}>
                        <input type="radio" value="cancel" checked={action === 'cancel'} onChange={() => setAction('cancel')} className="hidden" />
                        Cancel Membership
                      </label>
                    </div>
                  </div>

                  {action === 'extend' && (
                    <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
                      <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1">Extension Duration</label>
                      <select 
                        value={duration} 
                        onChange={e => setDuration(e.target.value)} 
                        className="w-full py-4 px-6 bg-white border-0 font-semibold text-slate-700 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="1">One Month</option>
                        <option value="3">Three Months</option>
                        <option value="6">Six Months (Default)</option>
                        <option value="12">One Year</option>
                      </select>
                    </div>
                  )}

                  <div className="pt-4">
                    <button type="submit" disabled={loading} className="w-full bg-slate-900 hover:bg-black text-white py-5 rounded-[24px] font-bold text-xs uppercase tracking-[0.2em] transition-all shadow-xl active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3">
                      <CalendarRange size={18} />
                      {loading ? 'Processing...' : action === 'extend' ? 'Confirm Extension' : 'Confirm Cancellation'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
