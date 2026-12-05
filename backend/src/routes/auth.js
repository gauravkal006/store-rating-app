const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticate, validate, signupSchema, passwordUpdateSchema } = require('../middleware');

const router = express.Router();

router.post('/signup', validate(signupSchema), async (req, res) => {
  const { name, email, address, password } = req.body;
  const [exists] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (exists.length) return res.status(400).json({ message: 'Email already registered' });

  const hash = await bcrypt.hash(password, 10);
  await db.query(
    'INSERT INTO users (name, email, address, password, role) VALUES (?, ?, ?, ?, ?)',
    [name, email, address, hash, 'USER']
  );
  res.status(201).json({ message: 'User registered successfully' });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ access_token: token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

router.patch('/password', authenticate, validate(passwordUpdateSchema), async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
  if (!rows.length || !(await bcrypt.compare(currentPassword, rows[0].password))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  const hash = await bcrypt.hash(newPassword, 10);
  await db.query('UPDATE users SET password = ? WHERE id = ?', [hash, req.user.id]);
  res.json({ message: 'Password updated successfully' });
});

module.exports = router;