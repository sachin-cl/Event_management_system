import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { store } from '../store';
import { CreditCard, Banknote } from 'lucide-react';

const Checkout = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [payMethod, setPayMethod] = useState('Credit Card');

  useEffect(() => {
    store.getTickets().then(allTickets => {
      const t = allTickets.find(t => t.id.toString() === ticketId.toString());
      if (!t) navigate('/my-tickets');
      else setTicket(t);
    });
  }, [ticketId, navigate]);

  if (!ticket) return <div>Loading...</div>;

  const handlePayment = async () => {
    await store.makePayment(ticket.id, ticket.price, payMethod);
    navigate('/my-tickets');
  };

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '2rem auto', padding: '2rem' }}>
      <h2 className="page-title text-center">Complete Your Payment</h2>
      
      <div style={{ backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '0.5rem', marginBottom: '2rem' }}>
        <h4 style={{ fontWeight: '600', marginBottom: '1rem' }}>Order Summary</h4>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span>Event</span>
          <span style={{ fontWeight: '500' }}>{ticket.concert?.event_name}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span>Ticket Type</span>
          <span style={{ fontWeight: '500' }}>{ticket.ticket_type}</span>
        </div>
        <div style={{ borderTop: '1px solid var(--border-color)', margin: '1rem 0', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: '700' }}>
          <span>Total Amount</span>
          <span>${ticket.price}</span>
        </div>
      </div>

      <h4 style={{ fontWeight: '600', marginBottom: '1rem' }}>Payment Method</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        {['Credit Card', 'UPI', 'Cash'].map(method => (
          <label key={method} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid', borderColor: payMethod === method ? 'var(--primary)' : 'var(--border-color)', borderRadius: '0.5rem', cursor: 'pointer', backgroundColor: payMethod === method ? '#eff6ff' : 'white' }}>
            <input type="radio" name="payMethod" value={method} checked={payMethod === method} onChange={(e) => setPayMethod(e.target.value)} style={{ accentColor: 'var(--primary)', width: '1.25rem', height: '1.25rem' }} />
            {method === 'Credit Card' ? <CreditCard /> : <Banknote />}
            <span style={{ fontWeight: '500' }}>{method}</span>
          </label>
        ))}
      </div>

      <button onClick={handlePayment} className="button" style={{ width: '100%', padding: '1rem', fontSize: '1.125rem' }}>
        Confirm Payment
      </button>
    </div>
  );
};

export default Checkout;
