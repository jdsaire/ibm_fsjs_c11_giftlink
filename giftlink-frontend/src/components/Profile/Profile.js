import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';
import './Profile.css';

const Profile = () => {
  const [userDetails, setUserDetails] = useState({ name: '', email: '' });
  const [updatedDetails, setUpdatedDetails] = useState({ name: '', email: '' });
  const { setUserName, logout } = useAppContext();
  const [changed, setChanged] = useState('');
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const authtoken = sessionStorage.getItem('auth-token');
    if (!authtoken) {
      navigate('/app/login');
      return;
    }

    const email = sessionStorage.getItem('email') || '';
    const name = sessionStorage.getItem('name') || '';
    const storedUserDetails = { name, email };
    setUserDetails(storedUserDetails);
    setUpdatedDetails(storedUserDetails);
  }, [navigate]);

  const handleEdit = () => {
    setError('');
    setChanged('');
    setEditMode(true);
  };

  const handleInputChange = (e) => {
    setUpdatedDetails({
      ...updatedDetails,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setChanged('');

    const authtoken = sessionStorage.getItem('auth-token');
    if (!authtoken) {
      logout();
      navigate('/app/login');
      return;
    }

    const trimmedName = (updatedDetails.name || '').trim();
    if (!trimmedName) {
      setError('A name is required.');
      return;
    }

    try {
      const response = await fetch(`${urlConfig.backendUrl}/api/auth/update`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${authtoken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: trimmedName }),
      });

      if (response.status === 401) {
        logout();
        navigate('/app/login');
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update profile.');
      }

      if (data.authtoken) {
        sessionStorage.setItem('auth-token', data.authtoken);
      }
      sessionStorage.setItem('name', trimmedName);
      setUserName(trimmedName);

      const nextDetails = { ...updatedDetails, name: trimmedName };
      setUserDetails(nextDetails);
      setUpdatedDetails(nextDetails);
      setEditMode(false);
      setChanged('Name Changed Successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    }
  };

  return (
    <div className="giftlink-container">
      <div className="profile-container border rounded">
        {editMode ? (
          <form onSubmit={handleSubmit}>
            <h1 className="h2 mb-3">Edit Profile</h1>
            <div className="mb-3">
              <label htmlFor="profileEmail" className="form-label">
                Email
              </label>
              <input
                id="profileEmail"
                type="email"
                name="email"
                className="form-control"
                value={userDetails.email}
                disabled
              />
            </div>

            <div className="mb-3">
              <label htmlFor="profileName" className="form-label">
                Name
              </label>
              <input
                id="profileName"
                type="text"
                name="name"
                className="form-control"
                value={updatedDetails.name}
                onChange={handleInputChange}
                required
              />
            </div>

            {error && (
              <div className="text-danger mb-3" role="alert" aria-live="polite">
                {error}
              </div>
            )}

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary">
                Save
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setEditMode(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-details">
            <h1 className="h2 mb-3">Hi, {userDetails.name}</h1>
            <p className="mb-3">
              <strong>Email:</strong> {userDetails.email}
            </p>
            <button type="button" className="btn btn-primary" onClick={handleEdit}>
              Edit
            </button>
            <p className="profile-status mt-3 mb-0" aria-live="polite">
              {changed}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
