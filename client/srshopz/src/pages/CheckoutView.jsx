import React, { useContext, useState } from 'react';
import { AppContext } from '../AppContext';
import { MapPin, CreditCard, ShoppingBag, CheckCircle } from 'lucide-react';

const CheckoutView = ({ onNavigate }) => {
  const {
    cartItems,
    userInfo,
    shippingAddress,
    setShippingAddress,
    clearCart,
    API_URL,
    showToast,
  } = useContext(AppContext);

  const [step, setStep] = useState(1); // 1 = Shipping, 2 = Place Order, 3 = Success
  const [address, setAddress] = useState(shippingAddress.address || '');
  const [city, setCity] = useState(shippingAddress.city || '');
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || '');
  const [country, setCountry] = useState(shippingAddress.country || '');
  const [loading, setLoading] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  // Math
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingPrice = itemsPrice > 100 ? 0 : 10.0;
  const taxPrice = Number((0.08 * itemsPrice).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!address || !city || !postalCode || !country) {
      showToast('Please fill out all address fields');
      return;
    }
    setShippingAddress({ address, city, postalCode, country });
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      // 1. Submit Order to Backend
      const orderRes = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
        body: JSON.stringify({
          orderItems: cartItems,
          shippingAddress: { address, city, postalCode, country },
          paymentMethod: 'Credit Card',
          itemsPrice,
          shippingPrice,
          taxPrice,
          totalPrice,
        }),
      });

      const orderData = await orderRes.json();

      if (orderRes.ok) {
        // 2. Mock payment confirmation automatically for testing ease
        const payRes = await fetch(`${API_URL}/orders/${orderData._id}/pay`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
          },
          body: JSON.stringify({
            id: 'PAY_MOCK_' + Math.random().toString(36).substring(2, 9).toUpperCase(),
            status: 'COMPLETED',
          }),
        });

        const paidOrderData = await payRes.json();

        if (payRes.ok) {
          setCreatedOrder(paidOrderData);
          clearCart();
          setStep(3);
          showToast('Order placed & paid successfully!');
        } else {
          showToast('Order created, but payment failed.');
        }
      } else {
        showToast(orderData.message || 'Failed to place order');
      }
    } catch (err) {
      showToast('Network connection failed');
    } finally {
      setLoading(false);
    }
  };

  if (step === 3) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', maxWidth: '500px', margin: '0 auto' }}>
        <CheckCircle size={72} color="var(--success-color)" style={{ marginBottom: '24px' }} />
        <h2 style={{ marginBottom: '12px', fontWeight: '700' }}>Order Placed successfully!</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', lineHeight: '1.6' }}>
          Thank you for shopping with SR Shopz. Your order has been placed and auto-credited as paid.
        </p>

        {createdOrder && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '24px', textAlign: 'left', marginBottom: '32px', fontSize: '14px' }}>
            <div style={{ marginBottom: '8px' }}>
              <strong>Order ID:</strong> <span style={{ color: 'var(--text-muted)' }}>{createdOrder._id}</span>
            </div>
            <div style={{ marginBottom: '8px' }}>
              <strong>Shipping Address:</strong>{' '}
              <span style={{ color: 'var(--text-muted)' }}>
                {createdOrder.shippingAddress.address}, {createdOrder.shippingAddress.city},{' '}
                {createdOrder.shippingAddress.country}
              </span>
            </div>
            <div>
              <strong>Amount Paid:</strong>{' '}
              <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>
                ${createdOrder.totalPrice.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        <button className="btn btn-primary" onClick={() => onNavigate('shop')}>
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Wizard Steps */}
      <div className="checkout-steps">
        <div className={`checkout-step ${step >= 1 ? 'active' : ''}`}>Shipping</div>
        <div className={`checkout-step ${step >= 2 ? 'active' : ''}`}>Place Order</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '30px', marginTop: '30px' }}>
        {/* Step Content */}
        <div>
          {step === 1 ? (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '30px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={20} /> Shipping Address
              </h3>
              <form onSubmit={handleShippingSubmit}>
                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="123 Luxury Ave"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="New York"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Postal Code</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="10001"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="United States"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                  Continue to Payment Preview
                </button>
              </form>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Shipping Address Recap */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={18} /> Shipping Info
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6' }}>
                  {address}, {city}, {postalCode}, {country}
                </p>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '12px', marginTop: '12px' }}
                  onClick={() => setStep(1)}
                >
                  Edit Address
                </button>
              </div>

              {/* Order Items Preview */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShoppingBag size={18} /> Order Items
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {cartItems.map((item) => (
                    <div key={item.product} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={item.image} alt={item.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                        <span>
                          {item.name} <strong>x {item.qty}</strong>
                        </span>
                      </div>
                      <span style={{ fontWeight: '600' }}>${(item.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Totals Summary */}
        <div className="cart-summary" style={{ alignSelf: 'start' }}>
          <h3 style={{ marginBottom: '20px', fontWeight: '700' }}>Review Totals</h3>
          
          <div className="summary-row">
            <span>Items Subtotal:</span>
            <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>${itemsPrice.toFixed(2)}</span>
          </div>

          <div className="summary-row">
            <span>Shipping:</span>
            <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>
              {shippingPrice === 0 ? 'Free' : `$${shippingPrice.toFixed(2)}`}
            </span>
          </div>

          <div className="summary-row">
            <span>Sales Tax (8%):</span>
            <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>${taxPrice.toFixed(2)}</span>
          </div>

          <div className="summary-row total">
            <span>Order Total:</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>

          {step === 2 && (
            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '24px', padding: '12px' }}
              onClick={handlePlaceOrder}
              disabled={loading}
            >
              {loading ? 'Processing Order...' : 'Confirm and Pay Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutView;
