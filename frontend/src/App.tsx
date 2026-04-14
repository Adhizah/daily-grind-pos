import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import POSTerminal from './pages/POSTerminal';
import AdminDashboard from './pages/AdminDashboard';
import MenuManagement from './pages/MenuManagement';
import SalesHistory from './pages/SalesHistory';
import CustomerManagement from './pages/CustomerManagement';
import UserManagement from './pages/UserManagement';
import Settings from './pages/Settings';
import Promotions from './pages/Promotions';
import Reports from './pages/Reports';
import { AuthProvider, useAuth } from './context/AuthContext';

// Simple Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-[#F8F9FA]"><div className="w-12 h-12 border-4 border-[#6F4E37] border-t-transparent rounded-full animate-spin"></div></div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/pos" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/pos" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Manager', 'Cashier']}>
                <POSTerminal />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/menu" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                <MenuManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/history" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                <SalesHistory />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/customers" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                <CustomerManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/users" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <UserManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/reports" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                <Reports />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                <Settings />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/promos" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                <Promotions />
              </ProtectedRoute>
            } 
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          {/* Catch-all route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
