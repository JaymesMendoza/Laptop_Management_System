import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Laptops from './pages/Laptops';
import BorrowRequests from './pages/BorrowRequests';
import AdminLaptops from './pages/AdminLaptops';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/laptops" 
            element={
              <ProtectedRoute>
                <Laptops />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/borrow-requests" 
            element={
              <ProtectedRoute>
                <BorrowRequests />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/laptops" 
            element={
              <ProtectedRoute requiredRoles={['admin', 'staff']}>
                <AdminLaptops />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
