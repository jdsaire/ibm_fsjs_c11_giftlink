import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';
import './DetailsPage.css';

const STARTER_COMMENTS = [
  {
    author: 'John Doe',
    comment: 'I would like this!',
  },
  {
    author: 'Jane Smith',
    comment: 'Just DMed you.',
  },
  {
    author: 'Alice Johnson',
    comment: 'I will take it if it is still available.',
  },
  {
    author: 'Mike Brown',
    comment: 'This is a good one!',
  },
  {
    author: 'Sarah Wilson',
    comment: 'My family can use one. Let me know if it is still available.',
  },
];

function DetailsPage() {
  const navigate = useNavigate();
  const { productId } = useParams();
  const { logout } = useAppContext();

  const [gift, setGift] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentStatus, setCommentStatus] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    const authenticationToken = sessionStorage.getItem('auth-token');
    if (!authenticationToken) {
      navigate('/app/login');
      return;
    }

    const fetchGift = async () => {
      setLoading(true);
      setError('');
      try {
        const url = `${urlConfig.backendUrl}/api/gifts/${productId}`;
        const response = await fetch(url);
        if (response.status === 404) {
          setGift(null);
          return;
        }
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const data = await response.json();
        setGift(data);
      } catch (err) {
        setError(err.message || 'Unable to load gift details.');
      } finally {
        setLoading(false);
      }
    };

    fetchGift();
    window.scrollTo(0, 0);
  }, [productId, navigate]);

  const handleBackClick = () => {
    navigate(-1);
  };

  const formatDateAdded = (timestamp) => {
    if (!timestamp) return 'Not recorded';
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setCommentStatus('');

    const token = sessionStorage.getItem('auth-token');
    if (!token) {
      logout();
      navigate('/app/login');
      return;
    }

    const trimmed = commentText.trim();
    if (!trimmed) {
      setCommentStatus('Please enter a comment before submitting.');
      return;
    }

    setSubmittingComment(true);
    try {
      const response = await fetch(`${urlConfig.backendUrl}/api/gifts/${productId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ comment: trimmed }),
      });

      if (response.status === 401) {
        logout();
        navigate('/app/login');
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Could not post comment.');
      }

      const created = await response.json();
      setGift((prev) => ({
        ...prev,
        comments: [...(Array.isArray(prev?.comments) ? prev.comments : []), created],
      }));
      setCommentText('');
      setCommentStatus('Comment added.');
    } catch (err) {
      setCommentStatus(err.message || 'Could not post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="giftlink-container">
        <p role="status">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="giftlink-container">
        <div className="alert alert-danger" role="alert">
          Error: {error}
        </div>
      </div>
    );
  }

  if (!gift) {
    return (
      <div className="giftlink-container">
        <button type="button" className="btn btn-outline-secondary mb-3" onClick={handleBackClick}>
          Back
        </button>
        <div className="alert alert-warning" role="status">
          Gift not found
        </div>
      </div>
    );
  }

  const allComments = [
    ...STARTER_COMMENTS,
    ...(Array.isArray(gift.comments) ? gift.comments : []),
  ];

  return (
    <div className="giftlink-container details-page">
      <button type="button" className="btn btn-outline-secondary mb-3" onClick={handleBackClick}>
        Back
      </button>

      <article className="card product-details-card">
        <div className="card-header">
          <h1 className="details-title h2 mb-0">{gift.name}</h1>
        </div>
        <div className="card-body">
          <div className="image-placeholder-large mb-4">
            {gift.image ? (
              <img src={gift.image} alt={gift.name} className="product-image-large" />
            ) : (
              <div className="no-image-available-large">No Image Available</div>
            )}
          </div>

          <dl className="gift-attributes-list">
            <div className="gift-attr-row">
              <dt>Category</dt>
              <dd>{gift.category}</dd>
            </div>
            <div className="gift-attr-row">
              <dt>Condition</dt>
              <dd>{gift.condition}</dd>
            </div>
            <div className="gift-attr-row">
              <dt>Date Added</dt>
              <dd>{formatDateAdded(gift.date_added)}</dd>
            </div>
            <div className="gift-attr-row">
              <dt>Age (Years)</dt>
              <dd>{gift.age_years !== undefined ? gift.age_years : 'Not specified'}</dd>
            </div>
            <div className="gift-attr-row">
              <dt>Description</dt>
              <dd>{gift.description || 'No description provided.'}</dd>
            </div>
          </dl>
        </div>
      </article>

      <section className="comments-section mt-4" aria-labelledby="comments-heading">
        <h2 id="comments-heading" className="h3 mb-3">
          Comments
        </h2>

        <form className="comment-form card p-3 mb-4" onSubmit={handleCommentSubmit}>
          <div className="mb-3">
            <label htmlFor="commentInput" className="form-label fw-semibold">
              Add a comment
            </label>
            <textarea
              id="commentInput"
              className="form-control"
              rows="3"
              placeholder="Ask about pickup availability or item dimensions..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </div>
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submittingComment}
            >
              {submittingComment ? 'Posting...' : 'Post Comment'}
            </button>
            <span className="comment-status-msg" aria-live="polite">
              {commentStatus}
            </span>
          </div>
        </form>

        {allComments.map((item, index) => (
          <div key={item.id || `${item.author}-${index}`} className="card mb-3">
            <div className="card-body">
              <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2 mb-1">
                <p className="comment-author mb-0">
                  <strong>{item.author}</strong>
                </p>
                {item.createdAt && (
                  <time className="text-muted small" dateTime={item.createdAt}>
                    {new Date(item.createdAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </time>
                )}
              </div>
              <p className="comment-text mb-0">{item.comment}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export default DetailsPage;
