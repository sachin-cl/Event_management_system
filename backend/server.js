const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// --- AUTH ROUTES ---
app.post('/api/auth/register', async (req, res) => {
  const { name, email, phone, password } = req.body;
  try {
    const [existing] = await db.query('SELECT id FROM Users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ error: 'Email already exists' });
    
    const [result] = await db.query(
      'INSERT INTO Users (name, email, phone, password, role) VALUES (?, ?, ?, ?, "user")',
      [name, email, phone, password]
    );
    res.json({ id: result.insertId, name, email, role: 'user' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [users] = await db.query('SELECT id, name, email, role, password FROM Users WHERE email = ?', [email]);
    if (users.length === 0 || users[0].password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const { password: _, ...userWithoutPwd } = users[0];
    res.json(userWithoutPwd);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ARTISTS ROUTES ---
app.get('/api/artists', async (req, res) => {
  try {
    const [artists] = await db.query('SELECT * FROM Artists');
    res.json(artists);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/artists', async (req, res) => {
  const { artist_name, genre, contact_email } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO Artists (artist_name, genre, contact_email) VALUES (?, ?, ?)',
      [artist_name, genre, contact_email]
    );
    res.json({ id: result.insertId, artist_name, genre, contact_email });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- CONCERTS ROUTES ---
app.get('/api/concerts', async (req, res) => {
  try {
    const query = `
      SELECT c.*, a.artist_name, a.genre 
      FROM Concerts c 
      LEFT JOIN Artists a ON c.artist_id = a.id
    `;
    const [concerts] = await db.query(query);
    // Format output
    const formatted = concerts.map(c => ({
      ...c,
      artist: { id: c.artist_id, artist_name: c.artist_name, genre: c.genre },
      prices: { VIP: c.vip_price, General: c.general_price, Student: c.student_price },
      image_url: c.image_url
    }));
    res.json(formatted);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/concerts', async (req, res) => {
  const { event_name, date, time, location, artist_id, prices, image_url, total_tickets } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO Concerts (event_name, date, time, location, image_url, total_tickets, tickets_left, artist_id, vip_price, general_price, student_price) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [event_name, date, time, location, image_url, total_tickets || 100, total_tickets || 100, artist_id, prices.VIP, prices.General, prices.Student]
    );
    res.json({ id: result.insertId, message: 'Concert created' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/concerts/:id', async (req, res) => {
  const { event_name, date, time, location, artist_id, prices, image_url, total_tickets } = req.body;
  console.log('Updating concert:', req.params.id, req.body);
  try {
    const [result] = await db.query(
      'UPDATE Concerts SET event_name=?, date=?, time=?, location=?, image_url=?, total_tickets=?, artist_id=?, vip_price=?, general_price=?, student_price=? WHERE id=?',
      [event_name, date, time, location, image_url, total_tickets, artist_id, prices.VIP, prices.General, prices.Student, req.params.id]
    );
    console.log('Update result:', result);
    res.json({ message: 'Concert updated' });
  } catch (err) { 
    console.error('Update error:', err.message);
    res.status(500).json({ error: err.message }); 
  }
});

// --- TICKETS ROUTES ---
app.post('/api/tickets/book', async (req, res) => {
  const { event_id, user_id, ticket_type, price } = req.body;
  try {
    // Check if tickets are available
    const [concerts] = await db.query('SELECT tickets_left FROM Concerts WHERE id = ?', [event_id]);
    if (concerts.length === 0) return res.status(404).json({ error: 'Concert not found' });
    if (concerts[0].tickets_left <= 0) return res.status(400).json({ error: 'SOLD OUT' });

    const [result] = await db.query(
      'INSERT INTO Tickets (event_id, user_id, ticket_type, price, status) VALUES (?, ?, ?, ?, "Pending")',
      [event_id, user_id, ticket_type, price]
    );

    // Decrement tickets_left
    await db.query('UPDATE Concerts SET tickets_left = tickets_left - 1 WHERE id = ?', [event_id]);

    res.json({ id: result.insertId, event_id, user_id, ticket_type, price, status: 'Pending' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/tickets/user/:userId', async (req, res) => {
  try {
    const query = `
      SELECT t.*, c.event_name, c.date, c.time, c.location
      FROM Tickets t
      JOIN Concerts c ON t.event_id = c.id
      WHERE t.user_id = ?
    `;
    const [tickets] = await db.query(query, [req.params.userId]);
    const formatted = tickets.map(t => ({
      ...t,
      concert: { id: t.event_id, event_name: t.event_name, date: t.date, time: t.time, location: t.location }
    }));
    res.json(formatted);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/tickets', async (req, res) => {
  try {
    const query = `
      SELECT t.*, c.event_name, u.name as user_name
      FROM Tickets t
      JOIN Concerts c ON t.event_id = c.id
      JOIN Users u ON t.user_id = u.id
    `;
    const [tickets] = await db.query(query);
    const formatted = tickets.map(t => ({
      ...t,
      concert: { id: t.event_id, event_name: t.event_name },
      user: { id: t.user_id, name: t.user_name }
    }));
    res.json(formatted);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- PAYMENTS ROUTES ---
app.post('/api/payments', async (req, res) => {
  const { ticket_id, amount, pay_method } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO Payments (ticket_id, amount, pay_method, payment_status) VALUES (?, ?, ?, "Completed")',
      [ticket_id, amount, pay_method]
    );
    await db.query('UPDATE Tickets SET status = "Confirmed" WHERE id = ?', [ticket_id]);
    res.json({ id: result.insertId, message: 'Payment successful' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/payments', async (req, res) => {
  try {
    const [payments] = await db.query('SELECT * FROM Payments');
    res.json(payments);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
