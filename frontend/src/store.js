const API_URL = 'http://localhost:5000/api';

export const store = {
  // Auth
  async login(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) return null;
    const user = await res.json();
    localStorage.setItem('cp_current_user', JSON.stringify(user));
    return user;
  },
  
  logout() {
    localStorage.removeItem('cp_current_user');
  },
  
  getCurrentUser() {
    try {
      const u = localStorage.getItem('cp_current_user');
      if (!u || u === 'undefined') return null;
      return JSON.parse(u);
    } catch (e) {
      console.error('Error parsing user from localStorage:', e);
      localStorage.removeItem('cp_current_user');
      return null;
    }
  },
  
  async register(user) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    if (!res.ok) return null;
    const newUser = await res.json();
    return newUser;
  },

  // Artists
  async getArtists() { 
    const res = await fetch(`${API_URL}/artists`);
    return res.json();
  },
  
  async addArtist(artist) {
    const res = await fetch(`${API_URL}/artists`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(artist)
    });
    return res.json();
  },

  // Concerts
  async getConcerts() { 
    const res = await fetch(`${API_URL}/concerts`);
    return res.json();
  },
  
  async getConcert(id) {
    const res = await fetch(`${API_URL}/concerts`);
    const concerts = await res.json();
    return concerts.find(c => c.id.toString() === id.toString()) || null;
  },
  
  async addConcert(concert) {
    const res = await fetch(`${API_URL}/concerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(concert)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to add concert');
    return data;
  },
  
  async updateConcert(id, concert) {
    const res = await fetch(`${API_URL}/concerts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(concert)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update concert');
    return data;
  },

  // Tickets
  async bookTicket(event_id, user_id, ticket_type, price) {
    const res = await fetch(`${API_URL}/tickets/book`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_id, user_id, ticket_type, price })
    });
    return res.json();
  },
  
  async getUserTickets(user_id) {
    const res = await fetch(`${API_URL}/tickets/user/${user_id}`);
    return res.json();
  },
  
  async getTickets() {
    const res = await fetch(`${API_URL}/tickets`);
    return res.json();
  },

  // Payments
  async makePayment(ticket_id, amount, pay_method) {
    const res = await fetch(`${API_URL}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticket_id, amount, pay_method })
    });
    return res.json();
  },
  
  async getPayments() {
    const res = await fetch(`${API_URL}/payments`);
    return res.json();
  }
};
