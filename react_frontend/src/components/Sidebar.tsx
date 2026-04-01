import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, FileText, Activity, BookPlus, Users, Library, Shield, UserPlus } from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const isAdmin = user.role === 'admin';
  const isActive = (paths: string | string[]) => 
    Array.isArray(paths) 
      ? paths.some(p => location.pathname.startsWith(p))
      : location.pathname.startsWith(paths);
  
  const linkClass = (paths: string | string[]) => 
    `group flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      isActive(paths) 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 active:shadow-none' 
        : 'hover:bg-slate-100/80 text-slate-500 hover:text-slate-900'
    }`;

  const Label = ({ children }: { children: React.ReactNode }) => (
    <h3 className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.1em] mb-3 px-4">
      {children}
    </h3>
  );

  return (
    <aside className="w-72 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0 shrink-0 shadow-[4px_0_24px_-12px_rgba(30,41,59,0.05)]">
      <div className="p-8 border-b border-slate-50">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-600/20 shrink-0">
            <Library size={24} strokeWidth={2} />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">LMS</span>
        </div>
        
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
          <div className="bg-slate-200 w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 font-semibold shrink-0">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate tracking-tight">{user.name}</p>
            <p className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">{user.role}</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-8 overflow-y-auto mt-4 custom-scrollbar">
        {isAdmin && (
          <div>
            <Label>Maintenance Area</Label>
            <div className="space-y-1.5 px-0">
              <Link to="/admin/reports" className={linkClass('/admin/reports')}>
                <LayoutDashboard size={20} className={isActive('/admin/reports') ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
                <span className="font-medium text-sm">Summary Reports</span>
              </Link>
              <Link to="/admin/add-book" className={linkClass('/admin/add-book')}>
                <BookPlus size={20} className={isActive('/admin/add-book') ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
                <span className="font-medium text-sm">Add Item</span>
              </Link>
              <Link to="/admin/books" className={linkClass('/admin/books')}>
                <FileText size={20} className={isActive('/admin/books') ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
                <span className="font-medium text-sm">Manage Inventory</span>
              </Link>
              <Link to="/admin/users" className={linkClass('/admin/users')}>
                <Users size={20} className={isActive('/admin/users') ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
                <span className="font-medium text-sm">System Users</span>
              </Link>
            </div>
          </div>
        )}

        <div>
          <Label>Transaction Ops</Label>
          <div className="space-y-1.5 px-0">
            <Link to="/dashboard" className={linkClass('/dashboard')}>
              <Activity size={20} className={isActive('/dashboard') ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
              <span className="font-medium text-sm">My Activity</span>
            </Link>
            <Link to="/issue" className={linkClass('/issue')}>
              <Activity size={20} className={isActive('/issue') ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
              <span className="font-medium text-sm">Issue Book</span>
            </Link>
            <Link to="/return" className={linkClass(['/return', '/pay-fine'])}>
              <Activity size={20} className={isActive(['/return', '/pay-fine']) ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
              <span className="font-medium text-sm">Return Book</span>
            </Link>
            <Link to="/add-membership" className={linkClass('/add-membership')}>
              <UserPlus size={20} className={isActive('/add-membership') ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
              <span className="font-medium text-sm">Add Membership</span>
            </Link>
            <Link to="/membership" className={linkClass('/membership')}>
              <Shield size={20} className={isActive('/membership') ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
              <span className="font-medium text-sm">Update Membership</span>
            </Link>
          </div>
        </div>
      </nav>

      <div className="p-6 border-t border-slate-50">
        <button
          onClick={logout}
          className="flex items-center space-x-3 px-4 py-3.5 w-full text-left rounded-xl hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition-all font-medium text-sm group"
        >
          <LogOut size={20} className="text-slate-400 group-hover:text-rose-600" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

