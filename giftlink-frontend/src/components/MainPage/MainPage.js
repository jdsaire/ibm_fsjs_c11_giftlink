import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';

function MainPage() {
  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchGifts = async () => {
      try {
        const url = `${urlConfig.backendUrl}/api/gifts`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const data = await response.json();
        setGifts(data);
      } catch (err) {
        setError(err.message || 'Unable to load gifts.');
      } finally {
        setLoading(false);
      }
    };

    fetchGifts();
  }, []);

  const goToDetailsPage = (productId) => {
    navigate(`/app/product/${productId}`);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Date unavailable';
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getConditionClass = (condition) => {
    if (condition === 'New') return 'badge-condition-new';
    if (condition === 'Like New') return 'badge-condition-like-new';
    return 'badge-condition-older';
  };

  return (
    <div className="giftlink-container">
      <section className="catalogue-hero" aria-labelledby="catalogue-heading">
        <p className="lab-eyebrow">HOSTED LAB CAPSTONE · SIMULATED DATA · 16 ITEMS</p>
        <h1 id="catalogue-heading">Household items shared across neighbors</h1>
        <p className="hero-summary">
          Browse reusable furniture, lighting, and office pieces listed by members. Filter by room,
          condition, and item age, or sign in to inspect details and post comments.
        </p>
        <div className="hero-actions">
          <Link to="/app/search" className="btn btn-primary">
            Search Catalogue
          </Link>
          <a href="/home.html" className="btn btn-outline-secondary">
            Landing Overview
          </a>
        </div>
      </section>

      <section aria-labelledby="available-gifts-heading">
        <div className="catalogue-section-header">
          <h2 id="available-gifts-heading">Available Gifts</h2>
          <p className="giftlink-count" aria-live="polite">
            {loading ? 'Loading catalogue...' : `${gifts.length} gifts available`}
          </p>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            Unable to load gifts: {error}
          </div>
        )}

        {!loading && !error && gifts.length === 0 && (
          <div className="alert alert-info" role="status">
            No gifts are listed right now.
          </div>
        )}

        <div className="row g-4">
          {gifts.map((gift) => (
            <div key={gift.id} className="col-12 col-md-6 col-lg-4">
              <article className="card product-card">
                <div className="image-placeholder">
                  {gift.image ? (
                    <img
                      src={gift.image}
                      alt={gift.name}
                      className="card-img-top"
                      loading="lazy"
                    />
                  ) : (
                    <div className="no-image-available">No Image Available</div>
                  )}
                </div>

                <div className="card-body">
                  <h3 className="card-title h5">{gift.name}</h3>
                  <div className="gift-meta-row">
                    {gift.category && <span className="category-chip">{gift.category}</span>}
                    <span className={`condition-pill ${getConditionClass(gift.condition)}`}>
                      {gift.condition}
                    </span>
                  </div>
                  {gift.age_years !== undefined && (
                    <p className="card-text mb-0 text-muted small">
                      Age: {gift.age_years} {Number(gift.age_years) === 1 ? 'year' : 'years'}
                    </p>
                  )}
                  <p className="card-text date-added">{formatDate(gift.date_added)}</p>
                </div>

                <div className="card-footer">
                  <button
                    type="button"
                    onClick={() => goToDetailsPage(gift.id)}
                    className="btn btn-primary w-100"
                  >
                    View Details
                  </button>
                </div>
              </article>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default MainPage;
