const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware');

const router = express.Router();
router.use(authenticate, authorize('STORE_OWNER'));

router.get('/dashboard', async (req, res) => {
  const { sortBy = 'name', order = 'ASC' } = req.query;
  const cols = { name: 'u.name', email: 'u.email', rating: 'r.rating' };
  const col = cols[sortBy] || 'u.name';
  const dir = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  const [storeRows] = await db.query(
    `SELECT s.name AS storeName, COALESCE(ROUND(AVG(r.rating), 2), 0) AS averageRating
     FROM stores s LEFT JOIN ratings r ON s.id = r.storeId
     WHERE s.ownerId = ? GROUP BY s.id`,
    [req.user.id]
  );

  const [raters] = await db.query(
    `SELECT u.id, u.name, u.email, r.rating, r.updatedAt
     FROM ratings r
     JOIN stores s ON r.storeId = s.id
     JOIN users u ON r.userId = u.id
     WHERE s.ownerId = ? ORDER BY ${col} ${dir}`,
    [req.user.id]
  );

  res.json({
    storeName: storeRows[0]?.storeName || 'No store assigned',
    averageRating: Number(storeRows[0]?.averageRating || 0),
    raters,
  });
});

module.exports = router;