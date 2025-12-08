import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import type { Laptop } from '../types';

const AdminLaptops = () => {
  const [laptops, setLaptops] = useState<Laptop[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLaptop, setEditingLaptop] = useState<Laptop | null>(null);
  const [formData, setFormData] = useState({
    model: '',
    brand: '',
    serialNumber: '',
    specifications: '',
    status: 'available'
  });

  useEffect(() => {
    fetchLaptops();
  }, []);

  const fetchLaptops = async () => {
    try {
      const response = await api.get('/laptops');
      setLaptops(response.data);
    } catch (error) {
      console.error('Failed to fetch laptops:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingLaptop) {
        await api.put(`/laptops/${editingLaptop.id}`, formData);
        alert('Laptop updated successfully!');
      } else {
        await api.post('/laptops', formData);
        alert('Laptop added successfully!');
      }
      
      setShowModal(false);
      setEditingLaptop(null);
      setFormData({ model: '', brand: '', serialNumber: '', specifications: '', status: 'available' });
      fetchLaptops();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to save laptop');
    }
  };

  const handleEdit = (laptop: Laptop) => {
    setEditingLaptop(laptop);
    setFormData({
      model: laptop.model,
      brand: laptop.brand,
      serialNumber: laptop.serialNumber,
      specifications: laptop.specifications,
      status: laptop.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this laptop?')) return;

    try {
      await api.delete(`/laptops/${id}`);
      alert('Laptop deleted successfully!');
      fetchLaptops();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to delete laptop');
    }
  };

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Manage Laptops</h1>
        <button
          onClick={() => {
            setEditingLaptop(null);
            setFormData({ model: '', brand: '', serialNumber: '', specifications: '', status: 'available' });
            setShowModal(true);
          }}
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Add New Laptop
        </button>
      </div>

      <div style={cardStyle}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #dee2e6' }}>
              <th style={{ padding: '10px', textAlign: 'left' }}>Brand</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Model</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Serial Number</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Specifications</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Status</th>
              <th style={{ padding: '10px', textAlign: 'left' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {laptops.map((laptop) => (
              <tr key={laptop.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                <td style={{ padding: '10px' }}>{laptop.brand}</td>
                <td style={{ padding: '10px' }}>{laptop.model}</td>
                <td style={{ padding: '10px' }}>{laptop.serialNumber}</td>
                <td style={{ padding: '10px' }}>{laptop.specifications || 'N/A'}</td>
                <td style={{ padding: '10px' }}>
                  <span style={{ 
                    padding: '3px 8px', 
                    borderRadius: '3px', 
                    backgroundColor: getStatusColor(laptop.status), 
                    color: 'white',
                    fontSize: '12px'
                  }}>
                    {laptop.status}
                  </span>
                </td>
                <td style={{ padding: '10px' }}>
                  <button
                    onClick={() => handleEdit(laptop)}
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
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(laptop.id)}
                    style={{
                      padding: '5px 10px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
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
            <h2>{editingLaptop ? 'Edit Laptop' : 'Add New Laptop'}</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Brand:</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  required
                  style={{ width: '100%', padding: '8px', fontSize: '14px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Model:</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  required
                  style={{ width: '100%', padding: '8px', fontSize: '14px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Serial Number:</label>
                <input
                  type="text"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  required
                  style={{ width: '100%', padding: '8px', fontSize: '14px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Specifications:</label>
                <textarea
                  value={formData.specifications}
                  onChange={(e) => setFormData({ ...formData, specifications: e.target.value })}
                  rows={3}
                  placeholder="e.g., Intel i7, 16GB RAM, 512GB SSD"
                  style={{ width: '100%', padding: '8px', fontSize: '14px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Status:</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  style={{ width: '100%', padding: '8px', fontSize: '14px' }}
                >
                  <option value="available">Available</option>
                  <option value="borrowed">Borrowed</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="damaged">Damaged</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {editingLaptop ? 'Update' : 'Add'} Laptop
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingLaptop(null);
                    setFormData({ model: '', brand: '', serialNumber: '', specifications: '', status: 'available' });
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
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AdminLaptops;
