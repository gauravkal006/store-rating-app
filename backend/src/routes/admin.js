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

if (role) {
  sql += ' AND role = ?';
  params.push(role);
}