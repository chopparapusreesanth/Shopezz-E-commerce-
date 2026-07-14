import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../AppContext';
import { Check, X, ShieldAlert, PackagePlus, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const { userInfo, API_URL, showToast, fetchProducts, products } = useContext(AppContext);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'products'

  // Fetch all orders from backend
  const fetchAllOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setOrders(data);
      } else {
        showToast(data.message || 'Failed to fetch admin orders');
      }
    } catch (err) {
      showToast('Network error loading admin orders');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (userInfo && userInfo.isAdmin) {
      if (activeTab === 'orders') {
        fetchAllOrders();
      } else {
        fetchProducts();
      }
    }
  }, [activeTab]);

  // Mark order as delivered
  const handleMarkAsDelivered = async (orderId) => {
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/deliver`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      });
      const data = await res.json();
      
      if (res.ok) {
        showToast('Order marked as delivered!');
        fetchAllOrders(); // refresh list
      } else {
        showToast(data.message || 'Error updating delivery status');
      }
    } catch (err) {
      showToast('Network error saving delivery status');
    }
  };

  // Add sample product
  const handleCreateProduct = async () => {
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      });
      const data = await res.json();

      if (res.ok) {
        showToast('New sample product created!');
        fetchProducts(); // refresh products
      } else {
        showToast(data.message || 'Error creating product');
      }
    } catch (err) {
      showToast('Network error creating product');
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const res = await fetch(`${API_URL}/products/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      });
      
      if (res.ok) {
        showToast('Product deleted successfully');
        fetchProducts();
      } else {
        const data = await res.json();
        showToast(data.message || 'Error deleting product');
      }
    } catch (err) {
      showToast('Network error deleting product');
    }
  };

  if (!userInfo || !userInfo.isAdmin) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--danger-color)' }}>
        <ShieldAlert size={64} style={{ marginBottom: '24px' }} />
        <h2 style={{ marginBottom: '12px' }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)' }}>You must be logged in as an administrator to access this page.</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
        <h2>Admin Dashboard</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('orders')}
          >
            Manage Orders
          </button>
          <button 
            className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('products')}
          >
            Manage Products
          </button>
        </div>
      </div>

      {activeTab === 'orders' ? (
        <div>
          <h3>All Purchases</h3>
          {loadingOrders ? (
            <div style={{ padding: '40px 0', color: 'var(--text-muted)' }}>Loading orders...</div>
          ) : orders.length === 0 ? (
            <div style={{ padding: '40px 0', color: 'var(--text-muted)' }}>No orders registered in the system.</div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Paid</th>
                    <th>Delivered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td>{order._id}</td>
                      <td>{order.user ? order.user.name : 'Unknown User'}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>${order.totalPrice.toFixed(2)}</td>
                      <td>
                        {order.isPaid ? (
                          <span style={{ color: 'var(--success-color)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Check size={14} /> {new Date(order.paidAt).toLocaleDateString()}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--danger-color)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <X size={14} /> Unpaid
                          </span>
                        )}
                      </td>
                      <td>
                        {order.isDelivered ? (
                          <span style={{ color: 'var(--success-color)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Check size={14} /> {new Date(order.deliveredAt).toLocaleDateString()}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <X size={14} /> Pending
                          </span>
                        )}
                      </td>
                      <td>
                        {order.isPaid && !order.isDelivered && (
                          <button 
                            className="btn btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                            onClick={() => handleMarkAsDelivered(order._id)}
                          >
                            Mark Delivered
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3>Store Catalog Items</h3>
            <button className="btn btn-primary" onClick={handleCreateProduct}>
              <PackagePlus size={16} /> Create Sample Item
            </button>
          </div>
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>{product._id}</td>
                    <td>{product.name}</td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>{product.category}</td>
                    <td>{product.countInStock}</td>
                    <td>
                      <button 
                        className="btn-icon" 
                        style={{ color: 'var(--danger-color)' }}
                        onClick={() => handleDeleteProduct(product._id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
