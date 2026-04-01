import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Calendar, Hash, User, BookOpen, ChevronRight } from 'lucide-react';

export default function ReturnBook() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedTxId, setSelectedTxId] = useState('');

  const [actualReturnDate, setActualReturnDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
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
  }, [token, user]);

  const selectedTx = transactions.find(t => t._id === selectedTxId);

  useEffect(() => {
    if (selectedTx) {
      const defaultReturnDate = selectedTx.returnDate ? selectedTx.returnDate.split('T')[0] : new Date().toISOString().split('T')[0];
      setActualReturnDate(defaultReturnDate);
      setError('');
    } else {
      setActualReturnDate('');
    }
  }, [selectedTxId]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTx) {
      setError('Please select a valid book transaction to return.');
      return;
    }
    if (!actualReturnDate) {
      setError('Return Date is mandatory.');
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/transactions/return/${selectedTx._id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ actualReturnDate })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to process return.');

      // Proceed to Fine Pay stage with validated transaction, preserving populated metadata
      navigate('/pay-fine', { state: { tx: { ...selectedTx, fine: data.fine } } });
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Return Book</h2>
          <p className="text-slate-500 font-medium">Select an issued book and confirm its return details</p>
        </div>
      </div>

      <div className="card-minimal p-10 bg-white border-slate-100 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 text-slate-50 opacity-50">
          <BookOpen size={240} />
        </div>

        <div className="relative">
          {error && (
            <div className="mb-8 bg-rose-50 text-rose-600 border border-rose-100 p-5 rounded-[24px] font-semibold flex items-center gap-4 text-sm animate-in zoom-in duration-300">
              <AlertCircle className="text-rose-500" size={20} />
              {error}
            </div>
          )}

          <form onSubmit={handleConfirm} className="space-y-8 relative">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1">Name of Book * (Required)</label>
                <select
                  value={selectedTxId}
                  onChange={(e) => setSelectedTxId(e.target.value)}
                  className="w-full py-4 px-5 bg-slate-50 border-0 font-semibold text-slate-900 rounded-2xl focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose a book to return --</option>
                  {transactions.map(tx => (
                    <option key={tx._id} value={tx._id}>
                      {tx.bookId?.title} (Issued: {new Date(tx.issueDate).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1 flex items-center gap-2">
                  <User size={12} /> Author Name (Auto-populated)
                </label>
                <input
                  type="text"
                  value={selectedTx?.bookId?.author || ''}
                  readOnly
                  className="w-full py-4 px-5 bg-slate-100/50 border-0 font-semibold text-slate-500 rounded-2xl cursor-not-allowed opacity-80"
                  placeholder="Author auto-populates"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1 flex items-center gap-2">
                  <Hash size={12} /> Serial No (Mandatory)
                </label>
                <input
                  type="text"
                  value={selectedTx?.bookId?._id || ''}
                  readOnly
                  className="w-full py-4 px-5 bg-slate-100/50 border-0 font-bold text-slate-500 rounded-2xl cursor-not-allowed opacity-80 uppercase tracking-widest text-xs"
                  placeholder="Serial No auto-populates"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1 flex items-center gap-2">
                  <Calendar size={12} /> Issue Date (Auto-populated)
                </label>
                <input
                  type="text"
                  value={selectedTx ? new Date(selectedTx.issueDate).toLocaleDateString() : ''}
                  readOnly
                  className="w-full py-4 px-5 bg-slate-100/50 border-0 font-semibold text-slate-500 rounded-2xl cursor-not-allowed opacity-80"
                  placeholder="Issue Date auto-populates"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1 flex items-center gap-2 text-indigo-600">
                  <Calendar size={12} /> Return Date (Editable)
                </label>
                <input
                  type="date"
                  value={actualReturnDate}
                  onChange={(e) => setActualReturnDate(e.target.value)}
                  className="w-full py-4 px-5 bg-white border border-indigo-100 font-semibold text-slate-900 rounded-2xl focus:ring-2 focus:ring-indigo-500 shadow-sm"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex justify-end">
              <button type="submit" className="btn-primary py-5 px-10 shadow-xl shadow-indigo-600/20 text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-3 w-full md:w-auto justify-center">
                Confirm Return Details <ChevronRight size={18} />
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
