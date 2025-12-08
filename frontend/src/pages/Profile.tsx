import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import type { BorrowRequest } from '../types';

const Profile = () => {
  const [profile, setProfile] = useState<any>(null);
  const [history, setHistory] = useState<BorrowRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const [profileRes, historyRes] = await Promise.all([
        api.get('/users/profile'),
        api.get('/borrow-requests/history')
      ]);
      
      setProfile(profileRes.data);
      setHistory(historyRes.data);
      setFormData({
        name: profileRes.data.name,
        email: profileRes.data.email,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Failed to fetch profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    try {
      const updateData: any = {
        name: formData.name,
        email: formData.email
      };

      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      await api.put('/users/profile', updateData);
      alert('Profile updated successfully!');
      setEditing(false);
      setFormData({ ...formData, currentPassword: '', newPassword: '', confirmPassword: '' });
      fetchProfileData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to update profile');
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
      <h1>My Profile</h1>

      <div style={cardStyle}>
        <h2>Profile Information</h2>
        {!editing ? (
          <div>
            <p><strong>Username:</strong> {profile?.username}</p>
            <p><strong>Name:</strong> {profile?.name}</p>
            <p><strong>Email:</strong> {profile?.email}</p>
            <p><strong>Role:</strong> {profile?.role}</p>
            <button
              onClick={() => setEditing(true)}
              style={{
                padding: '8px 16px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                marginTop: '10px'
              }}
            >
              Edit Profile
            </button>
          </div>
        ) : (
          <form onSubmit={handleUpdateProfile}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Name:</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                style={{ width: '100%', padding: '8px', fontSize: '14px' }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Email:</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                style={{ width: '100%', padding: '8px', fontSize: '14px' }}
              />
            </div>

            <hr style={{ margin: '20px 0' }} />
            <h3>Change Password (optional)</h3>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Current Password:</label>
              <input
                type="password"
                value={formData.currentPassword}
                onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                style={{ width: '100%', padding: '8px', fontSize: '14px' }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>New Password:</label>
              <input
                type="password"
                value={formData.newPassword}
                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                style={{ width: '100%', padding: '8px', fontSize: '14px' }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Confirm New Password:</label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                style={{ width: '100%', padding: '8px', fontSize: '14px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setFormData({
                    name: profile.name,
                    email: profile.email,
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                  });
                }}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <h2>Borrowing History</h2>
      {history.length === 0 ? (
        <div style={cardStyle}>No borrowing history</div>
      ) : (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #dee2e6' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Laptop</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Request Date</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Return Date</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Purpose</th>
              </tr>
            </thead>
            <tbody>
              {history.map((request) => (
                <tr key={request.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '10px' }}>{request.brand} {request.model}</td>
                  <td style={{ padding: '10px' }}>{new Date(request.requestDate).toLocaleDateString()}</td>
                  <td style={{ padding: '10px' }}>
                    {request.actualReturnDate ? new Date(request.actualReturnDate).toLocaleDateString() : 'N/A'}
                  </td>
                  <td style={{ padding: '10px' }}>{request.purpose || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};

export default Profile;
