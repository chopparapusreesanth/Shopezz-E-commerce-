import React, { useContext } from 'react';
import { AppContext } from '../AppContext';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';

const CartView = ({ onNavigate }) => {
  const { cartItems, updateCartQty, removeFromCart, userInfo } = useContext(AppContext);

  // Calculations
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingPrice = itemsPrice > 100 || itemsPrice === 0 ? 0 : 10.0;
  const taxPrice = Number((0.08 * itemsPrice).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  const handleCheckout = () => {
    if (userInfo) {
      onNavigate('checkout');
    } else {
      onNavigate('login', 'checkout'); // Redirect back to checkout after login
    }
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <ShoppingBag size={64} className="text-muted" style={{ marginBottom: '24px', opacity: 0.5 }} />
        <h2 style={{ marginBottom: '12px' }}>Your Cart is Empty</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
          Explore our premium collections and add some items to your cart.
        </p>
        <button className="btn btn-primary" onClick={() => onNavigate('shop')}>
          Go Shopping
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="cart-title">Shopping Cart</h2>
      
      <div className="cart-layout">
        {/* Cart items list */}
        <div className="cart-items">
          {cartItems.map((item) => (
            <div key={item.product} className="cart-item">
              <img src={item.image} alt={item.name} />
              
              <div className="cart-item-details">
                <div className="cart-item-title">{item.name}</div>
                <div className="cart-item-price">${item.price.toFixed(2)}</div>
              </div>

              <div className="cart-item-actions">
                <select
                  className="qty-select"
                  value={item.qty}
                  onChange={(e) => updateCartQty(item.product, Number(e.target.value))}
                >
                  {[...Array(item.countInStock).keys()].map((x) => (
                    <option key={x + 1} value={x + 1}>
                      {x + 1}
                    </option>
                  ))}
                </select>

                <button 
                  className="btn-icon" 
                  style={{ color: 'var(--danger-color)' }}
                  onClick={() => removeFromCart(item.product)}
                  title="Remove Item"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Checkout Summary */}
        <div className="cart-summary">
          <h3 style={{ marginBottom: '20px', fontWeight: '700' }}>Order Summary</h3>
          
          <div className="summary-row">
            <span>Items Subtotal:</span>
            <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>
              ${itemsPrice.toFixed(2)}
            </span>
          </div>

          <div className="summary-row">
            <span>Shipping:</span>
            <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>
              {shippingPrice === 0 ? 'Free' : `$${shippingPrice.toFixed(2)}`}
            </span>
          </div>

          <div className="summary-row">
            <span>Sales Tax (8%):</span>
            <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>
              ${taxPrice.toFixed(2)}
            </span>
          </div>

          <div className="summary-row total">
            <span>Order Total:</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '24px', padding: '12px' }}
            onClick={handleCheckout}
          >
            Proceed to Checkout <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartView;
