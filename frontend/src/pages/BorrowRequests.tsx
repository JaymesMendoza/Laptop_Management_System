import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import type { BorrowRequest } from '../types';
import { useAuth } from '../contexts/AuthContext';

const BorrowRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<BorrowRequest | null>(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'return' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [returnNotes, setReturnNotes] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/borrow-requests');
      setRequests(response.data);
    } catch (error) {
      console.error('Failed to fetch borrow requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;

    try {
      await api.put(`/borrow-requests/${selectedRequest.id}/approve`);
      alert('Request approved successfully!');
      setShowActionModal(false);
      setSelectedRequest(null);
      fetchRequests();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to approve request');
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;

    try {
      await api.put(`/borrow-requests/${selectedRequest.id}/reject`, { rejectionReason });
      alert('Request rejected successfully!');
      setShowActionModal(false);
      setSelectedRequest(null);
      setRejectionReason('');
      fetchRequests();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to reject request');
    }
  };

  const handleReturn = async () => {
    if (!selectedRequest) return;

    try {
      await api.put(`/borrow-requests/${selectedRequest.id}/return`, { notes: returnNotes });
      alert('Laptop returned successfully!');
      setShowActionModal(false);
      setSelectedRequest(null);
      setReturnNotes('');
      fetchRequests();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to process return');
    }
  };

  const openActionModal = (request: BorrowRequest, action: 'approve' | 'reject' | 'return') => {
    setSelectedRequest(request);
    setActionType(action);
    setShowActionModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#ffc107';
      case 'approved': return '#28a745';
      case 'rejected': return '#dc3545';
      case 'returned': return '#6c757d';
      default: return '#6c757d';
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
      <h1>Borrow Requests</h1>

      {requests.length === 0 ? (
        <div style={cardStyle}>No borrow requests found</div>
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
                <th style={{ padding: '10px', textAlign: 'left' }}>Request Date</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Expected Return</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                  {(user?.role === 'admin' || user?.role === 'staff') && (
                    <td style={{ padding: '10px' }}>{request.borrowerName}</td>
                  )}
                  <td style={{ padding: '10px' }}>{request.brand} {request.model}</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{ 
                      padding: '3px 8px', 
                      borderRadius: '3px', 
                      backgroundColor: getStatusColor(request.status), 
                      color: 'white',
                      fontSize: '12px'
                    }}>
                      {request.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>{new Date(request.requestDate).toLocaleDateString()}</td>
                  <td style={{ padding: '10px' }}>
                    {request.expectedReturnDate ? new Date(request.expectedReturnDate).toLocaleDateString() : 'N/A'}
                  </td>
                  <td style={{ padding: '10px' }}>
                    {(user?.role === 'admin' || user?.role === 'staff') && request.status === 'pending' && (
                      <>
                        <button
                          onClick={() => openActionModal(request, 'approve')}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#28a745',
                            color: 'white',
                            border: 'none',
                            cursor: 'pointer',
                            marginRight: '5px',
                            fontSize: '12px'
                          }}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => openActionModal(request, 'reject')}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {request.status === 'approved' && (
                      <button
                        onClick={() => openActionModal(request, 'return')}
                        style={{
                          padding: '5px 10px',
                          backgroundColor: '#007bff',
                          color: 'white',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        Return
                      </button>
                    )}
                    {request.status === 'rejected' && request.rejectionReason && (
                      <small style={{ color: '#dc3545' }}>{request.rejectionReason}</small>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Action Modal */}
      {showActionModal && selectedRequest && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '5px',
            maxWidth: '500px',
            width: '100%'
          }}>
            {actionType === 'approve' && (
              <>
                <h2>Approve Request</h2>
                <p>Are you sure you want to approve this borrow request?</p>
                <p><strong>Borrower:</strong> {selectedRequest.borrowerName}</p>
                <p><strong>Laptop:</strong> {selectedRequest.brand} {selectedRequest.model}</p>
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button
                    onClick={handleApprove}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    Confirm Approve
                  </button>
                  <button
                    onClick={() => {
                      setShowActionModal(false);
                      setSelectedRequest(null);
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}

            {actionType === 'reject' && (
              <>
                <h2>Reject Request</h2>
                <p><strong>Borrower:</strong> {selectedRequest.borrowerName}</p>
                <p><strong>Laptop:</strong> {selectedRequest.brand} {selectedRequest.model}</p>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Rejection Reason:</label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={3}
                    style={{ width: '100%', padding: '8px', fontSize: '14px' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={handleReject}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    Confirm Reject
                  </button>
                  <button
                    onClick={() => {
                      setShowActionModal(false);
                      setSelectedRequest(null);
                      setRejectionReason('');
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}

            {actionType === 'return' && (
              <>
                <h2>Return Laptop</h2>
                <p><strong>Laptop:</strong> {selectedRequest.brand} {selectedRequest.model}</p>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>Return Notes (optional):</label>
                  <textarea
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                    rows={3}
                    placeholder="Any damages or notes about the condition..."
                    style={{ width: '100%', padding: '8px', fontSize: '14px' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={handleReturn}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: '#007bff',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    Confirm Return
                  </button>
                  <button
                    onClick={() => {
                      setShowActionModal(false);
                      setSelectedRequest(null);
                      setReturnNotes('');
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default BorrowRequests;
