const mongoose = require('mongoose');

const TrainSchema = new mongoose.Schema({
  trainId: { type: String, required: true },          // e.g. 'p1'
  stationCode: { type: String, required: true },       // e.g. 'PUNE'
  number: { type: String, required: true },
  name: { type: String, required: true },
  arrivalTime: { type: String, default: '--:--' },
  departureTime: { type: String, default: '--:--' },
  platform: { type: Number, required: true },
  status: { type: String, enum: ['ON_TIME', 'DELAYED', 'CANCELLED'], default: 'ON_TIME' },
  delayInMinutes: { type: Number, default: 0 },
  origin: { type: String, default: '' },
  destination: { type: String, default: '' },
  trainType: { type: String, default: 'Express' }, // Rajdhani, Shatabdi, Express, Passenger
}, { timestamps: true });

module.exports = mongoose.model('Train', TrainSchema);
