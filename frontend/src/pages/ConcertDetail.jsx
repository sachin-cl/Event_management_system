import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { store } from '../store';
import { Calendar, MapPin, Clock, Music } from 'lucide-react';

const ConcertDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [concert, setConcert] = useState(null);
  const [selectedType, setSelectedType] = useState('General');
  const user = store.getCurrentUser();

  useEffect(() => {
    if (user) {
      store.getConcert(id).then(setConcert);
    }
  }, [id, user]);

  if (!user) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '4rem auto', padding: '3rem', textAlign: 'center' }}>
        <h2>Login Required</h2>
        <p style={{ margin: '1rem 0 2rem', color: 'var(--text-muted)' }}>You must be logged in to view concert details.</p>
        <Link to="/login" className="button">Log In</Link>
      </div>
    );
  }

  if (!concert) return <div style={{ textAlign: 'center', padding: '5rem' }}>Loading...</div>;

  const handleBook = async () => {
    const user = store.getCurrentUser();
    if (!user) {
      navigate('/login');
      return;
    }
    const price = concert.prices[selectedType];
    const ticket = await store.bookTicket(concert.id, user.id, selectedType, price);
    navigate(`/checkout/${ticket.id}`);
  };

  return (
    <div className="card" style={{ maxWidth: '1000px', margin: '0 auto', padding: '0', overflow: 'hidden' }}>
      <div style={{ display: 'flex', gap: '0', flexWrap: 'wrap' }}>
        <div style={{ flex: '1.2', minWidth: '350px' }}>
          {concert.image_url ? (
            <img 
              src={concert.image_url} 
              alt={concert.event_name} 
              style={{ width: '100%', height: '100%', minHeight: '400px', objectFit: 'cover' }}
              onError={(e) => {
                e.target.onerror = null; 
                e.target.src = 'https://images.unsplash.com/photo-1459749411177-042180ce7a95?q=80&w=2070&auto=format&fit=crop';
              }}
            />
          ) : (
            <div style={{ height: '100%', minHeight: '400px', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(45deg, #1e293b, #334155)' }}>
              <span style={{ fontSize: '6rem' }}>🎵</span>
            </div>
          )}
        </div>

        <div style={{ flex: '1', minWidth: '350px', padding: '2.5rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '2rem' }}>
            <span style={{ backgroundColor: '#eff6ff', color: 'var(--primary)', padding: '0.35rem 1rem', borderRadius: '0.5rem', fontSize: '0.875rem', fontWeight: '700', marginBottom: '1rem', display: 'inline-block' }}>
              {concert.artist?.genre || 'Concert'}
            </span>
            <h1 className="page-title" style={{ marginBottom: '0.5rem', fontSize: '2.5rem' }}>{concert.event_name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '1.125rem', fontWeight: '500' }}>
              <Music size={20} /> {concert.artist?.artist_name}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', color: 'var(--text-muted)', marginBottom: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ backgroundColor: '#f1f5f9', padding: '0.75rem', borderRadius: '0.75rem' }}>
                <Calendar size={20} color="var(--primary)" />
              </div>
              <div>
                <div style={{ fontWeight: '700', color: 'var(--text-main)', fontSize: '1rem' }}>Date & Time</div>
                {new Date(concert.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} at {concert.time}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ backgroundColor: '#f1f5f9', padding: '0.75rem', borderRadius: '0.75rem' }}>
                <MapPin size={20} color="var(--primary)" />
              </div>
              <div>
                <div style={{ fontWeight: '700', color: 'var(--text-main)', fontSize: '1rem' }}>Location</div>
                {concert.location}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 'auto', backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '700' }}>Select Ticket Type</h3>
              <span style={{ fontSize: '0.875rem', fontWeight: '600', color: concert.tickets_left <= 10 ? 'var(--danger)' : 'var(--text-muted)' }}>
                {concert.tickets_left} tickets left
              </span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              {Object.entries(concert.prices).map(([type, price]) => (
                <label key={type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 1rem', border: '2px solid', borderColor: selectedType === type ? 'var(--primary)' : '#e2e8f0', borderRadius: '0.75rem', cursor: concert.tickets_left > 0 ? 'pointer' : 'not-allowed', backgroundColor: selectedType === type ? 'white' : 'white', transition: 'all 0.2s', opacity: concert.tickets_left > 0 ? 1 : 0.6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <input 
                      type="radio" 
                      name="ticketType" 
                      value={type} 
                      checked={selectedType === type} 
                      disabled={concert.tickets_left <= 0}
                      onChange={(e) => setSelectedType(e.target.value)}
                      style={{ accentColor: 'var(--primary)', width: '1.15rem', height: '1.15rem' }}
                    />
                    <span style={{ fontWeight: '600', color: selectedType === type ? 'var(--text-main)' : 'var(--text-muted)' }}>{type}</span>
                  </div>
                  <span style={{ fontWeight: '800', fontSize: '1.125rem', color: 'var(--text-main)' }}>${price}</span>
                </label>
              ))}
            </div>

            <button 
              onClick={handleBook} 
              disabled={concert.tickets_left <= 0}
              className="button" 
              style={{ 
                width: '100%', 
                padding: '1rem', 
                fontSize: '1.125rem', 
                borderRadius: '0.75rem', 
                fontWeight: '700', 
                boxShadow: concert.tickets_left > 0 ? '0 4px 6px -1px rgba(99, 102, 241, 0.2)' : 'none',
                backgroundColor: concert.tickets_left > 0 ? 'var(--primary)' : '#94a3b8'
              }}
            >
              {concert.tickets_left > 0 ? 'Confirm & Book' : 'SOLD OUT'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConcertDetail;
