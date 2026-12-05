import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState([]);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    try {
      await api.post('/auth/signup', form);
      alert('Account created! Please log in.');
      navigate('/login');
    } catch (err) {
      const m = err.response?.data?.message;
      setErrors(Array.isArray(m) ? m : [m || 'Signup failed']);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '40px auto' }}>
      <h2>Sign Up (Normal User)</h2>
      {errors.map((e, i) => <p key={i} style={{ color: 'red' }}>{e}</p>)}
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10 }}>
        <input placeholder="Name (20-60 chars)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <textarea placeholder="Address (max 400 chars)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
        <input type="password" placeholder="Password (8-16, 1 Upper, 1 Special)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button type="submit">Register</button>
      </form>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </div>
  );
}