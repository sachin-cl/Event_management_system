import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { store } from '../store';

const SignUp = () => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = await store.register(formData);
    if (user) {
      await store.login(formData.email, formData.password);
      navigate('/');
    } else {
      setError('Email already exists');
    }
  };

  return (
    <div className="card" style={{ maxWidth: '400px', margin: '4rem auto', padding: '2rem' }}>
      <h2 className="page-title text-center">Create an Account</h2>
      {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="label">Name</label>
          <input className="input" type="text" name="name" value={formData.name} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="label">Email</label>
          <input className="input" type="email" name="email" value={formData.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="label">Phone</label>
          <input className="input" type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="label">Password</label>
          <input className="input" type="password" name="password" value={formData.password} onChange={handleChange} required />
        </div>
        <button type="submit" className="button" style={{ width: '100%', marginTop: '1rem' }}>Sign Up</button>
      </form>
      <div style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '500' }}>Log in</Link>
      </div>
    </div>
  );
};

export default SignUp;
