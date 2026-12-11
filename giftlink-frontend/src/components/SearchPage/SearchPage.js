import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import './SearchPage.css';

const CATEGORIES = ['Living Room', 'Bedroom', 'Bathroom', 'Kitchen', 'Office'];
const CONDITIONS = ['New', 'Like New', 'Older'];

function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');
  const [ageRange, setAgeRange] = useState(6);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchAllGifts = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${urlConfig.backendUrl}/api/gifts`);
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }
      const data = await response.json();
      setSearchResults(data);
    } catch (err) {
      setError(err.message || 'Unable to load gifts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllGifts();
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    const baseUrl = `${urlConfig.backendUrl}/api/search?`;
    const queryParams = new URLSearchParams({
      name: searchQuery.trim(),
      age_years: String(ageRange),
      category: selectedCategory,
      condition: selectedCondition,
    }).toString();

    try {
      const response = await fetch(`${baseUrl}${queryParams}`);
      if (!response.ok) {
        throw new Error('Search failed');
      }
      const data = await response.json();
      setSearchResults(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch search results.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedCondition('');
    setAgeRange(6);
    fetchAllGifts();
  };

  const goToDetailsPage = (productId) => {
    navigate(`/app/product/${productId}`);
  };

  return (
    <div className="giftlink-container search-page">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <header className="search-header mb-4">
            <h1>Search Community Gifts</h1>
            <p className="text-muted mb-0">
              Combine room category, item condition, maximum age, and keyword filters.
            </p>
          </header>

          <form className="filter-section p-4 border rounded mb-4" onSubmit={handleSearch}>
            <h2 className="h5 mb-3">Filters</h2>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label htmlFor="categorySelect" className="form-label">
                  Category
                </label>
                <select
                  id="categorySelect"
                  className="form-select dropdown-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="">All</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="conditionSelect" className="form-label">
                  Condition
                </label>
                <select
                  id="conditionSelect"
                  className="form-select dropdown-filter"
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                >
                  <option value="">All</option>
                  {CONDITIONS.map((condition) => (
                    <option key={condition} value={condition}>
                      {condition}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <label htmlFor="ageRange" className="form-label">
                  Maximum age: Less than {ageRange} {Number(ageRange) === 1 ? 'year' : 'years'}
                </label>
                <input
                  type="range"
                  className="form-range age-range-slider"
                  id="ageRange"
                  min="1"
                  max="10"
                  value={ageRange}
                  onChange={(e) => setAgeRange(Number(e.target.value))}
                />
              </div>

              <div className="col-12">
                <label htmlFor="searchQueryInput" className="form-label">
                  Keyword
                </label>
                <input
                  id="searchQueryInput"
                  type="text"
                  className="form-control search-input"
                  placeholder="Search for items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="col-12 d-flex flex-wrap gap-2">
                <button type="submit" className="btn btn-primary search-button">
                  Search
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleReset}
                >
                  Reset
                </button>
              </div>
            </div>
          </form>

          <p className="search-status mb-3" aria-live="polite">
            {loading
              ? 'Loading search results...'
              : `${searchResults.length} matching ${searchResults.length === 1 ? 'gift' : 'gifts'}`}
          </p>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <div className="search-results">
            {!loading && searchResults.length > 0 ? (
              searchResults.map((product) => (
                <article key={product.id} className="card search-results-card mb-3">
                  <div className="row g-0 align-items-stretch">
                    <div className="col-12 col-sm-4">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="search-result-img"
                          loading="lazy"
                        />
                      ) : (
                        <div className="no-image-available h-100">No Image Available</div>
                      )}
                    </div>
                    <div className="col-12 col-sm-8 d-flex flex-column">
                      <div className="card-body">
                        <h2 className="card-title h5">{product.name}</h2>
                        <div className="gift-meta-row mb-2">
                          <span className="category-chip">{product.category}</span>
                          <span className="category-chip">{product.condition}</span>
                        </div>
                        <p className="card-text mb-0">
                          {product.description
                            ? `${product.description.slice(0, 110)}...`
                            : 'Household gift item.'}
                        </p>
                      </div>
                      <div className="card-footer bg-transparent border-0 pt-0 pb-3 px-3">
                        <button
                          type="button"
                          onClick={() => goToDetailsPage(product.id)}
                          className="btn btn-primary"
                        >
                          View More
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              !loading && (
                <div className="alert alert-info" role="alert">
                  No products found. Please revise your filters.
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SearchPage;
