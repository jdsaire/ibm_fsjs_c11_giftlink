import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';
import './LoginPage.css';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [incorrect, setIncorrect] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const bearerToken =
    sessionStorage.getItem('bearer-token') || sessionStorage.getItem('auth-token');
  const { setIsLoggedIn, setUserName } = useAppContext();

  useEffect(() => {
    if (sessionStorage.getItem('auth-token')) {
      navigate('/app');
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIncorrect('');
    setSubmitting(true);

    try {
      const res = await fetch(`${urlConfig.backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          Authorization: bearerToken ? `Bearer ${bearerToken}` : '',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const json = await res.json();

      if (res.ok && json.authtoken) {
        sessionStorage.setItem('auth-token', json.authtoken);
        sessionStorage.setItem('name', json.userName);
        sessionStorage.setItem('email', json.userEmail);
        setUserName(json.userName);
        setIsLoggedIn(true);
        navigate('/app');
        return;
      }

      setPassword('');
      if (json.error) {
        setIncorrect(json.error);
      } else if (Array.isArray(json.errors) && json.errors.length > 0) {
        setIncorrect(json.errors.map((err) => err.msg).join(' '));
      } else {
        setIncorrect('Invalid email or password.');
      }
    } catch {
      setIncorrect('Unable to reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="giftlink-container">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="login-card p-4 border rounded">
            <h1 className="h2 text-center mb-4 fw-bold">Sign In to GiftLink</h1>
            <form onSubmit={handleLogin} noValidate>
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
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setIncorrect('');
                  }}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setIncorrect('');
                  }}
                  required
                />
              </div>

              <div className="text-danger mb-3" role="alert" aria-live="polite">
                {incorrect}
              </div>

              <button type="submit" className="btn btn-primary w-100 mb-3" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Login'}
              </button>
            </form>
            <p className="mt-3 mb-0 text-center">
              New here?{' '}
              <Link to="/app/register" className="auth-inline-link">
                Register Here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
