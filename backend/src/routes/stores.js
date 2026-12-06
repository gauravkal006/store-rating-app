const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware');

const router = express.Router();
router.use(authenticate, authorize('USER'));

router.get('/', async (req, res) => {
  const { name = '', address = '', sortBy = 'name', order = 'ASC' } = req.query;
  const cols = { name: 's.name', address: 's.address', overallRating: 'overallRating' };
  const col = cols[sortBy] || 's.name';
  const dir = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  try {
    const [rows] = await db.query(
      `SELECT s.id, s.name, s.address,
              COALESCE(ROUND(AVG(all_r.rating), 2), 0) AS overallRating,
              MAX(my_r.rating) AS userRating
       FROM stores s
       LEFT JOIN ratings all_r ON s.id = all_r.storeId
       LEFT JOIN ratings my_r ON s.id = my_r.storeId AND my_r.userId = ?
       WHERE s.name LIKE ? AND s.address LIKE ?
       GROUP BY s.id ORDER BY ${col} ${dir}`,
      [req.user.id, `%${name}%`, `%${address}%`]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load stores' });
  }
});

router.put('/:id/rating', async (req, res) => {
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });
  }
  try {
    await db.query(
      `INSERT INTO ratings (userId, storeId, rating) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating)`,
      [req.user.id, req.params.id, rating]
    );
    res.json({ message: 'Rating saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to save rating' });
  }
});

module.exports = router;