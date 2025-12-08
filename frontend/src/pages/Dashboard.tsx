import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import type { DashboardStats, BorrowRequest } from '../types';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activeRequests, setActiveRequests] = useState<BorrowRequest[]>([]);
  const [overdueRequests, setOverdueRequests] = useState<BorrowRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      if (user?.role === 'admin' || user?.role === 'staff') {
        const [statsRes, activeRes, overdueRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/borrow-requests/active'),
          api.get('/borrow-requests/overdue')
        ]);
        setStats(statsRes.data);
        setActiveRequests(activeRes.data);
        setOverdueRequests(overdueRes.data);
      } else {
        // For borrowers, show their requests
        const requestsRes = await api.get('/borrow-requests');
        setActiveRequests(requestsRes.data.filter((r: BorrowRequest) => r.status === 'approved'));
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Layout><div>Loading...</div></Layout>;

  const cardStyle = {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '5px',
    marginBottom: '20px',
    border: '1px solid #dee2e6'
  };

  return (
    <Layout>
      <h1>Dashboard</h1>
      
      {(user?.role === 'admin' || user?.role === 'staff') && stats && (
        <>
          <h2>System Statistics</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '30px' }}>
            <div style={cardStyle}>
              <h3>Total Laptops</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', margin: 0 }}>{stats.laptops.total}</p>
            </div>
            <div style={cardStyle}>
              <h3>Available</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', margin: 0, color: '#28a745' }}>{stats.laptops.available}</p>
            </div>
            <div style={cardStyle}>
              <h3>Borrowed</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', margin: 0, color: '#ffc107' }}>{stats.laptops.borrowed}</p>
            </div>
            <div style={cardStyle}>
              <h3>Pending Requests</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', margin: 0, color: '#17a2b8' }}>{stats.requests.pending}</p>
            </div>
            <div style={cardStyle}>
              <h3>Overdue</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold', margin: 0, color: '#dc3545' }}>{stats.requests.overdue}</p>
            </div>
          </div>

          {overdueRequests.length > 0 && (
            <>
              <h2 style={{ color: '#dc3545' }}>Overdue Returns</h2>
              <div style={cardStyle}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #dee2e6' }}>
                      <th style={{ padding: '10px', textAlign: 'left' }}>Borrower</th>
                      <th style={{ padding: '10px', textAlign: 'left' }}>Laptop</th>
                      <th style={{ padding: '10px', textAlign: 'left' }}>Expected Return</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overdueRequests.map((request) => (
                      <tr key={request.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                        <td style={{ padding: '10px' }}>{request.borrowerName}</td>
                        <td style={{ padding: '10px' }}>{request.brand} {request.model}</td>
                        <td style={{ padding: '10px' }}>{new Date(request.expectedReturnDate!).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      <h2>Active Borrowings</h2>
      {activeRequests.length === 0 ? (
        <div style={cardStyle}>No active borrowings</div>
      ) : (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #dee2e6' }}>
                {(user?.role === 'admin' || user?.role === 'staff') && (
                  <th style={{ padding: '10px', textAlign: 'left' }}>Borrower</th>
                )}
                <th style={{ padding: '10px', textAlign: 'left' }}>Laptop</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Expected Return</th>
              </tr>
            </thead>
            <tbody>
              {activeRequests.map((request) => (
                <tr key={request.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                  {(user?.role === 'admin' || user?.role === 'staff') && (
                    <td style={{ padding: '10px' }}>{request.borrowerName}</td>
                  )}
                  <td style={{ padding: '10px' }}>{request.brand} {request.model}</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{ 
                      padding: '3px 8px', 
                      borderRadius: '3px', 
                      backgroundColor: '#28a745', 
                      color: 'white',
                      fontSize: '12px'
                    }}>
                      {request.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>
                    {request.expectedReturnDate ? new Date(request.expectedReturnDate).toLocaleDateString() : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};

export default Dashboard;
