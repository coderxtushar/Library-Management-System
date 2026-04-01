import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Book as BookIcon, Calendar, CheckCircle, Info, BookOpen, User, AlertCircle } from 'lucide-react';

export default function IssueBook() {
  const [books, setBooks] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selectedBook, setSelectedBook] = useState('');
  const [selectedBookObj, setSelectedBookObj] = useState<any>(null);
  
  const [issueDate, setIssueDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [remarks, setRemarks] = useState('');
  
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    const today = new Date();
    setIssueDate(today.toISOString().split('T')[0]);
    
    // Set default return date to 15 days from now
    const limit = new Date();
    limit.setDate(today.getDate() + 15);
    setDueDate(limit.toISOString().split('T')[0]);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    if (!search.trim() && !category) {
      setError('Please enter a book title or author name to search.');
      return;
    }

    let url = `http://localhost:5000/api/books?`;
    if (search.trim()) url += `q=${encodeURIComponent(search)}`;
    if (category) url += `${search.trim() ? '&' : ''}category=${category}`;

    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setBooks(data))
      .catch(console.error);
  };

  const validateDates = () => {
    const iDate = new Date(issueDate);
    const rDate = new Date(dueDate);
    const diffTime = rDate.getTime() - iDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (rDate < iDate) return 'Return Date cannot be in the past.';
    if (diffDays > 15) return 'Return Date cannot be more than 15 days from today.';
    return null;
  };

  const handleIssue = async () => {
    setError('');
    setMessage('');
    
    if (!selectedBook) return setError('A book selection is required before submission.');
    
    const dateErr = validateDates();
    if (dateErr) return setError(dateErr);
    
    try {
      const res = await fetch('http://localhost:5000/api/transactions/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bookId: selectedBook, returnDate: dueDate, remarks })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to issue book');
      
      setMessage(`"${selectedBookObj?.title}" successfully issued to your account!`);
      setSelectedBook('');
      setSelectedBookObj(null);
      setRemarks('');
      
      // Update books list
      handleSearch({ preventDefault: () => {} } as any);
    } catch(err: any) {
      setError(err.message);
    }
  };

  const selectBook = (b: any) => {
    setSelectedBook(b._id);
    setSelectedBookObj(b);
    setError('');
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Book Entry</h2>
          <p className="text-slate-500 font-medium">Search and borrow a book from our library catalog</p>
        </div>
      </div>

      <div className="card-minimal p-10 bg-white border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 text-indigo-50 opacity-10">
           <BookIcon size={120} />
        </div>
        
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 mb-12 items-end">
          <div className="flex-1 space-y-2">
            <label className="block text-slate-700 text-xs font-semibold uppercase tracking-widest opacity-60">Search Books</label>
            <div className="relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="!pl-14 py-3.5 bg-slate-50/50 border-slate-200 font-normal focus:bg-white transition-all shadow-sm focus:shadow-md" 
                placeholder="Search by title or author name..." 
              />
            </div>
          </div>
          <div className="w-full md:w-56 space-y-2">
            <label className="block text-slate-700 text-xs font-semibold uppercase tracking-widest opacity-60">Classification</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className="py-3.5 bg-slate-50/50 border-slate-200 font-semibold text-slate-700 focus:bg-white">
              <option value="">All Categories</option>
              <option value="book">Books</option>
              <option value="movie">Movies</option>
            </select>
          </div>
          <button type="submit" className="btn-primary py-3.5 px-10 shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">
           Search
          </button>
        </form>

        {error && <div className="mb-8 bg-rose-50 text-rose-600 border border-rose-100 p-5 rounded-2xl font-semibold flex items-center gap-3 animate-in slide-in-from-top-2 shadow-sm"><AlertCircle className="text-rose-600" size={18} /> {error}</div>}
        {message && <div className="mb-8 bg-emerald-50 text-emerald-700 border border-emerald-100 p-5 rounded-2xl font-semibold flex items-center gap-4 animate-in slide-in-from-top-2 shadow-sm"><CheckCircle className="text-emerald-500" size={20} /> {message}</div>}

        {books.length > 0 && (
          <div className="space-y-12 animate-in fade-in duration-500">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Catalog Results</h3>
                <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">{books.length} books found</span>
              </div>
              
              <div className="card-minimal overflow-hidden border-slate-100">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50/50">
                    <tr>
                      <th className="table-header">Title</th>
                      <th className="table-header">Author</th>
                      <th className="table-header">Available Copies</th>
                      <th className="table-header text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-50">
                    {books.filter(b => b.availableCopies > 0).map(b => (
                      <tr 
                        key={b._id} 
                        className={`group hover:bg-slate-50/50 transition-all cursor-pointer ${selectedBook === b._id ? 'bg-indigo-50/30' : ''}`} 
                        onClick={() => selectBook(b)}
                      >
                        <td className="table-cell font-semibold text-slate-900 group-hover:text-indigo-600">{b.title}</td>
                        <td className="table-cell font-medium text-slate-600">{b.author}</td>
                        <td className="table-cell">
                           <div className="flex items-center gap-2">
                             <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/40" />
                             <span className="font-semibold text-slate-700">{b.availableCopies} items remaining</span>
                           </div>
                        </td>
                        <td className="table-cell text-right">
                          <input 
                            type="radio" 
                            name="bookResult" 
                            checked={selectedBook === b._id}
                            readOnly
                            className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 cursor-pointer border-slate-300" 
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-8 bg-slate-50/50 p-10 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <Calendar className="text-indigo-600" size={20} strokeWidth={2} />
                  <h4 className="text-sm font-bold uppercase tracking-widest text-slate-900">Issue Metadata & Guidelines</h4>
                </div>
                
                <div className="space-y-6">
                  {/* Selected Book & Author - Read Only as per requirement */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
                    <div className="space-y-2">
                       <label className="block text-slate-500 text-[10px] font-semibold uppercase tracking-wider">Book Name</label>
                       <div className="flex items-center gap-2.5 p-3.5 bg-white border border-slate-200 rounded-xl">
                          <BookOpen size={16} className="text-slate-400" />
                          <input 
                            type="text" 
                            value={selectedBookObj?.title || ''} 
                            placeholder="Awaiting Selection"
                            readOnly 
                            className="bg-transparent border-0 p-0 font-bold text-slate-900 text-sm focus:ring-0 w-full"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="block text-slate-500 text-[10px] font-semibold uppercase tracking-wider">Author</label>
                       <div className="flex items-center gap-2.5 p-3.5 bg-white border border-slate-200 rounded-xl">
                          <User size={16} className="text-slate-400" />
                          <input 
                            type="text" 
                            value={selectedBookObj?.author || ''} 
                            placeholder="Auto-Populated"
                            readOnly 
                            className="bg-transparent border-0 p-0 font-bold text-slate-900 text-sm focus:ring-0 w-full"
                          />
                       </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-slate-500 text-[10px] font-semibold uppercase tracking-wider">Issue Date (System Date)</label>
                      <input type="date" value={issueDate} readOnly className="cursor-not-allowed bg-slate-200/50 border-slate-100 text-slate-500 font-bold" />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-slate-700 text-[10px] font-semibold uppercase tracking-wider">Expected Return Date</label>
                      <input 
                        type="date" 
                        value={dueDate} 
                        onChange={e => setDueDate(e.target.value)} 
                        required 
                        className="font-bold text-slate-900 border-indigo-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all" 
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 mt-4 shadow-sm">
                  <Info size={20} className="text-indigo-600 mt-1 shrink-0" />
                  <div className="space-y-1">
                     <p className="text-[11px] font-bold text-indigo-700 uppercase tracking-tight">Return Policy</p>
                     <p className="text-[11px] font-semibold text-indigo-600/80 leading-relaxed tracking-tighter uppercase">Books must be returned within 15 days. Early return helps other members access the book sooner.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="block text-slate-700 text-xs font-semibold uppercase tracking-widest opacity-60">Remarks (Optional)</label>
                  <textarea 
                    value={remarks} 
                    onChange={e => setRemarks(e.target.value)} 
                    className="h-[148px] resize-none font-normal bg-slate-50/50 hover:bg-white focus:bg-white transition-all border-slate-200" 
                    placeholder="Any notes about this borrow request..."
                  ></textarea>
                </div>

                <button 
                  onClick={handleIssue} 
                  className={`w-full py-5 text-white font-bold rounded-[20px] transition-all shadow-xl flex items-center justify-center gap-4 text-sm uppercase tracking-widest ${
                    selectedBook ? 'bg-slate-900 hover:bg-black shadow-slate-900/10 active:scale-[0.98]' : 'bg-slate-200 cursor-not-allowed text-slate-400'
                  }`}
                >
                  <CheckCircle size={20} />
                  Issue Book
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

