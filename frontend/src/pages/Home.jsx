import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { store } from '../store';
import { Calendar, MapPin, Clock, Users, ChevronLeft, ChevronRight, Ticket as TicketIcon } from 'lucide-react';

const Home = () => {
  const [concerts, setConcerts] = useState([]);

  const user = store.getCurrentUser();

  useEffect(() => {
    if (user) {
      store.getConcerts().then(setConcerts);
    }
  }, [user]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const nextEvent = () => {
    setCurrentIndex((prev) => (prev + 1) % concerts.length);
  };

  const prevEvent = () => {
    setCurrentIndex((prev) => (prev - 1 + concerts.length) % concerts.length);
  };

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
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h2 style={{ 
          fontSize: '3.5rem', 
          fontWeight: '900', 
          color: 'var(--text-main)',
          letterSpacing: '-0.02em',
          marginBottom: '0.5rem'
        }}>
          Featured Events
        </h2>
        <div style={{ 
          width: '80px', 
          height: '6px', 
          backgroundColor: 'var(--primary)', 
          margin: '0 auto', 
          borderRadius: '999px' 
        }}></div>
      </div>

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', margin: '0 auto' }}>
        {concerts.length > 0 && (
          <>
            {concerts.length > 1 && (
              <button 
                onClick={prevEvent}
                style={{
                  position: 'absolute',
                  left: '0',
                  zIndex: 10,
                  backgroundColor: 'white',
                  border: '1px solid var(--border-color)',
                  borderRadius: '50%',
                  width: '56px',
                  height: '56px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                  color: 'var(--text-main)',
                  transition: 'all 0.2s',
                  transform: 'translateX(-50%)'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(-50%) scale(1.1)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(-50%) scale(1)'}
              >
                <ChevronLeft size={28} />
              </button>
            )}

            <div style={{ overflow: 'hidden', width: '100%', maxWidth: '1100px', borderRadius: '1.5rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
              <div style={{ 
                display: 'flex', 
                transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                transform: `translateX(-${currentIndex * 100}%)`
              }}>
                {concerts.map(c => (
                  <div key={c.id} style={{ minWidth: '100%' }}>
                    <Link to={`/concert/${c.id}`} style={{ display: 'flex', flexDirection: 'column', md: 'row', textDecoration: 'none', color: 'inherit', backgroundColor: 'white' }}>
                      <div style={{ position: 'relative', height: '500px', width: '100%', overflow: 'hidden' }}>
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
                            <span style={{ fontSize: '8rem' }}>🎵</span>
                          </div>
                        )}
                        <div style={{ position: 'absolute', top: '2rem', right: '2rem' }}>
                          <span style={{ backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(4px)', color: 'var(--text-main)', padding: '0.65rem 1.5rem', borderRadius: '1rem', fontSize: '1rem', fontWeight: '800', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            {c.artist?.genre || 'Live Event'}
                          </span>
                        </div>
                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '4rem 3rem 2rem', background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', color: 'white' }}>
                          <h3 style={{ fontSize: '3rem', fontWeight: '900', marginBottom: '0.5rem', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>{c.event_name}</h3>
                          <div style={{ display: 'flex', gap: '2rem', fontSize: '1.125rem', fontWeight: '500', opacity: 0.9 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calendar size={20} /> {new Date(c.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={20} /> {c.location}</div>
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ padding: '3rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                          <div style={{ flex: 1 }}>
                            <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', lineHeight: '1.6', marginBottom: '0' }}>
                              Join us for an incredible {c.artist?.genre?.toLowerCase() || 'event'} featuring {c.artist?.artist_name || 'top artists'}. This is a night you don't want to miss!
                            </p>
                          </div>
                          <div style={{ textAlign: 'right', marginLeft: '3rem' }}>
                            <div style={{ fontSize: '0.875rem', textTransform: 'uppercase', fontWeight: '700', color: '#94a3b8', marginBottom: '0.25rem' }}>Starting from</div>
                            <div style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--primary)' }}>${c.prices?.General || 0}</div>
                          </div>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '3rem' }}>
                          <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>
                              <Clock size={18} /> <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase' }}>Time</span>
                            </div>
                            <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>{c.time}</div>
                          </div>
                          <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>
                              <Users size={18} /> <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase' }}>Availability</span>
                            </div>
                            <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>{c.tickets_left} Tickets Left</div>
                          </div>
                          <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>
                              <TicketIcon size={18} /> <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase' }}>Type</span>
                            </div>
                            <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>Mobile Entry</div>
                          </div>
                        </div>

                        <div style={{ marginTop: 'auto', display: 'flex', gap: '1.5rem' }}>
                          {c.tickets_left > 0 ? (
                            <button className="button" style={{ flex: 2, padding: '1.25rem', borderRadius: '1rem', fontSize: '1.25rem', fontWeight: '700' }}>Book Tickets Now</button>
                          ) : (
                            <button className="button" disabled style={{ flex: 2, padding: '1.25rem', borderRadius: '1rem', fontSize: '1.25rem', fontWeight: '700', backgroundColor: '#94a3b8', cursor: 'not-allowed' }}>SOLD OUT</button>
                          )}
                          <Link to={`/concert/${c.id}`} className="button outline" style={{ flex: 1, padding: '1.25rem', borderRadius: '1rem', fontSize: '1.25rem', fontWeight: '700' }}>View Details</Link>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {concerts.length > 1 && (
              <button 
                onClick={nextEvent}
                style={{
                  position: 'absolute',
                  right: '0',
                  zIndex: 10,
                  backgroundColor: 'white',
                  border: '1px solid var(--border-color)',
                  borderRadius: '50%',
                  width: '56px',
                  height: '56px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                  color: 'var(--text-main)',
                  transition: 'all 0.2s',
                  transform: 'translateX(50%)'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(50%) scale(1.1)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(50%) scale(1)'}
              >
                <ChevronRight size={28} />
              </button>
            )}
          </>
        )}
      </div>

      {concerts.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '3rem' }}>
          {concerts.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              style={{
                width: currentIndex === idx ? '32px' : '12px',
                height: '12px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: currentIndex === idx ? 'var(--primary)' : '#cbd5e1',
                cursor: 'pointer',
                padding: 0,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
              aria-label={`Go to event ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
;

export default Home;
