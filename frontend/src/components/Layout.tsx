import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navStyle = {
    backgroundColor: '#333',
    padding: '10px 20px',
    color: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  };

  const linkStyle = {
    color: 'white',
    textDecoration: 'none',
    marginRight: '20px'
  };

  return (
    <div>
      <nav style={navStyle}>
        <div>
          <Link to="/dashboard" style={linkStyle}>Dashboard</Link>
          <Link to="/laptops" style={linkStyle}>Laptops</Link>
          <Link to="/borrow-requests" style={linkStyle}>Borrow Requests</Link>
          {(user?.role === 'admin' || user?.role === 'staff') && (
            <Link to="/admin/laptops" style={linkStyle}>Manage Laptops</Link>
          )}
          <Link to="/profile" style={linkStyle}>Profile</Link>
        </div>
        <div>
          <span style={{ marginRight: '15px' }}>{user?.name} ({user?.role})</span>
          <button 
            onClick={handleLogout}
            style={{ 
              padding: '5px 15px', 
              cursor: 'pointer',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none'
            }}
          >
            Logout
          </button>
        </div>
      </nav>
      <div style={{ padding: '20px' }}>
        {children}
      </div>
    </div>
  );
};

export default Layout;
