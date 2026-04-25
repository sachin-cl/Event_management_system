import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { store } from '../store';
import { Calendar, MapPin, Clock, Users } from 'lucide-react';

const Home = () => {
  const [concerts, setConcerts] = useState([]);
  const [activeTab, setActiveTab] = useState('featured');
  const user = store.getCurrentUser();

  useEffect(() => {
    if (user) {
      store.getConcerts().then(setConcerts);
    }
  }, [user]);

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Experience Live Music</h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
          Please log in to view and book concerts.
        </p>
        <Link to="/login" className="button" style={{ padding: '0.75rem 2rem' }}>Log In to Continue</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ display: 'inline-flex', backgroundColor: '#f1f5f9', padding: '0.25rem', borderRadius: '9999px', marginBottom: '3rem' }}>
          <button 
            onClick={() => setActiveTab('featured')}
            style={{ 
              padding: '0.5rem 2rem', 
              borderRadius: '9999px', 
              border: 'none', 
              cursor: 'pointer',
              backgroundColor: activeTab === 'featured' ? 'white' : 'transparent',
              fontWeight: '600',
              boxShadow: activeTab === 'featured' ? '0 1px 3px 0 rgba(0,0,0,0.1)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            Featured Events
          </button>
          <button 
            onClick={() => setActiveTab('upcoming')}
            style={{ 
              padding: '0.5rem 2rem', 
              borderRadius: '9999px', 
              border: 'none', 
              cursor: 'pointer',
              backgroundColor: activeTab === 'upcoming' ? 'white' : 'transparent',
              fontWeight: '600',
              boxShadow: activeTab === 'upcoming' ? '0 1px 3px 0 rgba(0,0,0,0.1)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            Upcoming Events
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" style={{ gap: '2.5rem' }}>
        {concerts.map(c => (
          <Link to={`/concert/${c.id}`} key={c.id} className="card" style={{ display: 'block', textDecoration: 'none', color: 'inherit', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: 'relative', height: '240px', overflow: 'hidden' }}>
              {c.image_url ? (
                <img 
                  src={c.image_url} 
                  alt={c.event_name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.onerror = null; 
                    e.target.src = 'https://images.unsplash.com/photo-1459749411177-042180ce7a95?q=80&w=2070&auto=format&fit=crop';
                  }}
                />
              ) : (
                <div style={{ height: '100%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(45deg, #1e293b, #334155)' }}>
                  <span style={{ fontSize: '4rem' }}>🎵</span>
                </div>
              )}
              <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                <span style={{ backgroundColor: 'white', color: 'var(--text-main)', padding: '0.35rem 1rem', borderRadius: '0.5rem', fontSize: '0.75rem', fontWeight: '700', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                  {c.artist?.genre || 'Event'}
                </span>
              </div>
            </div>
            
            <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--text-main)' }}>{c.event_name}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', marginBottom: '1.5rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                Join us for an incredible {c.artist?.genre?.toLowerCase() || 'event'} featuring {c.artist?.artist_name || 'top artists'} and experience the magic live.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Calendar size={18} style={{ color: '#94a3b8' }} /> {new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at {c.time}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <MapPin size={18} style={{ color: '#94a3b8' }} /> {c.location}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Users size={18} style={{ color: '#94a3b8' }} /> {c.tickets_left} / {c.total_tickets} tickets left
                </div>
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #f1f5f9', paddingTop: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>${c.prices?.General || 0}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '500' }}>per ticket</div>
                </div>
                {c.tickets_left > 0 ? (
                  <button className="button" style={{ padding: '0.65rem 1.5rem', borderRadius: '0.5rem', fontWeight: '700', backgroundColor: '#0f172a' }}>Book Now</button>
                ) : (
                  <button className="button" disabled style={{ padding: '0.65rem 1.5rem', borderRadius: '0.5rem', fontWeight: '700', backgroundColor: '#94a3b8', cursor: 'not-allowed' }}>SOLD OUT</button>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Home;
