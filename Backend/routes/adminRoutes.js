const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/admin/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, phone, password } = req.body || {};

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: 'Username and password are required' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const [result] = await db.execute(
      'INSERT INTO admins (username, email, phone, password_hash) VALUES (?, ?, ?, ?)',
      [
        String(username).trim(),
        email && String(email).trim() ? String(email).trim() : null,
        phone && String(phone).trim() ? String(phone).trim() : null,
        passwordHash,
      ],
    );

    res.status(201).json({ id: result.insertId, message: 'Admin created' });
  } catch (err) {
    console.error('Admin register error:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Admin already exists' });
    }
    res.status(500).json({
      message: err.sqlMessage || err.message || 'Admin registration failed',
    });
  }
});

// POST /api/admin/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: 'Username and password are required' });
    }

    const loginValue = String(username).trim();
    const [rows] = await db.execute(
      'SELECT * FROM admins WHERE username = ? OR email = ?',
      [loginValue, loginValue],
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const admin = rows[0];
    const valid = await bcrypt.compare(String(password), admin.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' },
    );

    res.json({ token, admin: { id: admin.id, username: admin.username } });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({
      message: err.sqlMessage || err.message || 'Admin login failed',
    });
  }
});

// GET /api/admin/stats (Overview Tab)
router.get('/stats', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [[summary]] = await db.execute(`
      SELECT
        COUNT(*) AS totalDonors,
        SUM(CASE WHEN is_available = TRUE THEN 1 ELSE 0 END) AS availableDonors,
        SUM(CASE WHEN is_available = FALSE THEN 1 ELSE 0 END) AS unavailableDonors,
        COUNT(DISTINCT country) AS totalCountries
      FROM donors
    `);

    const [byBloodGroup] = await db.execute(`
      SELECT blood_group AS \`group\`, COUNT(*) AS count
      FROM donors
      GROUP BY blood_group
    `);

    const [byCountry] = await db.execute(`
      SELECT country AS name, COUNT(*) AS count
      FROM donors
      GROUP BY country
      ORDER BY count DESC
    `);

    res.json({ summary, byBloodGroup, byCountry });
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Failed to load stats', error: err.message });
  }
});

// PATCH /api/admin/donors/:id/status (Toggle Available/Unavailable)
router.patch(
  '/donors/:id/status',
  verifyToken,
  requireAdmin,
  async (req, res) => {
    try {
      const { available } = req.body;
      await db.execute('UPDATE donors SET is_available = ? WHERE id = ?', [
        Boolean(available),
        req.params.id,
      ]);
      res.json({ message: 'Status updated' });
    } catch (err) {
      res.status(500).json({ message: 'Update failed', error: err.message });
    }
  },
);

// PUT /api/admin/donors/:id (Edit Donor)
router.put('/donors/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const {
      fullName,
      phone,
      email,
      bloodGroup,
      age,
      city,
      district,
      state,
      country,
    } = req.body || {};

    await db.execute(
      `UPDATE donors
       SET full_name = ?, phone = ?, email = ?, blood_group = ?, age = ?,
           city = ?, district = ?, state = ?, country = ?
       WHERE id = ?`,
      [
        fullName || '',
        phone || '',
        email || null,
        bloodGroup || '',
        Number(age) || 18,
        city || '',
        district || '',
        state || '',
        country || '',
        req.params.id,
      ],
    );
    res.json({ message: 'Donor updated' });
  } catch (err) {
    res.status(500).json({ message: 'Edit failed', error: err.message });
  }
});

// DELETE /api/admin/donors/:id (Delete Donor)
router.delete('/donors/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    await db.execute('DELETE FROM donors WHERE id = ?', [req.params.id]);
    res.json({ message: 'Donor deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed', error: err.message });
  }
});

module.exports = router;