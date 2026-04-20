const express = require('express');
const router = express.Router();
const csv = require('csv-parser');
const { Readable } = require('stream');
const DataPoint = require('../models/DataPoint');
const { uploadFile, uploadImage } = require('../middleware/upload');

// POST /api/upload/csv — Parse CSV and create data points
router.post('/csv', uploadFile.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No CSV file provided' });
    }

    const results = [];
    const errors = [];

    // Use buffer directly instead of toString() to properly handle encoding/streams
    const stream = Readable.from(req.file.buffer);

    await new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on('data', (row) => {
          // Normalize keys to lowercase, remove BOM character and trim
          const normalized = {};
          Object.keys(row).forEach((key) => {
            const cleanKey = key.replace(/^\uFEFF/, '').toLowerCase().trim();
            normalized[cleanKey] = row[key] ? String(row[key]).trim() : '';
          });

          // Lenient mapping with fallback keys commonly used
          const lat = parseFloat(normalized.latitude || normalized.lat || normalized.y);
          const lng = parseFloat(normalized.longitude || normalized.lng || normalized.lon || normalized.x);
          const title = normalized.title || normalized.name || normalized.label || normalized.location || '';
          const description = normalized.description || normalized.desc || normalized.details || normalized.info || '';
          const category = normalized.category || normalized.type || 'general';
          const imageUrl = normalized.imageurl || normalized.image || normalized.img || null;

          if (!isNaN(lat) && !isNaN(lng) && title) {
            results.push({
              title,
              description,
              latitude: lat,
              longitude: lng,
              category,
              imageUrl,
              source: 'csv',
            });
          } else {
            errors.push({
              row,
              error: 'Missing required fields (title, latitude, longitude)',
            });
          }
        })
        .on('end', resolve)
        .on('error', reject);
    });

    if (results.length === 0) {
      return res.status(400).json({ 
        error: 'No valid data points found. Ensure title, latitude, and longitude columns exist.',
        details: errors.slice(0, 5) // Send up to 5 errors for debugging
      });
    }

    let inserted = [];
    if (results.length > 0) {
      inserted = await DataPoint.insertMany(results);
    }

    res.status(201).json({
      message: `Successfully imported ${inserted.length} data points from CSV`,
      count: inserted.length,
      errors: errors.length > 0 ? errors : undefined,
      data: inserted,
    });
  } catch (error) {
    console.error('CSV upload error:', error);
    res.status(500).json({ error: 'Failed to process CSV file' });
  }
});

// POST /api/upload/json — Parse JSON and create data points
router.post('/json', uploadFile.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No JSON file provided' });
    }

    let rawData;
    try {
      rawData = JSON.parse(req.file.buffer.toString());
    } catch (e) {
      return res.status(400).json({ error: 'Invalid JSON format' });
    }

    // Support both array and single object
    const items = Array.isArray(rawData) ? rawData : [rawData];

    const results = [];
    const errors = [];

    items.forEach((item, index) => {
      // Normalize keys to lowercase
      const normalized = {};
      if (item && typeof item === 'object') {
        Object.keys(item).forEach((key) => {
          normalized[key.toLowerCase().trim()] = item[key];
        });
      }

      const lat = parseFloat(normalized.latitude || normalized.lat || normalized.y);
      const lng = parseFloat(normalized.longitude || normalized.lng || normalized.lon || normalized.x);
      const title = normalized.title || normalized.name || normalized.label || normalized.location || '';
      const description = normalized.description || normalized.desc || normalized.details || normalized.info || '';
      const category = normalized.category || normalized.type || 'general';
      const imageUrl = normalized.imageurl || normalized.image || normalized.img || null;

      if (!isNaN(lat) && !isNaN(lng) && title) {
        results.push({
          title,
          description,
          latitude: lat,
          longitude: lng,
          category,
          imageUrl,
          source: 'json',
        });
      } else {
        errors.push({
          index,
          item,
          error: 'Missing required fields (title, latitude, longitude)',
        });
      }
    });

    if (results.length === 0) {
      return res.status(400).json({ 
        error: 'No valid data points found. Ensure title, latitude, and longitude fields exist.',
        details: errors.slice(0, 5)
      });
    }

    let inserted = [];
    if (results.length > 0) {
      inserted = await DataPoint.insertMany(results);
    }

    res.status(201).json({
      message: `Successfully imported ${inserted.length} data points from JSON`,
      count: inserted.length,
      errors: errors.length > 0 ? errors : undefined,
      data: inserted,
    });
  } catch (error) {
    console.error('JSON upload error:', error);
    res.status(500).json({ error: 'Failed to process JSON file' });
  }
});

// POST /api/upload/image — Upload image and store URL
router.post('/image', uploadImage.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    // If lat/lng/title provided, also create a data point
    const { latitude, longitude, title, description, category } = req.body;

    let dataPoint = null;
    if (latitude && longitude && title) {
      dataPoint = await DataPoint.create({
        title,
        description: description || '',
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        imageUrl,
        source: 'image',
        category: category || 'general',
      });
    }

    res.status(201).json({
      message: 'Image uploaded successfully',
      imageUrl,
      dataPoint,
    });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

module.exports = router;
