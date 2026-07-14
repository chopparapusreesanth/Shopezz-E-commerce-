import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../AppContext';
import { Search, ShoppingBag, Star, Eye } from 'lucide-react';
import heroImg from '../assets/hero.jpeg';

const ShopView = ({ onSelectProduct }) => {
  const { products, loadingProducts, fetchProducts, addToCart } = useContext(AppContext);
  const [keyword, setKeyword] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Electronics', 'Apparel', 'Home & Living', 'Accessories'];

  useEffect(() => {
    fetchProducts(keyword, activeCategory);
  }, [activeCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts(keyword, activeCategory);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-text">
          <h1>
            Discover the Future of <span>Online Retail</span>
          </h1>
          <p>
            Experience a curated universe of premium products. Fast shipping, responsive dark mode, 
            and premium glassmorphism visuals await your shopping experience.
          </p>
          <a href="#shop-catalog" className="btn btn-primary">
            Explore Collection
          </a>
        </div>
        <div className="hero-image">
          <img src={heroImg} alt="SR Shopz Hero Banner" />
        </div>
      </section>

      {/* Catalog Search and Categories */}
      <section id="shop-catalog" style={{ scrollMarginTop: '100px', padding: '40px 0 20px' }}>
        <div className="catalog-header">
          <h2>Our Collection</h2>
          <form onSubmit={handleSearchSubmit} className="search-bar">
            <Search size={18} className="text-muted" />
            <input
              type="text"
              placeholder="Search products..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </form>
        </div>

        <div className="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Products Display */}
      {loadingProducts ? (
        <div style={{ textAlign: 'center', padding: '80px 0', fontSize: '18px', color: 'var(--text-muted)' }}>
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', fontSize: '18px', color: 'var(--text-muted)' }}>
          No products found.
        </div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <div key={product._id} className="product-card">
              <div className="product-img-wrapper" onClick={() => onSelectProduct(product)}>
                <img src={product.image} alt={product.name} />
                <span className="product-category">{product.category}</span>
              </div>
              <div className="product-info">
                <span className="product-brand">{product.brand}</span>
                <h3 className="product-title" onClick={() => onSelectProduct(product)} style={{ cursor: 'pointer' }}>
                  {product.name}
                </h3>
                
                <div className="product-rating">
                  <Star size={14} fill="#fbbf24" stroke="none" />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="product-rating-count">({product.numReviews})</span>
                </div>

                <div className="product-footer">
                  <span className="product-price">${product.price.toFixed(2)}</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      className="btn-icon" 
                      onClick={() => onSelectProduct(product)}
                      title="View Details"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '8px 12px', borderRadius: '6px' }}
                      onClick={() => addToCart(product)}
                      disabled={product.countInStock === 0}
                    >
                      <ShoppingBag size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShopView;
