const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/donors/register
router.post('/register', async (req, res) => {
  try {
    const {
      fullName,
      age,
      phone,
      email,
      bloodGroup,
      lastDonationDate,
      isAvailable,
      country,
      state,
      district,
      city,
      password,
    } = req.body || {};

    if (!fullName || !phone || !bloodGroup || !password) {
      return res.status(400).json({
        message: 'Full name, phone, blood group, and password are required',
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const [result] = await db.execute(
      `INSERT INTO donors (
        full_name, age, phone, email, blood_group, last_donation_date,
        is_available, country, state, district, city, password_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(fullName).trim(),
        Number(age) || 18,
        String(phone).trim(),
        email && String(email).trim() ? String(email).trim() : null,
        String(bloodGroup).trim(),
        lastDonationDate && String(lastDonationDate).trim()
          ? String(lastDonationDate).trim()
          : null,
        isAvailable !== undefined ? Boolean(isAvailable) : true,
        country ? String(country).trim() : '',
        state ? String(state).trim() : '',
        district ? String(district).trim() : '',
        city ? String(city).trim() : '',
        passwordHash,
      ],
    );

    res.status(201).json({
      id: result.insertId,
      message: 'Donor registered successfully',
    });
  } catch (err) {
    console.error('Donor register error:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Phone or email already in use' });
    }
    res
      .status(500)
      .json({ message: 'Registration failed', error: err.message });
  }
});

// POST /api/donors/login (Supports Email or Phone Number)
router.post('/login', async (req, res) => {
  try {
    const { phone, email, password } = req.body || {};
    const loginValue = String(phone || email || '').trim();

    if (!loginValue || !password) {
      return res
        .status(400)
        .json({ message: 'Email or phone number and password are required' });
    }

    const [rows] = await db.execute(
      'SELECT * FROM donors WHERE phone = ? OR email = ?',
      [loginValue, loginValue],
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const donor = rows[0];
    const valid = await bcrypt.compare(String(password), donor.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: donor.id, role: 'donor' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
    );

    res.json({
      token,
      donor: {
        id: donor.id,
        fullName: donor.full_name,
        phone: donor.phone,
        email: donor.email,
        bloodGroup: donor.blood_group,
        age: donor.age,
        country: donor.country,
        state: donor.state,
        district: donor.district,
        city: donor.city,
        lastDonationDate: donor.last_donation_date,
        isAvailable: Boolean(donor.is_available),
      },
    });
  } catch (err) {
    console.error('Donor login error:', err);
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

// GET /api/donors/me (Fetch logged-in donor's profile)
router.get('/me', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT id, full_name AS fullName, phone, email, blood_group AS bloodGroup,
              age, country, state, district, city,
              DATE_FORMAT(last_donation_date, '%Y-%m-%d') AS lastDonationDate,
              is_available AS isAvailable
       FROM donors WHERE id = ?`,
      [req.user.id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    const donor = rows[0];
    res.json({ ...donor, isAvailable: Boolean(donor.isAvailable) });
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Failed to load profile', error: err.message });
  }
});

// PUT /api/donors/me (Update logged-in donor's profile)
router.put('/me', verifyToken, async (req, res) => {
  try {
    const {
      fullName,
      phone,
      email,
      bloodGroup,
      age,
      country,
      state,
      district,
      city,
      lastDonationDate,
      isAvailable,
    } = req.body || {};

    if (!fullName || !phone || !bloodGroup) {
      return res.status(400).json({
        message: 'Full name, phone, and blood group are required',
      });
    }

    await db.execute(
      `UPDATE donors
       SET full_name = ?, phone = ?, email = ?, blood_group = ?, age = ?,
           country = ?, state = ?, district = ?, city = ?,
           last_donation_date = ?, is_available = ?
       WHERE id = ?`,
      [
        String(fullName).trim(),
        String(phone).trim(),
        email && String(email).trim() ? String(email).trim() : null,
        String(bloodGroup).trim(),
        Number(age) || 18,
        country ? String(country).trim() : '',
        state ? String(state).trim() : '',
        district ? String(district).trim() : '',
        city ? String(city).trim() : '',
        lastDonationDate || null,
        Boolean(isAvailable),
        req.user.id,
      ],
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Phone or email already in use' });
    }
    res
      .status(500)
      .json({ message: 'Failed to update profile', error: err.message });
  }
});

// GET /api/donors?bloodGroup=O+&country=India&state=&district=&city=&lastDonation=6plus&availability=available
router.get('/', async (req, res) => {
  try {
    const {
      bloodGroup,
      country,
      state,
      district,
      city,
      lastDonation,
      availability,
    } = req.query;

    const conditions = [];
    const params = [];

    if (bloodGroup) {
      conditions.push('blood_group = ?');
      params.push(bloodGroup);
    }
    if (country && country !== 'All Countries') {
      conditions.push('country = ?');
      params.push(country);
    }
    if (state && state !== 'All States') {
      conditions.push('state = ?');
      params.push(state);
    }
    if (district && district !== 'All Districts') {
      conditions.push('district = ?');
      params.push(district);
    }
    if (city && city !== 'All Cities') {
      conditions.push('city = ?');
      params.push(city);
    }
    if (availability === 'Available') {
      conditions.push('is_available = TRUE');
    } else if (availability === 'Unavailable') {
      conditions.push('is_available = FALSE');
    }
    if (lastDonation === '6+ months (Eligible)') {
      conditions.push(
        '(last_donation_date IS NULL OR last_donation_date <= DATE_SUB(CURDATE(), INTERVAL 6 MONTH))',
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await db.execute(
      `SELECT id, full_name AS name, blood_group AS bloodGroup, phone, email,
              country, state, district, city, age,
              DATE_FORMAT(last_donation_date, '%e %M %Y') AS lastDonationDate,
              is_available AS available
       FROM donors ${whereClause}
       ORDER BY created_at DESC`,
      params,
    );

    res.json(rows.map(r => ({ ...r, available: Boolean(r.available) })));
  } catch (err) {
    res
      .status(500)
      .json({ message: 'Failed to fetch donors', error: err.message });
  }
});

module.exports = router;