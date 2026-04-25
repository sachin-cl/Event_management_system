import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { store } from './store';
import { Ticket, LogOut, User, Settings } from 'lucide-react';

const Layout = () => {
  const user = store.getCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    store.logout();
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="navbar">
        <Link to="/" className="navbar-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Ticket color="var(--primary)" />
          ConcertPass
        </Link>
        <div className="navbar-links">
          <Link to="/" className={`navbar-link ${location.pathname === '/' ? 'active' : ''}`}>Concerts</Link>
          {user ? (
            <>
              <Link to="/my-tickets" className={`navbar-link ${location.pathname === '/my-tickets' ? 'active' : ''}`}>My Tickets</Link>
              {user.role === 'admin' && (
                <Link to="/admin" className={`navbar-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}>
                  <Settings size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                  Admin
                </Link>
              )}
              <button onClick={handleLogout} className="button outline" style={{ padding: '0.3rem 0.8rem' }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Log In</Link>
              <Link to="/signup" className="button">Sign Up</Link>
            </>
          )}
        </div>
      </nav>
      <main className="container" style={{ flex: 1, width: '100%' }}>
        <Outlet />
      </main>
      <footer style={{ backgroundColor: 'var(--card-bg)', borderTop: '1px solid var(--border-color)', padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <p>&copy; 2024 ConcertPass. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Layout;
