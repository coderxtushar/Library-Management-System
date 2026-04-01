import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { IndianRupee, CheckCircle, Clock, BookOpen, AlertCircle, Info, ChevronRight, User, Hash, Calendar } from 'lucide-react';

export default function ReturnBook() {
  const { user, token } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedTx, setSelectedTx] = useState<any>(null);
  
  const [actualReturnDate, setActualReturnDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [finePaid, setFinePaid] = useState(false);
  const [fine, setFine] = useState(0);
  
  const [phase, setPhase] = useState<1 | 2>(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchTransactions = () => {
    fetch('http://localhost:5000/api/transactions', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        const userId = user?.id;
        const activeTxs = data.filter((tx: any) => 
           tx.status === 'issued' &&
           (user?.role === 'admin' || tx.userId?._id === userId)
        );
        setTransactions(activeTxs);
      })
      .catch(console.error);
  };

  useEffect(() => {
    if (token && user) fetchTransactions();
  }, [token, user]);

  const handleSelectTx = (tx: any) => {
    setSelectedTx(tx);
    const defaultReturnDate = tx.returnDate ? tx.returnDate.split('T')[0] : new Date().toISOString().split('T')[0];
    setActualReturnDate(defaultReturnDate); 
    setRemarks('');
    setFinePaid(false);
    setPhase(1);
    setMessage('');
    setError('');
  };

  const processReturn = async () => {
    setError('');
    if (!actualReturnDate) {
       setError('Please enter the actual return date.');
       return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/transactions/return/${selectedTx._id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ actualReturnDate, remarks })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to process return. Please try again.');

      setSelectedTx(data);
      setFine(data.fine || 0);
      setPhase(2);
      
      if (data.fine > 0) {
        setError('A late fine has been calculated. Please confirm payment to complete the return.');
      } else {
        setMessage('Return date recorded. Please confirm to complete.');
      }
    } catch(err: any) {
      setError(err.message);
    }
  };

  const processFinePay = async () => {
    setError('');
    if (fine > 0 && !finePaid) {
      setError('Please confirm that the fine has been paid before completing the return.');
      return;
    }
    
    try {
      const res = await fetch(`http://localhost:5000/api/transactions/pay-fine/${selectedTx._id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ remarks })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to complete the return. Please try again.');
      
      setMessage('Book returned successfully!');
      setTimeout(() => {
        setSelectedTx(null);
        setPhase(1);
        setFine(0);
        fetchTransactions();
      }, 2000);
    } catch(err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Return Books</h2>
          <p className="text-slate-500 font-medium">View your currently borrowed books and return them here</p>
        </div>
      </div>

      {!selectedTx ? (
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="flex items-center justify-between border-b border-slate-50 pb-4">
             <h3 className="text-xl font-bold text-slate-900 tracking-tight">Currently Borrowed Books</h3>
             <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">{transactions.length} book(s) issued</span>
          </div>
          {transactions.length === 0 ? (
            <div className="card-minimal p-20 text-center flex flex-col items-center border-slate-100 bg-white shadow-sm rounded-[32px]">
                <div className="bg-slate-50 p-6 rounded-full text-slate-300 mb-4 animate-bounce">
                  <CheckCircle size={48} strokeWidth={1} />
                </div>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">You have no books currently issued.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {transactions.map(tx => (
                <div key={tx._id} className="card-minimal p-8 bg-white border-slate-100 group hover:shadow-2xl transition-all duration-500 cursor-pointer rounded-[32px]" onClick={() => handleSelectTx(tx)}>
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-amber-100/50 p-4 rounded-2xl text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition-all shadow-sm">
                       <BookOpen size={24} strokeWidth={2} />
                    </div>
                    <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border ${new Date(tx.returnDate) < new Date() ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-indigo-50 text-indigo-700 border-indigo-100'}`}>
                       Due {new Date(tx.returnDate).toLocaleDateString()}
                    </div>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors truncate">{tx.bookId?.title}</h4>
                  <p className="text-sm text-slate-400 font-semibold mb-6 uppercase tracking-tight">{tx.bookId?.author}</p>
                  
                  <div className="mb-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                     <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 uppercase flex-shrink-0 animate-pulse">{tx.userId?.name?.charAt(0)}</div>
                        <p className="text-xs font-bold text-slate-600 truncate">Member: {tx.userId?.name}</p>
                     </div>
                  </div>

                  <button className="w-full py-4 bg-slate-50 group-hover:bg-indigo-600 text-slate-500 group-hover:text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest shadow-sm group-hover:shadow-indigo-600/20 transition-all flex items-center justify-center gap-2">
                    Return This Book <ChevronRight size={14} strokeWidth={3} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="card-minimal p-10 bg-white border-slate-100 rounded-[32px] shadow-sm">
          {phase === 1 ? (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-12">
               <div className="flex items-center gap-4 border-b border-slate-50 pb-8">
                  <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-600/20"><BookOpen size={28} strokeWidth={2} /></div>
                  <div>
                    <h3 className="text-3xl font-bold text-slate-900 tracking-tighter">Book Return — Step 1</h3>
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest opacity-60">Transaction ID: {selectedTx._id}</p>
                  </div>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                 {[
                   { label: 'Book Title', value: selectedTx.bookId?.title, icon: BookOpen },
                   { label: 'Author', value: selectedTx.bookId?.author, icon: User },
                   { label: 'Book ID', value: selectedTx.bookId?._id, icon: Hash },
                   { label: 'Date Issued', value: new Date(selectedTx.issueDate).toLocaleDateString(), icon: Calendar }
                 ].map((item, i) => (
                   <div key={i} className="space-y-3 bg-slate-50 border border-slate-100 p-6 rounded-[24px]">
                      <div className="flex items-center gap-2 text-slate-400">
                         <item.icon size={14} />
                         <p className="text-[10px] font-bold uppercase tracking-widest">{item.label}</p>
                      </div>
                      <p className="text-sm font-bold text-slate-800 leading-tight">{item.value}</p>
                   </div>
                 ))}
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-4">
                  <div className="space-y-4 max-w-md">
                     <label className="block text-slate-700 text-xs font-bold uppercase tracking-widest opacity-60 flex items-center gap-2">
                        Actual Return Date 
                        <Clock size={14} />
                     </label>
                     <input 
                        type="date" 
                        value={actualReturnDate} 
                        onChange={e => setActualReturnDate(e.target.value)} 
                        required 
                        className="py-4 px-6 font-bold text-slate-900 border-indigo-200 rounded-2xl focus:ring-4 focus:ring-indigo-50 shadow-sm transition-all" 
                     />
                     <div className="flex items-start gap-4 p-5 bg-indigo-50 border border-indigo-100/50 rounded-2xl mt-4">
                       <Info size={20} className="text-indigo-600 mt-0.5 shrink-0" />
                       <div>
                          <p className="text-[11px] font-bold text-indigo-700 uppercase tracking-tight mb-1">Policy Reminder</p>
                          <p className="text-[11px] font-semibold text-indigo-600 leading-relaxed uppercase tracking-tighter">A late fine will be calculated automatically if the book is returned after the due date.</p>
                       </div>
                     </div>
                  </div>

                  <div className="space-y-4">
                     <div className="flex justify-between items-center px-1">
                        <label className="text-slate-700 text-xs font-bold uppercase tracking-widest opacity-60">Remarks</label>
                        <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter">Optional</span>
                     </div>
                     <textarea 
                        value={remarks} 
                        onChange={e => setRemarks(e.target.value)} 
                        className="h-full min-h-[160px] bg-slate-50 border-0 rounded-2xl font-normal p-6 focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner" 
                        placeholder="Any notes about the book condition or reason for return..."
                     ></textarea>
                  </div>
               </div>

               {error && <div className="text-rose-600 bg-rose-50 border border-rose-100 p-5 rounded-[24px] font-bold flex items-center gap-4 text-sm animate-in shake duration-500 shadow-sm"><AlertCircle size={20} /> {error}</div>}
               
               <div className="flex gap-6 pt-10 border-t border-slate-50">
                 <button onClick={processReturn} className="btn-primary py-5 px-12 shadow-2xl shadow-indigo-600/20 text-xs tracking-[0.2em] uppercase font-bold">Check Fine & Continue</button>
                 <button onClick={() => setSelectedTx(null)} className="px-10 py-5 bg-slate-100 text-slate-500 font-bold rounded-[20px] hover:bg-slate-200 transition-all text-xs tracking-widest uppercase">Cancel</button>
               </div>
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in-98 duration-500 bg-indigo-50/20 p-12 border border-slate-100 rounded-[40px] shadow-sm relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 text-slate-200 transition-transform hover:scale-110 duration-700 opacity-20">
                  <IndianRupee size={220} strokeWidth={2} />
               </div>
               
               <div className="relative space-y-12">
                 <div className="flex items-center justify-between">
                    <div>
                       <h3 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Book Return — Step 2</h3>
                       <p className="text-slate-500 font-semibold uppercase text-[10px] tracking-widest opacity-60">Confirm fine payment and complete the return.</p>
                    </div>
                    <div className="bg-emerald-600/10 text-emerald-600 px-6 py-2 rounded-full font-bold text-[10px] uppercase tracking-widest border border-emerald-600/20">
                       Final Step
                    </div>
                 </div>

                 <div className="flex items-center gap-6 p-6 bg-white/40 border border-white rounded-[24px]">
                    <div className="bg-white p-4 rounded-xl shadow-sm text-indigo-600">
                       <BookOpen size={24} />
                    </div>
                    <div className="overflow-hidden">
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Book Being Returned</p>
                       <h4 className="text-lg font-bold text-slate-900 tracking-tight truncate">{selectedTx.bookId?.title}</h4>
                       <p className="text-[10px] font-bold text-slate-500 uppercase opacity-60 truncate">ID: {selectedTx.bookId?._id} | Borrowed by {selectedTx.userId?.name}</p>
                    </div>
                 </div>
                 
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                   <div className="space-y-8">
                      <div className="p-10 bg-white border border-slate-100 rounded-[32px] shadow-2xl shadow-slate-100 space-y-4">
                         <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Late Fine</span>
                            <div className={`p-2.5 rounded-2xl bg-opacity-20 ${fine > 0 ? 'bg-rose-500 text-rose-600' : 'bg-emerald-500 text-emerald-600'}`}>
                               <IndianRupee size={24} strokeWidth={2.5} />
                            </div>
                         </div>
                         <p className={`text-6xl font-bold tracking-tighter ${fine > 0 ? 'text-rose-600' : 'text-emerald-500'}`}>₹{fine.toFixed(2)}</p>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-4">{fine > 0 ? 'Fine must be paid before completing return' : 'No fine — return on time!'}</p>
                      </div>

                      <div className="space-y-4 bg-white/50 p-6 rounded-3xl border border-white">
                         <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2">Final Remarks</label>
                          <textarea 
                             value={remarks} 
                             onChange={e => setRemarks(e.target.value)} 
                             className="w-full min-h-[100px] bg-slate-50 border-0 rounded-2xl font-normal p-4 focus:bg-white focus:ring-2 focus:ring-indigo-50 transition-all shadow-inner text-sm text-slate-600" 
                             placeholder="Add any final notes here..."
                          ></textarea>
                      </div>
                   </div>

                   <div className="flex flex-col justify-between">
                     <div className="space-y-8">
                        <div 
                          className={`p-10 rounded-[40px] border-4 border-dashed transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-8 group hover:scale-[1.02] ${finePaid ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xl shadow-emerald-600/30' : 'bg-white border-slate-100 hover:border-indigo-600'}`}
                          onClick={() => setFinePaid(!finePaid)}
                        >
                           <div className={`w-24 h-24 rounded-full border-4 flex items-center justify-center transition-all duration-700 ${finePaid ? 'bg-white border-white scale-110' : 'border-slate-50 bg-slate-50 group-hover:bg-indigo-50 group-hover:border-indigo-600'}`}>
                              <CheckCircle size={48} className={finePaid ? 'text-emerald-600' : 'text-slate-200 group-hover:text-indigo-600'} strokeWidth={2} />
                           </div>
                           <div className="text-center">
                              <p className={`text-2xl font-bold tracking-tight mb-2 transition-all ${finePaid ? 'text-white' : 'text-slate-900'}`}>
                                {fine > 0 ? 'Fine Paid' : 'Confirm Return'}
                              </p>
                              <p className={`text-[10px] font-bold uppercase tracking-[0.35em] transition-all ${finePaid ? 'text-white/70' : 'text-slate-400'}`}>
                                {finePaid ? (fine > 0 ? 'Payment Confirmed' : 'Return Confirmed') : (fine > 0 ? 'Click to confirm payment' : 'Click to confirm')}
                              </p>
                           </div>
                        </div>

                       {error && <div className="p-5 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl font-bold flex items-center gap-4 text-[11px] uppercase tracking-tight animate-in slide-in-from-top-2"><AlertCircle size={20} /> {error}</div>}
                       {message && <div className="p-5 bg-emerald-600 text-white rounded-3xl font-bold flex items-center gap-4 text-[11px] uppercase tracking-tight animate-in zoom-in shadow-xl shadow-emerald-600/20"><CheckCircle size={20} /> {message}</div>}
                     </div>

                     <button onClick={processFinePay} className="w-full bg-slate-900 hover:bg-black text-white py-6 rounded-[24px] font-bold text-xs uppercase tracking-[0.25em] transition-all shadow-xl hover:shadow-2xl active:scale-[0.98] mt-12 flex items-center justify-center gap-4">
                        Complete Return <ChevronRight size={18} strokeWidth={3} />
                     </button>
                   </div>
                 </div>
               </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
