const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = express.Router();

// Safely normalize date strings to MySQL YYYY-MM-DD (or null if empty/invalid)
function normalizeDate(value) {
  if (!value || typeof value !== 'string' || !value.trim()) {
    return null;
  }
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString().split('T')[0];
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const {
      fullName,
      phone,
      email,
      password,
      bloodGroup,
      age,
      country,
      state,
      district,
      city,
      lastDonationDate,
      isAvailable,
    } = req.body || {};

    if (!fullName || !phone || !password || !bloodGroup) {
      return res.status(400).json({
        message: 'Full name, phone, password, and blood group are required',
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const formattedDate = normalizeDate(lastDonationDate);

    const [result] = await db.execute(
      `INSERT INTO donors
       (full_name, phone, email, password_hash, blood_group, age, country, state, district, city, last_donation_date, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(fullName).trim(),
        String(phone).trim(),
        email && String(email).trim() ? String(email).trim() : null,
        passwordHash,
        String(bloodGroup).trim(),
        Number(age) || 18,
        country ? String(country).trim() : '',
        state ? String(state).trim() : '',
        district ? String(district).trim() : '',
        city ? String(city).trim() : '',
        formattedDate,
        isAvailable !== undefined ? Boolean(isAvailable) : true,
      ],
    );

    res.status(201).json({ id: result.insertId, message: 'Donor registered' });
  } catch (err) {
    console.error('Register error:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Phone or email already exists' });
    }
    res.status(500).json({
      message: err.sqlMessage || err.message || 'Registration failed',
    });
  }
});

// POST /api/auth/login (Supports Email or Phone Number)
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
      return res
        .status(401)
        .json({ message: 'Invalid email/phone or password' });
    }

    const donor = rows[0];
    const valid = await bcrypt.compare(String(password), donor.password_hash);
    if (!valid) {
      return res
        .status(401)
        .json({ message: 'Invalid email/phone or password' });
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
        available: Boolean(donor.is_available),
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({
      message: err.sqlMessage || err.message || 'Login failed',
    });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { userType, value } = req.body || {};

    if (
      !['donor', 'admin'].includes(userType) ||
      !value ||
      !String(value).trim()
    ) {
      return res.status(400).json({
        message: 'Valid role and registered contact details are required',
      });
    }

    const contactValue = String(value).trim();

    // Verify account exists in the respective table
    if (userType === 'donor') {
      const [donors] = await db.execute(
        'SELECT id FROM donors WHERE phone = ? OR email = ? LIMIT 1',
        [contactValue, contactValue],
      );
      if (donors.length === 0) {
        return res.status(404).json({
          message: 'No Blood Donor account found with this phone or email.',
        });
      }
    } else {
      const [admins] = await db.execute(
        'SELECT id FROM admins WHERE email = ? OR phone = ? OR username = ? LIMIT 1',
        [contactValue, contactValue, contactValue],
      );
      if (admins.length === 0) {
        return res.status(404).json({
          message: 'No Admin account found with these credentials.',
        });
      }
    }

    await db.execute(`
      CREATE TABLE IF NOT EXISTS password_resets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_type ENUM('donor', 'admin') NOT NULL,
        contact_value VARCHAR(255) NOT NULL,
        otp_code VARCHAR(10) NOT NULL,
        is_used BOOLEAN DEFAULT FALSE,
        expires_at DATETIME NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Expire any previous unused OTPs for this user
    await db.execute(
      'UPDATE password_resets SET is_used = TRUE WHERE user_type = ? AND contact_value = ? AND is_used = FALSE',
      [userType, contactValue],
    );

    const otp = String(Math.floor(100000 + Math.random() * 900000));

    await db.execute(
      `INSERT INTO password_resets (user_type, contact_value, otp_code, expires_at)
       VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
      [userType, contactValue, otp],
    );

    // TODO: Integrate SMS/Email provider (e.g., Twilio / Nodemailer)
    res.json({ message: 'OTP sent', devOtp: otp });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({
      message: err.sqlMessage || err.message || 'Failed to send OTP',
    });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { userType, value, otp, newPassword } = req.body || {};

    if (
      !['donor', 'admin'].includes(userType) ||
      !value ||
      !otp ||
      !newPassword
    ) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (String(newPassword).length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters long' });
    }

    const contactValue = String(value).trim();

    const [rows] = await db.execute(
      `SELECT * FROM password_resets
       WHERE user_type = ? AND contact_value = ? AND otp_code = ? AND is_used = FALSE AND expires_at > NOW()
       ORDER BY id DESC LIMIT 1`,
      [userType, contactValue, String(otp).trim()],
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    const passwordHash = await bcrypt.hash(String(newPassword), 10);

    if (userType === 'admin') {
      await db.execute(
        'UPDATE admins SET password_hash = ? WHERE email = ? OR phone = ? OR username = ?',
        [passwordHash, contactValue, contactValue, contactValue],
      );
    } else {
      await db.execute(
        'UPDATE donors SET password_hash = ? WHERE phone = ? OR email = ?',
        [passwordHash, contactValue, contactValue],
      );
    }

    await db.execute('UPDATE password_resets SET is_used = TRUE WHERE id = ?', [
      rows[0].id,
    ]);

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({
      message: err.sqlMessage || err.message || 'Reset failed',
    });
  }
});

module.exports = router;