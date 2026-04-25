import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { store } from '../store';
import { Users, Music, Calendar as CalendarIcon, Ticket as TicketIcon, DollarSign } from 'lucide-react';

const AdminSidebar = () => {
  const location = useLocation();
  const links = [
    { path: '/admin', label: 'Dashboard', icon: <CalendarIcon size={18} /> },
    { path: '/admin/artists', label: 'Artists', icon: <Music size={18} /> },
    { path: '/admin/concerts', label: 'Concerts', icon: <CalendarIcon size={18} /> },
    { path: '/admin/tickets', label: 'Tickets', icon: <TicketIcon size={18} /> },
    { path: '/admin/payments', label: 'Payments', icon: <DollarSign size={18} /> },
  ];

  return (
    <div style={{ width: '250px', borderRight: '1px solid var(--border-color)', padding: '2rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', minHeight: 'calc(100vh - 73px)', backgroundColor: 'white' }}>
      <h3 style={{ padding: '0 1rem', marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Menu</h3>
      {links.map(l => {
        const isActive = location.pathname === l.path || (l.path !== '/admin' && location.pathname.startsWith(l.path));
        return (
          <Link key={l.path} to={l.path} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '0.5rem', color: isActive ? 'var(--primary)' : 'var(--text-main)', backgroundColor: isActive ? '#eff6ff' : 'transparent', fontWeight: isActive ? '600' : '500' }}>
            {l.icon} {l.label}
          </Link>
        );
      })}
    </div>
  );
};

const ArtistsManager = () => {
  const [artists, setArtists] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ artist_name: '', genre: '', contact_email: '' });

  useEffect(() => { store.getArtists().then(setArtists); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await store.addArtist(formData);
    store.getArtists().then(setArtists);
    setShowForm(false);
    setFormData({ artist_name: '', genre: '', contact_email: '' });
  };

  return (
    <div>
      <div className="flex justify-between align-center mb-4">
        <h2 className="page-title" style={{ marginBottom: 0 }}>Artists</h2>
        <button className="button" onClick={() => setShowForm(!showForm)}>Add Artist</button>
      </div>

      {showForm && (
        <form className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }} onSubmit={handleSubmit}>
          <div className="grid grid-cols-3">
            <div className="form-group"><label className="label">Name</label><input className="input" required value={formData.artist_name} onChange={e => setFormData({...formData, artist_name: e.target.value})} /></div>
            <div className="form-group"><label className="label">Genre</label><input className="input" required value={formData.genre} onChange={e => setFormData({...formData, genre: e.target.value})} /></div>
            <div className="form-group"><label className="label">Email</label><input className="input" type="email" required value={formData.contact_email} onChange={e => setFormData({...formData, contact_email: e.target.value})} /></div>
          </div>
          <button type="submit" className="button mt-4">Save Artist</button>
        </form>
      )}

      <div className="table-wrapper">
        <table className="table">
          <thead><tr><th>Name</th><th>Genre</th><th>Contact Email</th></tr></thead>
          <tbody>
            {artists.map(a => <tr key={a.id}><td>{a.artist_name}</td><td>{a.genre}</td><td>{a.contact_email}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ConcertsManager = () => {
  const [concerts, setConcerts] = useState([]);
  const [artists, setArtists] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ event_name: '', date: '', time: '', location: '', artist_id: '', vip: '', general: '', student: '', image_url: '', total_tickets: 100 });

  useEffect(() => {
    store.getConcerts().then(setConcerts);
    store.getArtists().then(setArtists);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const concertData = {
        event_name: formData.event_name, 
        date: formData.date, 
        time: formData.time, 
        location: formData.location, 
        artist_id: formData.artist_id || null, // Convert empty string to null
        prices: { 
          VIP: Number(formData.vip), 
          General: Number(formData.general), 
          Student: Number(formData.student) 
        },
        image_url: formData.image_url,
        total_tickets: Number(formData.total_tickets)
      };

      if (editingId) {
        await store.updateConcert(editingId, concertData);
        console.log('Concert updated successfully');
      } else {
        await store.addConcert(concertData);
        console.log('Concert added successfully');
      }
      
      const updatedConcerts = await store.getConcerts();
      setConcerts(updatedConcerts);
      setShowForm(false);
      setEditingId(null);
      setFormData({ event_name: '', date: '', time: '', location: '', artist_id: '', vip: '', general: '', student: '', image_url: '', total_tickets: 100 });
    } catch (error) {
      console.error('Failed to save concert:', error);
      alert(`Failed to save concert: ${error.message}`);
    }
  };

  const handleEdit = (concert) => {
    // Ensure date is in YYYY-MM-DD format for input[type="date"]
    let formattedDate = '';
    if (concert.date) {
      const dateStr = String(concert.date);
      formattedDate = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    }

    setFormData({
      event_name: concert.event_name || '',
      date: formattedDate,
      time: concert.time || '',
      location: concert.location || '',
      artist_id: concert.artist_id || '',
      vip: concert.prices?.VIP || 0,
      general: concert.prices?.General || 0,
      student: concert.prices?.Student || 0,
      image_url: concert.image_url || '',
      total_tickets: concert.total_tickets || 100
    });
    setEditingId(concert.id);
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex justify-between align-center mb-4">
        <h2 className="page-title" style={{ marginBottom: 0 }}>Concerts</h2>
        <button className="button" onClick={() => {
          setShowForm(!showForm);
          if (showForm) {
            setEditingId(null);
            setFormData({ event_name: '', date: '', time: '', location: '', artist_id: '', vip: '', general: '', student: '', image_url: '', total_tickets: 100 });
          }
        }}>{showForm ? 'Cancel' : 'Add Concert'}</button>
      </div>

      {showForm && (
        <form className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }} onSubmit={handleSubmit}>
          <div className="grid grid-cols-2">
            <div className="form-group"><label className="label">Event Name</label><input className="input" required value={formData.event_name} onChange={e => setFormData({...formData, event_name: e.target.value})} /></div>
            <div className="form-group"><label className="label">Artist</label>
              <select className="select" required value={formData.artist_id} onChange={e => setFormData({...formData, artist_id: e.target.value})}>
                <option value="">Select Artist</option>
                {artists.map(a => <option key={a.id} value={a.id}>{a.artist_name}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="label">Date</label><input className="input" type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} /></div>
            <div className="form-group"><label className="label">Time</label><input className="input" type="time" required value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} /></div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}><label className="label">Location</label><input className="input" required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} /></div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}><label className="label">Image URL</label><input className="input" placeholder="https://images.unsplash.com/..." value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} /></div>
            <div className="form-group"><label className="label">Total Tickets</label><input className="input" type="number" required value={formData.total_tickets} onChange={e => setFormData({...formData, total_tickets: e.target.value})} /></div>
            <div className="form-group"><label className="label">VIP Price ($)</label><input className="input" type="number" required value={formData.vip} onChange={e => setFormData({...formData, vip: e.target.value})} /></div>
            <div className="form-group"><label className="label">General Price ($)</label><input className="input" type="number" required value={formData.general} onChange={e => setFormData({...formData, general: e.target.value})} /></div>
            <div className="form-group"><label className="label">Student Price ($)</label><input className="input" type="number" required value={formData.student} onChange={e => setFormData({...formData, student: e.target.value})} /></div>
          </div>
          <button type="submit" className="button mt-4">{editingId ? 'Update Concert' : 'Save Concert'}</button>
        </form>
      )}

      <div className="table-wrapper">
        <table className="table">
          <thead><tr><th>Image</th><th>Event</th><th>Artist</th><th>Date/Time</th><th>Tickets Left</th><th>Location</th><th>Actions</th></tr></thead>
          <tbody>
            {concerts.map(c => (
              <tr key={c.id}>
                <td>
                  {c.image_url ? (
                    <img src={c.image_url} alt="" style={{ width: '50px', height: '35px', objectFit: 'cover', borderRadius: '4px' }} />
                  ) : (
                    <div style={{ width: '50px', height: '35px', backgroundColor: '#e2e8f0', borderRadius: '4px' }}></div>
                  )}
                </td>
                <td>{c.event_name}</td>
                <td>{c.artist?.artist_name}</td>
                <td>{String(c.date).split('T')[0]} {c.time}</td>
                <td>
                  <span style={{ fontWeight: '600', color: c.tickets_left <= 10 ? 'var(--danger)' : 'inherit' }}>
                    {c.tickets_left} / {c.total_tickets}
                  </span>
                </td>
                <td>{c.location}</td>
                <td>
                  <button className="button outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }} onClick={() => handleEdit(c)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const TicketsManager = () => {
  const [tickets, setTickets] = useState([]);
  useEffect(() => { store.getTickets().then(setTickets); }, []);
  return (
    <div>
      <h2 className="page-title">All Tickets</h2>
      <div className="table-wrapper">
        <table className="table">
          <thead><tr><th>ID</th><th>User</th><th>Concert</th><th>Type</th><th>Price</th><th>Status</th></tr></thead>
          <tbody>
            {tickets.map(t => <tr key={t.id}><td>{t.id}</td><td>{t.user?.name}</td><td>{t.concert?.event_name}</td><td>{t.ticket_type}</td><td>${t.price}</td><td><span className={`badge ${t.status.toLowerCase()}`}>{t.status}</span></td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const PaymentsManager = () => {
  const [payments, setPayments] = useState([]);
  useEffect(() => { store.getPayments().then(setPayments); }, []);
  return (
    <div>
      <h2 className="page-title">Payments</h2>
      <div className="table-wrapper">
        <table className="table">
          <thead><tr><th>ID</th><th>Ticket ID</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {payments.map(p => <tr key={p.id}><td>{p.id}</td><td>{p.ticket_id}</td><td>${p.amount}</td><td>{p.pay_method}</td><td><span className={`badge ${p.payment_status.toLowerCase()}`}>{p.payment_status}</span></td><td>{new Date(p.payment_date).toLocaleString()}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const DashboardHome = () => {
  const [stats, setStats] = useState({ concerts: 0, artists: 0, tickets: 0, revenue: 0 });
  useEffect(() => {
    Promise.all([store.getConcerts(), store.getArtists(), store.getTickets(), store.getPayments()])
      .then(([concerts, artists, tickets, payments]) => {
        setStats({
          concerts: concerts.length,
          artists: artists.length,
          tickets: tickets.filter(t => t.status === 'Confirmed').length,
          revenue: payments.reduce((acc, p) => acc + Number(p.amount), 0)
        });
      });
  }, []);
  return (
    <div>
      <h2 className="page-title">Dashboard Overview</h2>
      <div className="grid grid-cols-4">
        <div className="card" style={{ padding: '1.5rem' }}><h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Concerts</h3><p style={{ fontSize: '2rem', fontWeight: '700' }}>{stats.concerts}</p></div>
        <div className="card" style={{ padding: '1.5rem' }}><h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Artists</h3><p style={{ fontSize: '2rem', fontWeight: '700' }}>{stats.artists}</p></div>
        <div className="card" style={{ padding: '1.5rem' }}><h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Tickets Sold</h3><p style={{ fontSize: '2rem', fontWeight: '700' }}>{stats.tickets}</p></div>
        <div className="card" style={{ padding: '1.5rem' }}><h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Revenue</h3><p style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--success)' }}>${stats.revenue}</p></div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  return (
    <div style={{ display: 'flex', margin: '-2rem' }}>
      <AdminSidebar />
      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', backgroundColor: '#f1f5f9' }}>
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/artists" element={<ArtistsManager />} />
          <Route path="/concerts" element={<ConcertsManager />} />
          <Route path="/tickets" element={<TicketsManager />} />
          <Route path="/payments" element={<PaymentsManager />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;
