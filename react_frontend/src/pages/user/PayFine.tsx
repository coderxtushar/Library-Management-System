import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, IndianRupee, CheckCircle, ArrowLeft, Edit3 } from 'lucide-react';

export default function PayFine() {
  const { token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const tx = location.state?.tx;

  const [remarks, setRemarks] = useState('');
  const [finePaid, setFinePaid] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // If accessed directly without a transaction, show an error and redirect
  if (!tx) {
    return (
      <div className="p-10 text-center space-y-4">
        <AlertCircle size={48} className="mx-auto text-rose-500" />
        <h2 className="text-xl font-bold">No Transaction Data</h2>
        <p className="text-slate-500">Please start the return process from the Return Book page.</p>
        <button onClick={() => navigate('/return')} className="btn-primary py-2 px-6">Go Back</button>
      </div>
    );
  }

  const handleCompleteReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Exact requirement: For a pending fine, the paid fine check box needs to be selected
    if (tx.fine > 0 && !finePaid) {
      setError('You must check the "Fine Paid" box to successfully complete the return book transaction.');
      return;
    }

    setLoading(true);
    
    try {
      const res = await fetch(`http://localhost:5000/api/transactions/pay-fine/${tx._id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ remarks })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to complete the return.');
      
      setSuccess('Book successfully returned and transaction completed!');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch(err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Fine Settlement</h2>
          <p className="text-slate-500 font-medium">Finalize the reconciliation of your library return processing</p>
        </div>
      </div>

      <div className="card-minimal p-10 bg-white border-slate-100 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 text-amber-50 opacity-20">
           <IndianRupee size={240} />
        </div>
        
        <div className="relative">
          {error && (
            <div className="mb-8 bg-rose-50 text-rose-600 border border-rose-100 p-5 rounded-[24px] font-semibold flex items-center gap-4 text-sm animate-in zoom-in duration-300">
              <AlertCircle className="text-rose-500 flex-shrink-0" size={20} />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-8 bg-emerald-50 text-emerald-700 border border-emerald-100 p-5 rounded-[24px] font-semibold flex items-center gap-4 text-sm animate-in zoom-in duration-300">
              <CheckCircle className="text-emerald-500 flex-shrink-0" size={20} />
              {success}
            </div>
          )}

          <form onSubmit={handleCompleteReturn} className="space-y-8">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 pb-8 border-b border-slate-100">
               <div className="space-y-2">
                 <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Name of Book (Populated)</label>
                 <input type="text" value={tx.bookId?.title || 'Unknown Book'} readOnly className="w-full py-4 px-5 bg-slate-100/50 border-0 font-semibold text-slate-600 rounded-2xl opacity-80 cursor-not-allowed" />
               </div>
               <div className="space-y-2">
                 <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Serial No (Populated)</label>
                 <input type="text" value={tx.bookId?._id || tx.bookId || 'Unknown'} readOnly className="w-full py-4 px-5 bg-slate-100/50 border-0 font-semibold text-slate-600 rounded-2xl opacity-80 cursor-not-allowed uppercase text-xs" />
               </div>
            </div>

            <div className={`p-8 rounded-[32px] border ${tx.fine > 0 ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'} flex flex-col md:flex-row items-center justify-between gap-6`}>
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${tx.fine > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>Fine Calculated</p>
                <div className="flex items-center gap-2">
                  <span className={`text-4xl font-extrabold tracking-tighter ${tx.fine > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    ₹{tx.fine}
                  </span>
                </div>
                {tx.fine === 0 && <p className="text-emerald-600 font-medium text-sm mt-2">No late fines calculated. Ready to complete.</p>}
              </div>

              {tx.fine > 0 && (
                <label className="flex items-center gap-4 bg-white p-5 rounded-[24px] shadow-sm cursor-pointer border-2 border-transparent hover:border-amber-100 transition-all flex-shrink-0">
                  <input type="checkbox" checked={finePaid} onChange={(e) => setFinePaid(e.target.checked)} className="w-6 h-6 text-amber-500 border-slate-300 rounded-lg focus:ring-amber-500" />
                  <span className="font-bold text-slate-600">I confirm the fine is paid</span>
                </label>
              )}
            </div>

            <div className="space-y-3">
               <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1 flex items-center gap-2">
                 <Edit3 size={12} /> Remarks (Optional)
               </label>
               <textarea 
                 value={remarks} 
                 onChange={(e) => setRemarks(e.target.value)} 
                 placeholder="Enter any additional settlement remarks..."
                 className="w-full py-4 px-5 bg-white border border-slate-200 font-semibold text-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 resize-none h-32"
               />
            </div>

            <div className="pt-6 border-t border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
               <button type="button" onClick={() => navigate('/return')} className="text-sm font-bold text-slate-400 hover:text-slate-600 flex items-center gap-2 px-4 py-2">
                 <ArrowLeft size={16} /> Edit Return Details
               </button>
               <button type="submit" disabled={loading} className={`py-5 px-10 rounded-[24px] text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl transition-all ${tx.fine > 0 && !finePaid ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' : 'bg-slate-900 hover:bg-black text-white hover:scale-[1.02]'}`}>
                 {loading ? 'Processing...' : 'Confirm & Reconcile Transaction'} <CheckCircle size={18} />
               </button>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  );
}
