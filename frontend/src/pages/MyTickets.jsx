import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { store } from '../store';

const MyTickets = () => {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    const user = store.getCurrentUser();
    if (user) {
      store.getUserTickets(user.id).then(setTickets);
    }
  }, []);

  return (
    <div>
      <h2 className="page-title">My Tickets</h2>
      {tickets.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <p>You haven't booked any tickets yet.</p>
          <Link to="/" className="button mt-4">Browse Concerts</Link>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Concert</th>
                <th>Date</th>
                <th>Ticket Type</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(t => (
                <tr key={t.id}>
                  <td style={{ fontWeight: '500' }}>{t.concert?.event_name}</td>
                  <td>{new Date(t.concert?.date).toLocaleDateString()}</td>
                  <td>{t.ticket_type}</td>
                  <td>${t.price}</td>
                  <td>
                    <span className={`badge ${t.status.toLowerCase()}`}>{t.status}</span>
                  </td>
                  <td>
                    {t.status === 'Pending' && (
                      <Link to={`/checkout/${t.id}`} className="button" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
                        Pay Now
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyTickets;
