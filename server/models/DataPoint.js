const mongoose = require('mongoose');

const dataPointSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: -180,
      max: 180,
    },
    imageUrl: {
      type: String,
      default: null,
    },
    source: {
      type: String,
      enum: ['csv', 'json', 'image', 'manual'],
      default: 'manual',
    },
    category: {
      type: String,
      default: 'general',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

dataPointSchema.index({ latitude: 1, longitude: 1 });
dataPointSchema.index({ source: 1 });
dataPointSchema.index({ category: 1 });

module.exports = mongoose.model('DataPoint', dataPointSchema);
