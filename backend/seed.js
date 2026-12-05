const bcrypt = require('bcryptjs');
const db = require('./src/db');

async function seed() {
  try {
    const hashedPass = await bcrypt.hash('Admin@123', 10);

    await db.query(
      `INSERT IGNORE INTO users (name, email, address, password, role)
       VALUES ('Rohan Deshmukh Administrator', 'admin@test.com', 'Plot 12, Shivaji Nagar, Pune', ?, 'ADMIN')`,
      [hashedPass]
    );

    await db.query(
      `INSERT IGNORE INTO users (name, email, address, password, role)
       VALUES ('Amit Kulkarni Store Owner', 'owner@test.com', 'Shop 4, FC Road, Pune', ?, 'STORE_OWNER')`,
      [hashedPass]
    );

    const [owners] = await db.query(`SELECT id FROM users WHERE email = 'owner@test.com'`);
    const ownerId = owners[0].id;

    await db.query(
      `INSERT IGNORE INTO stores (name, email, address, ownerId)
       VALUES ('Kulkarni Electronics and Mobiles', 'kulkarni.store@test.com', 'Shop 4, FC Road, Pune', ?)`,
      [ownerId]
    );

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();