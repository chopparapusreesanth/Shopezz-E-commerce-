import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../AppContext';
import { X, Star, MessageSquare } from 'lucide-react';

const ProductDetailView = ({ product, onClose }) => {
  const { addToCart, userInfo, API_URL, showToast } = useContext(AppContext);
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState(product.reviews || []);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Sync reviews when product changes
  useEffect(() => {
    setReviews(product.reviews || []);
  }, [product]);

  const handleAddToCart = () => {
    addToCart(product, qty);
    onClose();
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      showToast('Please write a comment');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(`${API_URL}/products/${product._id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      
      if (res.ok) {
        showToast('Review submitted successfully!');
        // Refresh product details locally
        const updatedReviews = [...reviews, {
          name: userInfo.name,
          rating: Number(rating),
          comment,
          createdAt: new Date().toISOString(),
          _id: Math.random().toString(),
        }];
        setReviews(updatedReviews);
        setComment('');
      } else {
        showToast(data.message || 'Error submitting review');
      }
    } catch (err) {
      showToast('Network error while saving review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="btn-icon modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="product-details">
          {/* Product Image */}
          <div className="details-img-area">
            <img src={product.image} alt={product.name} />
          </div>

          {/* Product Info */}
          <div className="details-info-area">
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {product.brand}
            </span>
            <h2 style={{ marginTop: '4px', fontWeight: '700' }}>{product.name}</h2>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
              <div style={{ display: 'flex', color: '#fbbf24' }}>
                <Star size={16} fill="#fbbf24" stroke="none" />
                <span style={{ marginLeft: '4px', fontWeight: 'bold' }}>{product.rating.toFixed(1)}</span>
              </div>
              <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>({reviews.length} reviews)</span>
            </div>

            <div style={{ fontSize: '26px', fontWeight: '800', margin: '20px 0 10px', color: 'var(--text-main)' }}>
              ${product.price.toFixed(2)}
            </div>

            <div className={`details-stock ${product.countInStock > 0 ? 'in-stock' : 'out-of-stock'}`}>
              {product.countInStock > 0 ? `In Stock (${product.countInStock} available)` : 'Out of Stock'}
            </div>

            <p className="details-desc">{product.description}</p>

            {product.countInStock > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Quantity:</label>
                <select 
                  className="qty-select" 
                  value={qty} 
                  onChange={(e) => setQty(Number(e.target.value))}
                >
                  {[...Array(Math.min(product.countInStock, 10)).keys()].map((x) => (
                    <option key={x + 1} value={x + 1}>
                      {x + 1}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', borderRadius: '10px' }}
              disabled={product.countInStock === 0}
              onClick={handleAddToCart}
            >
              Add to Cart - ${(product.price * qty).toFixed(2)}
            </button>

            {/* Reviews Section */}
            <div style={{ marginTop: '40px', borderTop: '1px solid var(--border-color)', paddingTop: '30px' }}>
              <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageSquare size={18} /> Customer Reviews
              </h3>

              {reviews.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', fontStyle: 'italic' }}>
                  No reviews yet. Be the first to review this product!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '30px' }}>
                  {reviews.map((rev) => (
                    <div key={rev._id} style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <strong>{rev.name}</strong>
                        <div style={{ display: 'flex', color: '#fbbf24', alignItems: 'center', gap: '2px', fontSize: '12px' }}>
                          <Star size={12} fill="#fbbf24" stroke="none" />
                          {rev.rating}
                        </div>
                      </div>
                      <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Review Form */}
              {userInfo ? (
                <form onSubmit={handleReviewSubmit} style={{ marginTop: '20px', borderTop: '1px dashed var(--border-color)', paddingTop: '20px' }}>
                  <h4 style={{ marginBottom: '16px' }}>Write a Review</h4>
                  <div className="form-group">
                    <label className="form-label">Rating</label>
                    <select
                      className="qty-select"
                      style={{ width: '100%', padding: '10px' }}
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                    >
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Good</option>
                      <option value="3">3 - Average</option>
                      <option value="2">2 - Poor</option>
                      <option value="1">1 - Terrible</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comment</label>
                    <textarea
                      className="form-input"
                      style={{ resize: 'vertical', minHeight: '80px' }}
                      rows="3"
                      placeholder="Share your thoughts about this product..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-secondary"
                    style={{ width: '100%' }}
                    disabled={submittingReview}
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.1)', textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)' }}>
                  Please log in to submit a product review.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailView;
