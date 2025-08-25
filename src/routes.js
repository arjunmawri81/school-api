import { Router } from 'express';
import { body, query, validationResult } from 'express-validator';
import pool from './db.js';

const router = Router();

// Utility to handle validation errors
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

// POST /addSchool
router.post('/addSchool',
  body('name').trim().isLength({ min: 1, max: 255 }).withMessage('name is required (1-255 chars)'),
  body('address').trim().isLength({ min: 1, max: 500 }).withMessage('address is required (1-500 chars)'),
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('latitude must be between -90 and 90'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('longitude must be between -180 and 180'),
  handleValidation,
  async (req, res) => {
    const { name, address, latitude, longitude } = req.body;
    try {
      const [result] = await pool.execute(
        'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
        [name, address, latitude, longitude]
      );
      return res.status(201).json({ success: true, data: { id: result.insertId } });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
);

// GET /listSchools?lat=&lng=
router.get('/listSchools',
  query('lat').isFloat({ min: -90, max: 90 }).withMessage('lat must be between -90 and 90'),
  query('lng').isFloat({ min: -180, max: 180 }).withMessage('lng must be between -180 and 180'),
  handleValidation,
  async (req, res) => {
    const { lat, lng } = req.query;
    const userLat = Number(lat);
    const userLng = Number(lng);
    try {
      // Haversine formula in MySQL to compute distance in KM
      const sql = `
        SELECT
          id, name, address, latitude, longitude,
          (6371 * ACOS(
            COS(RADIANS(?)) * COS(RADIANS(latitude)) *
            COS(RADIANS(longitude) - RADIANS(?)) +
            SIN(RADIANS(?)) * SIN(RADIANS(latitude))
          )) AS distance_km
        FROM schools
        ORDER BY distance_km ASC, id ASC
      `;
      const [rows] = await pool.execute(sql, [userLat, userLng, userLat]);
      return res.json({ success: true, data: rows });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
);

export default router;
