import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';
import './RegisterPage.css';

const MIN_PASSWORD_LENGTH = 8;

function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showerr, setShowerr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { setIsLoggedIn, setUserName } = useAppContext();

  const handleRegister = async (e) => {
    e.preventDefault();
    setShowerr('');

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setShowerr('First name, last name, and a valid email are required.');
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setShowerr(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${urlConfig.backendUrl}/api/auth/register`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password,
        }),
      });

      const json = await response.json();

      if (response.ok && json.authtoken) {
        sessionStorage.setItem('auth-token', json.authtoken);
        sessionStorage.setItem('name', firstName.trim());
        sessionStorage.setItem('email', json.email);
        setUserName(firstName.trim());
        setIsLoggedIn(true);
        navigate('/app');
        return;
      }

      if (json.error) {
        setShowerr(json.error);
      } else if (Array.isArray(json.errors) && json.errors.length > 0) {
        setShowerr(json.errors.map((err) => err.msg).join(' '));
      } else {
        setShowerr('Registration failed. Please check your details and try again.');
      }
    } catch {
      setShowerr('Unable to reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="giftlink-container">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="register-card p-4 border rounded">
            <h1 className="h2 text-center mb-4 fw-bold">Create a GiftLink Account</h1>
            <form onSubmit={handleRegister} noValidate>
              <div className="mb-3">
                <label htmlFor="firstName" className="form-label">
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  className="form-control"
                  placeholder="Enter your first name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="lastName" className="form-label">
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  className="form-control"
                  placeholder="Enter your last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password (minimum 8 characters)
                </label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={MIN_PASSWORD_LENGTH}
                  required
                />
              </div>

              <div className="text-danger mb-3" role="alert" aria-live="polite">
                {showerr}
              </div>

              <button type="submit" className="btn btn-primary w-100 mb-3" disabled={submitting}>
                {submitting ? 'Creating account...' : 'Register'}
              </button>
            </form>
            <p className="mt-3 mb-0 text-center">
              Already a member?{' '}
              <Link to="/app/login" className="auth-inline-link">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
