const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { authenticate, authorize, validate, adminUserSchema, storeSchema } = require('../middleware');

const router = express.Router();
router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', async (req, res) => {
  try {
    const [userCount] = await db.query('SELECT COUNT(*) AS count FROM users');
    const [storeCount] = await db.query('SELECT COUNT(*) AS count FROM stores');
    const [ratingCount] = await db.query('SELECT COUNT(*) AS count FROM ratings');

    res.json({
      totalUsers: userCount[0].count,
      totalStores: storeCount[0].count,
      totalRatings: ratingCount[0].count,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load dashboard stats' });
  }
});

router.post('/users', validate(adminUserSchema), async (req, res) => {
  const { name, email, address, password, role } = req.body;
  try {
    const [exists] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length > 0) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (name, email, address, password, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, address, hash, role]
    );
    res.status(201).json({ id: result.insertId, name, email, address, role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create user' });
  }
});

router.get('/users', async (req, res) => {
  const { name = '', email = '', address = '', role = '', sortBy = 'name', order = 'ASC' } = req.query;
  const cols = { name: 'name', email: 'email', address: 'address', role: 'role' };
  const col = cols[sortBy] || 'name';
  const dir = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  try {
    let sql = 'SELECT id, name, email, address, role FROM users WHERE name LIKE ? AND email LIKE ? AND address LIKE ?';
    const params = [`%${name}%`, `%${email}%`, `%${address}%`];

    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }

    sql += ` ORDER BY ${col} ${dir}`;

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, email, address, role FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = rows[0];
    if (user.role === 'STORE_OWNER') {
      const [avgRows] = await db.query(
        `SELECT COALESCE(ROUND(AVG(r.rating), 2), 0) AS rating
         FROM stores s LEFT JOIN ratings r ON s.id = r.storeId WHERE s.ownerId = ?`,
        [user.id]
      );
      user.rating = Number(avgRows[0].rating);
    }

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch user details' });
  }
});

router.post('/stores', validate(storeSchema), async (req, res) => {
  const { name, email, address, ownerId = null } = req.body;
  try {
    const [exists] = await db.query('SELECT id FROM stores WHERE email = ?', [email]);
    if (exists.length > 0) {
      return res.status(400).json({ message: 'Store email already exists' });
    }

    const [result] = await db.query(
      'INSERT INTO stores (name, email, address, ownerId) VALUES (?, ?, ?, ?)',
      [name, email, address, ownerId]
    );
    res.status(201).json({ id: result.insertId, name, email, address, ownerId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create store' });
  }
});

router.get('/stores', async (req, res) => {
  const { name = '', email = '', address = '', sortBy = 'name', order = 'ASC' } = req.query;
  const cols = { name: 's.name', email: 's.email', address: 's.address', rating: 'rating' };
  const col = cols[sortBy] || 's.name';
  const dir = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  try {
    const [rows] = await db.query(
      `SELECT s.id, s.name, s.email, s.address, COALESCE(ROUND(AVG(r.rating), 2), 0) AS rating
       FROM stores s LEFT JOIN ratings r ON s.id = r.storeId
       WHERE s.name LIKE ? AND s.email LIKE ? AND s.address LIKE ?
       GROUP BY s.id ORDER BY ${col} ${dir}`,
      [`%${name}%`, `%${email}%`, `%${address}%`]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch stores' });
  }
});

module.exports = router;