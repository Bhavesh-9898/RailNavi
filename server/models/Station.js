const mongoose = require('mongoose');

const FacilitySchema = new mongoose.Schema({
  id: { type: String },
  name: { type: String, required: true },
  type: { type: String, required: true },
  platform: { type: Number, required: true },
  locationDetails: { type: String, default: '' },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number },
  },
}, { _id: false });

const PlatformSchema = new mongoose.Schema({
  number: { type: Number, required: true },
  name: { type: String, default: '' },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number },
  },
  facilities: [FacilitySchema],
}, { _id: false });

const StationSchema = new mongoose.Schema({
  stationId: { type: String, unique: true, sparse: true },
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  city: { type: String, required: true },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  platforms: [PlatformSchema],
  entryPoints: [String],
  exitPoints: [String],
}, { timestamps: true });

// Auto-generate stationId from _id if not provided
StationSchema.pre('save', function (next) {
  if (!this.stationId) {
    this.stationId = this._id.toString();
  }
  next();
});

StationSchema.set('toJSON', { virtuals: true });
StationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Station', StationSchema);
