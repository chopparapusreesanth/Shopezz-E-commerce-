import React, { useContext, useState } from 'react';
import { AppProvider, AppContext } from './AppContext';
import ShopView from './pages/ShopView';
import ProductDetailView from './pages/ProductDetailView';
import CartView from './pages/CartView';
import LoginView from './pages/LoginView';
import SignupView from './pages/SignupView';
import CheckoutView from './pages/CheckoutView';
import AdminDashboard from './pages/AdminDashboard';
import { ShoppingCart, Sun, Moon, LogOut, ShieldCheck, User } from 'lucide-react';
import './index.css';

function AppContent() {
  const { 
    cartItems, 
    userInfo, 
    theme, 
    toggleTheme, 
    toast, 
    logoutUser 
  } = useContext(AppContext);

  const [activeView, setActiveView] = useState('shop');
  const [redirectView, setRedirectView] = useState('shop');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleNavigate = (view, redirect = 'shop') => {
    setActiveView(view);
    setRedirectView(redirect);
  };

  return (
    <div className="app-container">
      {/* Toast Alert */}
      {toast && <div className="toast">{toast}</div>}

      {/* Navbar Header */}
      <header className="navbar">
        <a href="#" className="nav-brand" onClick={() => handleNavigate('shop')}>
          SR Shopz
        </a>

        <ul className="nav-links">
          <li>
            <a 
              className={`nav-link ${activeView === 'shop' ? 'active' : ''}`}
              onClick={() => handleNavigate('shop')}
            >
              Shop
            </a>
          </li>
          
          {userInfo?.isAdmin && (
            <li>
              <a 
                className={`nav-link ${activeView === 'admin' ? 'active' : ''}`}
                onClick={() => handleNavigate('admin')}
                style={{ color: 'var(--accent-secondary)' }}
              >
                <ShieldCheck size={16} /> Admin
              </a>
            </li>
          )}
        </ul>

        <div className="nav-actions">
          {/* Theme Toggle */}
          <button className="btn-icon" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Cart Icon */}
          <a 
            className={`nav-link ${activeView === 'cart' ? 'active' : ''}`}
            onClick={() => handleNavigate('cart')}
            style={{ position: 'relative' }}
          >
            <ShoppingCart size={20} />
            {cartItems.length > 0 && (
              <span className="badge" style={{ position: 'absolute', top: '-8px', right: '-12px' }}>
                {cartItems.reduce((acc, item) => acc + item.qty, 0)}
              </span>
            )}
          </a>

          {/* User Profile / Auth Status */}
          {userInfo ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '14px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <User size={14} /> {userInfo.name.split(' ')[0]}
              </span>
              <button 
                className="btn-icon" 
                onClick={logoutUser} 
                title="Log Out"
                style={{ color: 'var(--danger-color)' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button 
              className="btn btn-secondary" 
              style={{ padding: '8px 16px', borderRadius: '6px' }}
              onClick={() => handleNavigate('login')}
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Main Core View Area */}
      <main className="main-content">
        {activeView === 'shop' && (
          <ShopView onSelectProduct={(p) => setSelectedProduct(p)} />
        )}
        
        {activeView === 'cart' && (
          <CartView onNavigate={handleNavigate} />
        )}

        {activeView === 'login' && (
          <LoginView onNavigate={handleNavigate} redirectView={redirectView} />
        )}

        {activeView === 'signup' && (
          <SignupView onNavigate={handleNavigate} redirectView={redirectView} />
        )}

        {activeView === 'checkout' && (
          <CheckoutView onNavigate={handleNavigate} />
        )}

        {activeView === 'admin' && (
          <AdminDashboard />
        )}
      </main>

      {/* Product Detail Modal Overlay */}
      {selectedProduct && (
        <ProductDetailView 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
        />
      )}

      {/* Footer */}
      <footer className="footer">
        <p>
          &copy; 2026 SR Shopz. Crafted with rich aesthetics. Built using React, Node, and MongoDB.
        </p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
