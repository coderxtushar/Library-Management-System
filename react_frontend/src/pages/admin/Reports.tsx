import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Activity, Book, CheckCircle, Clock, FileText, IndianRupee, TrendingUp, X } from 'lucide-react';

export default function Reports() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [message, setMessage] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;
    fetch('http://localhost:5000/api/reports', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [token]);

  const handleDownloadReport = () => {
    if (!stats) return;
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Metric,Value\n"
      + `Total Books,${stats.totalBooks}\n`
      + `Active Issues,${stats.activeIssues}\n`
      + `Overdue Returns,${stats.overdueReturns}\n`
      + `Fine Revenue,${stats.revenue}\n`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "library_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePurgeLogs = async () => {
    if (!window.confirm("Are you sure you want to purge system logs? This action cannot be undone.")) return;
    try {
      const res = await fetch('http://localhost:5000/api/admin/purge-logs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setMessage(data.message);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuditHistory = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/admin/audit-history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setHistory(data);
      setShowHistory(true);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-slate-400 font-medium animate-pulse gap-3 uppercase text-xs tracking-widest">
      <div className="w-4 h-4 border-2 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
      Loading Analytics...
    </div>
  );

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
    <div className="card-minimal p-6 relative group overflow-hidden bg-white hover:scale-[1.02] shadow-sm hover:shadow-xl transition-all duration-300">
      <div className={`p-3 rounded-2xl ${color} bg-opacity-10 w-fit mb-4 group-hover:scale-110 transition-transform`}>
        <Icon className={`${color.replace('bg-', 'text-')} stroke-[2]`} size={24} />
      </div>
      <p className="text-slate-500 text-xs font-semibold uppercase tracking-[0.1em] mb-1">{title}</p>
      <div className="flex items-end justify-between">
        <p className="text-4xl font-bold text-slate-900 tracking-tighter">{value}</p>
        <div className="flex items-center text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100/50">
          <TrendingUp size={12} className="mr-1" />
          {trend}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">System Analytics</h2>
          <p className="text-slate-500 font-medium">Real-time performance and inventory metrics</p>
        </div>
        <div className="flex gap-3">
           {message && (
             <div className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-sm font-semibold animate-in fade-in zoom-in duration-300">
               {message}
             </div>
           )}
           <div className="px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-sm font-semibold text-slate-600 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
             Live Sync
           </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard 
          title="Total Books" 
          value={stats?.totalBooks || 0} 
          icon={Book} 
          color="bg-indigo-600"
          trend="+12%"
        />
        <StatCard 
          title="Active Issues" 
          value={stats?.activeIssues || 0} 
          icon={CheckCircle} 
          color="bg-amber-500"
          trend="+4%"
        />
        <StatCard 
          title="Overdue Returns" 
          value={stats?.overdueReturns || 0} 
          icon={Clock} 
          color="bg-rose-500"
          trend="-2%"
        />
        <StatCard 
          title="Fine Revenue" 
          value={`₹${stats?.revenue || 0}`} 
          icon={IndianRupee} 
          color="bg-emerald-600"
          trend="+₹450"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 card-minimal p-8 bg-slate-900 text-white border-0 shadow-indigo-200 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 text-indigo-400 opacity-20 group-hover:scale-125 transition-transform duration-700">
               <TrendingUp size={200} strokeWidth={1} />
            </div>
            <h3 className="text-2xl font-semibold mb-4 tracking-tight">Inventory Growth</h3>
            <p className="text-slate-400 mb-8 max-w-sm font-medium leading-relaxed">System performance is optimal. You have successfully processed {stats?.totalBooks} books this month with minimal latency.</p>
            <button 
              onClick={handleDownloadReport}
              className="bg-indigo-600 hover:bg-white hover:text-slate-900 text-white px-6 py-3 rounded-2xl font-semibold transition-all shadow-xl shadow-indigo-600/30 text-sm"
            >
              Download Full Report
            </button>
         </div>
         <div className="card-minimal p-8 flex flex-col justify-between border-slate-100 bg-white/50 backdrop-blur-md">
            <div>
               <h3 className="text-xl font-semibold mb-2 tracking-tight">Admin Quick Actions</h3>
               <p className="text-slate-500 text-sm font-medium mb-6">Manage your library's core parameters</p>
            </div>
            <div className="space-y-3">
               <button 
                 onClick={handlePurgeLogs}
                 className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-lg transition-all cursor-pointer"
               >
                  <span className="text-sm font-semibold text-slate-700">Purge Logs</span>
                  <Activity size={16} className="text-slate-400" />
               </button>
               <button 
                 onClick={handleAuditHistory}
                 className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-lg transition-all cursor-pointer"
               >
                  <span className="text-sm font-semibold text-slate-700">Audit History</span>
                  <FileText size={16} className="text-slate-400" />
               </button>
            </div>
         </div>
      </div>

      {showHistory && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-[32px] w-full max-w-4xl max-h-[80vh] overflow-hidden shadow-2xl flex flex-col">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Audit History</h3>
                <p className="text-slate-500 text-sm font-medium">Recent 50 transactions across the system</p>
              </div>
              <button 
                onClick={() => setShowHistory(false)}
                className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8">
              <table className="min-w-full divide-y divide-slate-100">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Book</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-50">
                  {history.map((tx) => (
                    <tr key={tx._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">{tx.bookId?.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{tx.userId?.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(tx.issueDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${tx.status === 'returned' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
