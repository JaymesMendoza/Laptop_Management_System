import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import type { Laptop } from '../types';

const Laptops = () => {
  const [laptops, setLaptops] = useState<Laptop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedLaptop, setSelectedLaptop] = useState<Laptop | null>(null);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [expectedReturnDate, setExpectedReturnDate] = useState('');
  const [purpose, setPurpose] = useState('');

  useEffect(() => {
    fetchLaptops();
  }, [statusFilter]);

  const fetchLaptops = async () => {
    try {
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      
      const response = await api.get('/laptops', { params });
      setLaptops(response.data);
    } catch (error) {
      console.error('Failed to fetch laptops:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBorrowRequest = async () => {
    if (!selectedLaptop || !expectedReturnDate) return;

    try {
      await api.post('/borrow-requests', {
        laptopId: selectedLaptop.id,
        expectedReturnDate,
        purpose,
      });
      alert('Borrow request submitted successfully!');
      setShowBorrowModal(false);
      setSelectedLaptop(null);
      setExpectedReturnDate('');
      setPurpose('');
      fetchLaptops();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to submit request');
    }
  };

  const filteredLaptops = laptops.filter(laptop =>
    laptop.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    laptop.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    laptop.serialNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return '#28a745';
      case 'borrowed': return '#ffc107';
      case 'maintenance': return '#17a2b8';
      case 'damaged': return '#dc3545';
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
      <h1>Available Laptops</h1>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input
          type="text"
          placeholder="Search by model, brand, or serial number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1, padding: '8px', fontSize: '14px' }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: '8px', fontSize: '14px' }}
        >
          <option value="">All Status</option>
          <option value="available">Available</option>
          <option value="borrowed">Borrowed</option>
          <option value="maintenance">Maintenance</option>
          <option value="damaged">Damaged</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {filteredLaptops.map((laptop) => (
          <div key={laptop.id} style={cardStyle}>
            <h3>{laptop.brand} {laptop.model}</h3>
            <p><strong>Serial Number:</strong> {laptop.serialNumber}</p>
            <p><strong>Specifications:</strong> {laptop.specifications || 'N/A'}</p>
            <p>
              <strong>Status: </strong>
              <span style={{ 
                padding: '3px 8px', 
                borderRadius: '3px', 
                backgroundColor: getStatusColor(laptop.status), 
                color: 'white',
                fontSize: '12px'
              }}>
                {laptop.status}
              </span>
            </p>
            {laptop.status === 'available' && (
              <button
                onClick={() => {
                  setSelectedLaptop(laptop);
                  setShowBorrowModal(true);
                }}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  width: '100%',
                  marginTop: '10px'
                }}
              >
                Request to Borrow
              </button>
            )}
          </div>
        ))}
      </div>

      {filteredLaptops.length === 0 && (
        <div style={cardStyle}>No laptops found</div>
      )}

      {/* Borrow Modal */}
      {showBorrowModal && selectedLaptop && (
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
            <h2>Borrow Request</h2>
            <p><strong>Laptop:</strong> {selectedLaptop.brand} {selectedLaptop.model}</p>
            
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Expected Return Date:</label>
              <input
                type="date"
                value={expectedReturnDate}
                onChange={(e) => setExpectedReturnDate(e.target.value)}
                required
                min={new Date().toISOString().split('T')[0]}
                style={{ width: '100%', padding: '8px', fontSize: '14px' }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Purpose:</label>
              <textarea
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '8px', fontSize: '14px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleBorrowRequest}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Submit Request
              </button>
              <button
                onClick={() => {
                  setShowBorrowModal(false);
                  setSelectedLaptop(null);
                  setExpectedReturnDate('');
                  setPurpose('');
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
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Laptops;
