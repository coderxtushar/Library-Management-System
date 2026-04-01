import { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

export default function Layout() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const isTokenSet = token || localStorage.getItem('lms_fullstack_token');
    if (!isTokenSet) {
      navigate('/login');
    }
  }, [token, navigate, location]);

  if (!user && !token) return null;

  return (
    <div className="flex h-screen bg-slate-50 font-inter text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Sidebar />
      <main className="flex-1 overflow-y-auto w-full p-8 md:p-12 lg:p-16 relative bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-50/20 via-transparent to-transparent">
        <div className="max-w-7xl mx-auto h-full">
           <Outlet />
        </div>
      </main>
    </div>
  );
}
