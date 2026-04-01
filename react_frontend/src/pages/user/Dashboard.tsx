import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Activity, BookOpen, Clock, CheckCircle, ArrowRight, Copy, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, token } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      fetch('http://localhost:5000/api/transactions', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
      fetch('http://localhost:5000/api/user/me', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json())
    ])
      .then(([txsData, userData]) => {
        const userTxs = txsData.filter((tx: any) => tx.userId?._id === user?.id);
        setTransactions(userTxs);
        setProfile(userData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [token, user]);

  const activeCount = transactions.filter(t => t.status === 'issued').length;
  const returnedCount = transactions.filter(t => t.status === 'returned').length;

  const handleCopy = () => {
    if (profile?.membershipNumber) {
      navigator.clipboard.writeText(profile.membershipNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Welcome, {user?.name}</h2>
          <div className="flex items-center gap-4">
            <p className="text-slate-500 font-medium">Here's an overview of your library activity</p>
            {profile?.membershipNumber && (
              <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full border border-indigo-100 shadow-sm transition-all hover:shadow-md group">
                 <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">ID:</span>
                 <span className="text-xs font-bold tracking-wider">{profile.membershipNumber}</span>
                 <button onClick={handleCopy} className="ml-1 p-1 hover:bg-indigo-100 rounded-md transition-colors text-indigo-500 hover:text-indigo-800" title="Copy Membership ID">
                   {copied ? <Check size={14} /> : <Copy size={14} />}
                 </button>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-4">
           <Link to="/issue" className="btn-primary group flex items-center gap-3 px-8 shadow-xl shadow-indigo-600/20">
              Borrow a Book <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
           </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="card-minimal p-8 bg-indigo-600 text-white border-0 shadow-2xl shadow-indigo-600/20">
            <Activity className="opacity-40 mb-4" size={24} strokeWidth={2} />
            <p className="text-indigo-100 text-[10px] font-semibold uppercase tracking-widest mb-1">Total Borrows</p>
            <p className="text-4xl font-bold">{transactions.length}</p>
         </div>
         <div className="card-minimal p-8 bg-white">
            <BookOpen className="text-amber-500 mb-4" size={24} strokeWidth={2} />
            <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-widest mb-1">Currently Borrowed</p>
            <p className="text-4xl font-bold text-slate-900">{activeCount}</p>
         </div>
         <div className="card-minimal p-8 bg-white">
            <CheckCircle className="text-emerald-500 mb-4" size={24} strokeWidth={2} />
            <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-widest mb-1">Returned Books</p>
            <p className="text-4xl font-bold text-slate-900">{returnedCount}</p>
         </div>
      </div>
      
      <div className="card-minimal overflow-hidden border-slate-100 bg-white">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">Recent Activity</h3>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Past 30 Days</span>
        </div>
        {loading ? (
          <div className="p-20 text-center text-slate-400 text-sm font-semibold uppercase tracking-widest animate-pulse">Loading...</div>
        ) : transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-50">
              <thead>
                <tr className="bg-slate-50/30">
                  <th className="table-header">Book Name</th>
                  <th className="table-header">Issue Date</th>
                  <th className="table-header">Due Date</th>
                  <th className="table-header text-right">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-50">
                {transactions.map(tx => (
                  <tr key={tx._id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="table-cell">
                       <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg bg-opacity-10 ${tx.status === 'returned' ? 'bg-emerald-500 text-emerald-600' : 'bg-amber-500 text-amber-600'}`}>
                             <BookOpen size={16} strokeWidth={2} />
                          </div>
                          <span className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{tx.bookId?.title || 'Unknown'}</span>
                       </div>
                    </td>
                    <td className="table-cell font-medium text-slate-500">{new Date(tx.issueDate).toLocaleDateString()}</td>
                    <td className="table-cell">
                       <div className="flex items-center gap-2">
                          <Clock size={14} className="text-slate-400" />
                          <span className="font-semibold text-slate-700 tracking-tight">{new Date(tx.returnDate).toLocaleDateString()}</span>
                       </div>
                    </td>
                    <td className="table-cell text-right">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-widest border ${
                        tx.status === 'returned' 
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                          : 'bg-amber-50 text-amber-700 border-amber-100 shadow-sm'
                      }`}>
                         {tx.status === 'returned' ? 'Returned' : 'Borrowed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-20 text-center flex flex-col items-center">
             <div className="bg-slate-50 p-6 rounded-full text-slate-300 mb-4">
               <Activity size={48} strokeWidth={1} />
             </div>
             <p className="text-slate-400 font-semibold uppercase tracking-widest text-xs">You haven't borrowed any books yet.</p>
             <Link to="/issue" className="mt-4 text-indigo-600 text-sm font-semibold uppercase tracking-widest hover:underline">Browse Books</Link>
          </div>
        )}
      </div>
    </div>
  );
}
