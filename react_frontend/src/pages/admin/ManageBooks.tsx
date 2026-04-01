import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Edit2, Library, Plus, Search, Trash2 } from 'lucide-react';

export default function ManageBooks() {
  const [books, setBooks] = useState<any[]>([]);
  const { token } = useAuth();

  const [editingBook, setEditingBook] = useState<any>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editTotalCopies, setEditTotalCopies] = useState<number | ''>('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchBooks = () => {
    fetch('http://localhost:5000/api/books', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setBooks(data))
      .catch(console.error);
  };

  useEffect(() => {
    fetchBooks();
  }, [token]);

  const handleEditClick = (book: any) => {
    setEditingBook(book);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditCategory(book.category || 'book');
    setEditTotalCopies(book.totalCopies);
    setError('');
    setSuccess('');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!editTitle.trim() || !editAuthor.trim() || !editCategory || editTotalCopies === '' || editTotalCopies < 1) {
      setError('All fields are mandatory. Please fill out all required details before updating.');
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/admin/books/${editingBook._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editTitle,
          author: editAuthor,
          category: editCategory,
          totalCopies: editTotalCopies
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to update book');
      }

      setSuccess(`Item "${editTitle}" updated successfully!`);
      setEditingBook(null);
      fetchBooks();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Inventory Control</h2>
          <p className="text-slate-500 font-medium">View and manage all books in the library collection</p>
        </div>
        {!editingBook && (
          <button className="btn-primary flex items-center gap-2 px-6 py-3 shadow-xl shadow-indigo-600/20">
            <Plus size={20} strokeWidth={2} />
            Add New Item
          </button>
        )}
      </div>

      {success && (
        <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 p-4 rounded-2xl font-semibold flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          {success}
        </div>
      )}

      {editingBook ? (
        <div className="card-minimal p-10 max-w-2xl bg-white relative overflow-hidden border-indigo-100/50">
          <div className="absolute top-0 right-0 p-8 text-indigo-50 opacity-10">
            <Edit2 size={120} />
          </div>
          <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-50">
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Modify Record</h3>
            <button onClick={() => setEditingBook(null)} className="text-slate-400 hover:text-slate-600 text-xs font-semibold uppercase tracking-widest">Discard Changes</button>
          </div>

          {error && <div className="mb-6 bg-rose-50 text-rose-600 border border-rose-100 p-4 rounded-xl font-semibold text-sm tracking-tight">{error}</div>}

          <form onSubmit={handleUpdate} className="space-y-8">
            <div className="space-y-4">
              <label className="block text-slate-900 font-semibold tracking-tight text-sm uppercase tracking-widest opacity-60">Item Category</label>
              <div className="grid grid-cols-2 gap-4">
                <label className={`flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer font-semibold text-sm ${editCategory === 'book' ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-lg shadow-indigo-600/10' : 'bg-slate-50 border-transparent text-slate-500'}`}>
                  <input type="radio" value="book" checked={editCategory === 'book'} onChange={e => setEditCategory(e.target.value)} className="hidden" />
                  Book Collection
                </label>
                <label className={`flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer font-semibold text-sm ${editCategory === 'movie' ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-lg shadow-indigo-600/10' : 'bg-slate-50 border-transparent text-slate-500'}`}>
                  <input type="radio" value="movie" checked={editCategory === 'movie'} onChange={e => setEditCategory(e.target.value)} className="hidden" />
                  Media Content
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="block text-slate-900 font-semibold text-sm tracking-tight">Display Title</label>
                <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Title" />
              </div>
              <div className="space-y-2">
                <label className="block text-slate-900 font-semibold text-sm tracking-tight">Creator/Author</label>
                <input type="text" value={editAuthor} onChange={(e) => setEditAuthor(e.target.value)} placeholder="Name" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-slate-900 font-semibold text-sm tracking-tight">Inventory Count</label>
              <input type="number" min="1" value={editTotalCopies} onChange={(e) => setEditTotalCopies(parseInt(e.target.value) || '')} className="w-full md:w-1/2" />
              <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-2">Changing this will update the available stock count.</p>
            </div>

            <div className="pt-6 border-t border-slate-50 flex flex-col md:flex-row gap-4">
              <button type="submit" className="btn-primary flex-1 py-4 text-sm tracking-wide">Sync Changes</button>
              <button type="button" onClick={() => setEditingBook(null)} className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 font-semibold rounded-2xl hover:bg-slate-200 transition-all text-sm uppercase tracking-widest">Cancel</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card-minimal overflow-hidden border-slate-100">
          <div className="bg-slate-50/50 p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md w-full">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Search by book name..." className="!pl-14 bg-white font-normal" />
            </div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Records found: {books.length}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="table-header">Catalog Title</th>
                  <th className="table-header">Contributor</th>
                  <th className="table-header">Type</th>
                  <th className="table-header">Availability Status</th>
                  <th className="table-header text-right">Ops</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-50">
                {books.map(book => (
                  <tr key={book._id} className="hover:bg-slate-50/50 group transition-colors">
                    <td className="table-cell font-semibold text-slate-900 group-hover:text-indigo-600">{book.title}</td>
                    <td className="table-cell font-medium text-slate-600">{book.author}</td>
                    <td className="table-cell">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${book.category === 'movie' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                        {book.category}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${book.availableCopies > 0 ? 'bg-emerald-500' : 'bg-rose-500'} shadow-sm shadow-emerald-500/20`} />
                        <span className="font-semibold text-slate-800">{book.availableCopies}</span>
                        <span className="text-slate-400 mx-1">/</span>
                        <span className="text-slate-500 font-medium">{book.totalCopies}</span>
                      </div>
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleEditClick(book)} className="p-2.5 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"><Edit2 size={16} strokeWidth={2} /></button>
                        <button className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={16} strokeWidth={2} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {books.length === 0 && (
            <div className="p-20 text-center flex flex-col items-center">
              <div className="bg-slate-50 p-6 rounded-full text-slate-300 mb-4 animate-bounce">
                <Library size={48} strokeWidth={1} />
              </div>
              <p className="text-slate-400 font-semibold uppercase tracking-widest text-xs">No books found in the library.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
