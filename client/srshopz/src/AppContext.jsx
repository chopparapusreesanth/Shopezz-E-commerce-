import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Load initial cart and user from localStorage
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('shopez_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [userInfo, setUserInfo] = useState(() => {
    const saved = localStorage.getItem('shopez_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('shopez_theme');
    return saved ? saved : 'dark';
  });

  const [toast, setToast] = useState(null);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [shippingAddress, setShippingAddress] = useState(() => {
    const saved = localStorage.getItem('shopez_shipping');
    return saved ? JSON.parse(saved) : { address: '', city: '', postalCode: '', country: '' };
  });

  const API_URL = 'http://localhost:5050/api';

  // Apply theme class to body
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('shopez_theme', theme);
  }, [theme]);

  // Sync cart to localStorage
  useEffect(() => {
    localStorage.setItem('shopez_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Sync shipping address
  useEffect(() => {
    localStorage.setItem('shopez_shipping', JSON.stringify(shippingAddress));
  }, [shippingAddress]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Fetch Products
  const fetchProducts = async (keyword = '', category = 'All') => {
    setLoadingProducts(true);
    try {
      let url = `${API_URL}/products`;
      const params = [];
      if (keyword) params.push(`keyword=${encodeURIComponent(keyword)}`);
      if (category && category !== 'All') params.push(`category=${encodeURIComponent(category)}`);
      
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }
      
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setProducts(data);
      } else {
        showToast(data.message || 'Error loading products');
      }
    } catch (err) {
      console.error(err);
      showToast('Backend server connection failed');
    } finally {
      setLoadingProducts(false);
    }
  };

  // Add Item to Cart
  const addToCart = (product, qty = 1) => {
    setCartItems((prevItems) => {
      const existItem = prevItems.find((x) => x.product === product._id);

      if (existItem) {
        showToast(`Updated ${product.name} quantity in Cart`);
        return prevItems.map((x) =>
          x.product === product._id ? { ...x, qty: Number(qty) } : x
        );
      } else {
        showToast(`Added ${product.name} to Cart`);
        return [
          ...prevItems,
          {
            product: product._id,
            name: product.name,
            image: product.image,
            price: product.price,
            countInStock: product.countInStock,
            qty: Number(qty),
          },
        ];
      }
    });
  };

  // Update Cart Quantity
  const updateCartQty = (productId, qty) => {
    setCartItems((prevItems) =>
      prevItems.map((x) => (x.product === productId ? { ...x, qty: Number(qty) } : x))
    );
  };

  // Remove Item from Cart
  const removeFromCart = (productId) => {
    setCartItems((prevItems) => {
      const item = prevItems.find((x) => x.product === productId);
      if (item) {
        showToast(`Removed ${item.name} from Cart`);
      }
      return prevItems.filter((x) => x.product !== productId);
    });
  };

  // Clear Cart
  const clearCart = () => {
    setCartItems([]);
  };

  // User Actions
  const loginUser = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserInfo(data);
        localStorage.setItem('shopez_user', JSON.stringify(data));
        showToast(`Welcome back, ${data.name}!`);
        return { success: true };
      } else {
        showToast(data.message || 'Login failed');
        return { success: false, message: data.message };
      }
    } catch (err) {
      showToast('Network error during login');
      return { success: false, message: 'Network connection failed' };
    }
  };

  const registerUser = async (name, email, password) => {
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserInfo(data);
        localStorage.setItem('shopez_user', JSON.stringify(data));
        showToast(`Account created! Welcome, ${data.name}`);
        return { success: true };
      } else {
        showToast(data.message || 'Registration failed');
        return { success: false, message: data.message };
      }
    } catch (err) {
      showToast('Network error during registration');
      return { success: false, message: 'Network connection failed' };
    }
  };

  const logoutUser = () => {
    setUserInfo(null);
    localStorage.removeItem('shopez_user');
    showToast('Logged out successfully');
  };

  return (
    <AppContext.Provider
      value={{
        cartItems,
        userInfo,
        theme,
        toast,
        products,
        loadingProducts,
        shippingAddress,
        setShippingAddress,
        toggleTheme,
        showToast,
        fetchProducts,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        loginUser,
        registerUser,
        logoutUser,
        API_URL,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
