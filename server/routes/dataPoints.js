const express = require('express');
const router = express.Router();
const DataPoint = require('../models/DataPoint');

// GET /api/datapoints — Fetch all data points with optional filters
router.get('/', async (req, res) => {
  try {
    const { source, category, search } = req.query;
    const filter = {};

    if (source) {
      // Support comma-separated sources: ?source=csv,json
      const sources = source.split(',').map((s) => s.trim());
      filter.source = { $in: sources };
    }

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const dataPoints = await DataPoint.find(filter).sort({ createdAt: -1 });

    res.json({
      count: dataPoints.length,
      data: dataPoints,
    });
  } catch (error) {
    console.error('Fetch data points error:', error);
    res.status(500).json({ error: 'Failed to fetch data points' });
  }
});

// GET /api/datapoints/stats — Get statistics
router.get('/stats', async (req, res) => {
  try {
    const total = await DataPoint.countDocuments();
    const bySource = await DataPoint.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
    ]);

    res.json({
      total,
      bySource: bySource.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/datapoints/:id — Fetch single data point
router.get('/:id', async (req, res) => {
  try {
    const dataPoint = await DataPoint.findById(req.params.id);
    if (!dataPoint) {
      return res.status(404).json({ error: 'Data point not found' });
    }
    res.json(dataPoint);
  } catch (error) {
    console.error('Fetch data point error:', error);
    res.status(500).json({ error: 'Failed to fetch data point' });
  }
});

// DELETE /api/datapoints/:id — Delete a data point
router.delete('/:id', async (req, res) => {
  try {
    const dataPoint = await DataPoint.findByIdAndDelete(req.params.id);
    if (!dataPoint) {
      return res.status(404).json({ error: 'Data point not found' });
    }
    res.json({ message: 'Data point deleted successfully', data: dataPoint });
  } catch (error) {
    console.error('Delete data point error:', error);
    res.status(500).json({ error: 'Failed to delete data point' });
  }
});

module.exports = router;
