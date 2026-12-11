import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AuthContext';

export default function Navbar() {
  const { isLoggedIn, setIsLoggedIn, userName, setUserName, logout } = useAppContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const authTokenFromSession = sessionStorage.getItem('auth-token');
    const nameFromSession = sessionStorage.getItem('name');
    if (authTokenFromSession && nameFromSession) {
      setIsLoggedIn(true);
      setUserName(nameFromSession);
    }
  }, [isLoggedIn, setIsLoggedIn, setUserName]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/app');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar navbar-expand-lg giftlink-navbar" id="navbar_container">
      <div className="container-fluid giftlink-navbar-inner px-0">
        <Link className="navbar-brand giftlink-brand" to="/app" onClick={closeMenu}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <rect x="3" y="9" width="18" height="12" rx="2" stroke="#0F5C4D" strokeWidth="2" />
            <path d="M12 9V21" stroke="#0F5C4D" strokeWidth="2" />
            <path d="M3 13H21" stroke="#0F5C4D" strokeWidth="2" />
            <path
              d="M12 9C10 9 7 7.5 7 5.5C7 4.1 8.1 3 9.5 3C11 3 12 4.8 12 9Z"
              stroke="#0F5C4D"
              strokeWidth="2"
            />
            <path
              d="M12 9C14 9 17 7.5 17 5.5C17 4.1 15.9 3 14.5 3C13 3 12 4.8 12 9Z"
              stroke="#0F5C4D"
              strokeWidth="2"
            />
          </svg>
          <span>GiftLink</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="navbarNav"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          className={`collapse navbar-collapse justify-content-end${menuOpen ? ' show' : ''}`}
          id="navbarNav"
        >
          <ul className="navbar-nav giftlink-nav-list">
            <li className="nav-item">
              <a className="nav-link" href="/home.html" onClick={closeMenu}>
                Home
              </a>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/app" end onClick={closeMenu}>
                Gifts
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/app/search" onClick={closeMenu}>
                Search
              </NavLink>
            </li>
            {isLoggedIn ? (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/app/profile" onClick={closeMenu}>
                    Welcome, {userName}
                  </NavLink>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className="nav-link logout-btn"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link login-btn" to="/app/login" onClick={closeMenu}>
                    Login
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link register-btn" to="/app/register" onClick={closeMenu}>
                    Register
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
