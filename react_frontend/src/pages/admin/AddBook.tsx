import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BookPlus, CheckCircle, AlertCircle, Library } from 'lucide-react';

export default function AddBook() {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('book');
  const [totalCopies, setTotalCopies] = useState<number | ''>('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { token } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim() || !author.trim() || !category || totalCopies === '' || totalCopies < 1) {
      setError('Please fill in all fields before submitting.');
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/admin/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, author, category, totalCopies })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to add the book. Please try again.');
      }

      setSuccess(`"${title}" has been added to the library successfully.`);
      setTitle('');
      setAuthor('');
      setCategory('book');
      setTotalCopies('');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Add New Book</h2>
          <p className="text-slate-500 font-medium">Add a new book or media item to the library collection.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="md:col-span-2">
          <div className="card-minimal p-10 bg-white border-slate-100 relative overflow-hidden">
             <div className="absolute -right-10 -bottom-10 text-indigo-50 opacity-10">
                <Library size={240} />
             </div>
             
             <div className="relative">
                {success && (
                  <div className="mb-8 bg-emerald-50 text-emerald-700 border border-emerald-100 p-5 rounded-[24px] font-semibold flex items-center gap-4 text-sm animate-in zoom-in duration-300">
                    <CheckCircle className="text-emerald-500" size={20} />
                    {success}
                  </div>
                )}

                {error && (
                  <div className="mb-8 bg-rose-50 text-rose-600 border border-rose-100 p-5 rounded-[24px] font-semibold flex items-center gap-4 text-sm">
                    <AlertCircle className="text-rose-500" size={20} />
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-10">
                  <div className="space-y-4">
                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Type</label>
                    <div className="grid grid-cols-2 gap-4">
                      <label className={`flex items-center justify-center gap-3 p-5 rounded-[24px] border-2 transition-all cursor-pointer font-semibold text-sm ${category === 'book' ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xl shadow-indigo-600/10' : 'bg-slate-50 border-transparent text-slate-500 grayscale'}`}>
                        <input type="radio" value="book" checked={category === 'book'} onChange={e => setCategory(e.target.value)} className="hidden" />
                        <span className="tracking-tight">Book</span>
                      </label>
                      <label className={`flex items-center justify-center gap-3 p-5 rounded-[24px] border-2 transition-all cursor-pointer font-semibold text-sm ${category === 'movie' ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-xl shadow-indigo-600/10' : 'bg-slate-50 border-transparent text-slate-500 grayscale'}`}>
                        <input type="radio" value="movie" checked={category === 'movie'} onChange={e => setCategory(e.target.value)} className="hidden" />
                        <span className="tracking-tight">Movie / DVD</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8">
                    <div className="space-y-2">
                       <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Title</label>
                       <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. The Alchemist" className="py-4 bg-slate-50 border-0 font-normal" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Author Name</label>
                         <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Full name" className="py-4 bg-slate-50 border-0 font-normal" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Number of Copies</label>
                         <input type="number" min="1" value={totalCopies} onChange={(e) => setTotalCopies(parseInt(e.target.value) || '')} placeholder="e.g. 5" className="py-4 bg-slate-50 border-0 font-semibold" />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-slate-900 hover:bg-black text-white py-5 rounded-[24px] font-bold text-xs uppercase tracking-[0.2em] transition-all shadow-2xl active:scale-[0.98] flex items-center justify-center gap-3">
                    <BookPlus size={18} />
                    Add to Library
                  </button>
                </form>
             </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="card-minimal p-8 bg-indigo-50 border-indigo-100">
              <h4 className="text-sm font-bold text-indigo-900 uppercase tracking-widest mb-4">Quick Checklist</h4>
              <ul className="space-y-4 text-xs font-semibold text-indigo-700 opacity-80 leading-relaxed">
                 <li className="flex gap-3">
                    <CheckCircle size={14} className="shrink-0 mt-0.5" />
                    Make sure the title, author, and quantity are correct before saving.
                 </li>
                 <li className="flex gap-3">
                    <CheckCircle size={14} className="shrink-0 mt-0.5" />
                    Select the right type — Book or Movie — so it appears in the right category.
                 </li>
                 <li className="flex gap-3">
                    <CheckCircle size={14} className="shrink-0 mt-0.5" />
                    The number of copies will immediately show up in the available stock.
                 </li>
              </ul>
           </div>
        </div>
      </div>
    </div>
  );
}
