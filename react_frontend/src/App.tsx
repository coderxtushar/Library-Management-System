import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Reports from './pages/admin/Reports';
import AddBook from './pages/admin/AddBook';
import ManageBooks from './pages/admin/ManageBooks';
import ManageUsers from './pages/admin/ManageUsers';
import Dashboard from './pages/user/Dashboard';
import IssueBook from './pages/user/IssueBook';
import ReturnBook from './pages/user/ReturnBook';
import PayFine from './pages/user/PayFine';
import UpdateMembership from './pages/user/UpdateMembership';
import AddMembership from './pages/user/AddMembership';
import type { JSX } from 'react';

const AdminRoute = ({ children }: { children: JSX.Element }) => {
  const { user } = useAuth();
  if (!user || user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />

      {/* Protected Routes enclosed in Layout Sidebar */}
      <Route element={<Layout />}>
        {/* Admin Routes (Maintenance & Admin Reports) */}
        <Route path="/admin/reports" element={<AdminRoute><Reports /></AdminRoute>} />
        <Route path="/admin/add-book" element={<AdminRoute><AddBook /></AdminRoute>} />
        <Route path="/admin/books" element={<AdminRoute><ManageBooks /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><ManageUsers /></AdminRoute>} />

        {/* User Routes (also accessible by Admin via Layout) */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/issue" element={<IssueBook />} />
        <Route path="/return" element={<ReturnBook />} />
        <Route path="/pay-fine" element={<PayFine />} />
        <Route path="/add-membership" element={<AddMembership />} />
        <Route path="/membership" element={<UpdateMembership />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
