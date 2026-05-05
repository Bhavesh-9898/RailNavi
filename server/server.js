/**
 * Express + MongoDB backend for RailNavi
 * Provides REST API for stations, trains, and user auth
 */
require('dotenv').config();
const express   = require('express');
const mongoose  = require('mongoose');
const cors      = require('cors');
const jwt       = require('jsonwebtoken');
const Station   = require('./models/Station');
const Train     = require('./models/Train');
const User      = require('./models/User');

const app  = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'railnavi_secret';

app.use(cors());
app.use(express.json());

// ─── DB Connect ───────────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/railnavi_app')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => { console.error('❌ MongoDB error:', err.message); process.exit(1); });

// ─── Auth Middleware ──────────────────────────────────────────────────────────
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: 'Invalid token' }); }
};

// ─── STATIONS ─────────────────────────────────────────────────────────────────
app.get('/api/stations', async (req, res) => {
  try {
    const stations = await Station.find({});
    res.json(stations);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/stations/:code', async (req, res) => {
  try {
    const station = await Station.findOne({ code: req.params.code.toUpperCase() });
    if (!station) return res.status(404).json({ error: 'Station not found' });
    res.json(station);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/stations', auth, async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.stationId) {
      data.stationId = `s_${Date.now()}`;
    }
    const station = new Station(data);
    await station.save();
    res.status(201).json(station);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/stations/:code', auth, async (req, res) => {
  try {
    const station = await Station.findOneAndUpdate(
      { code: req.params.code.toUpperCase() },
      req.body,
      { new: true, runValidators: true }
    );
    if (!station) return res.status(404).json({ error: 'Station not found' });
    res.json(station);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/stations/:code', auth, async (req, res) => {
  try {
    const station = await Station.findOneAndDelete({ code: req.params.code.toUpperCase() });
    if (!station) return res.status(404).json({ error: 'Station not found' });
    res.json({ message: 'Station deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── TRAINS ───────────────────────────────────────────────────────────────────
app.get('/api/trains', async (req, res) => {
  try {
    const { stationCode } = req.query;
    const filter = stationCode ? { stationCode: stationCode.toUpperCase() } : {};
    const trains = await Train.find(filter).sort({ arrivalTime: 1 });
    res.json(trains);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/trains', auth, async (req, res) => {
  try {
    const train = new Train(req.body);
    await train.save();
    res.status(201).json(train);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/trains/:trainId', auth, async (req, res) => {
  try {
    const train = await Train.findOneAndUpdate(
      { trainId: req.params.trainId },
      req.body,
      { new: true }
    );
    if (!train) return res.status(404).json({ error: 'Train not found' });
    res.json(train);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/trains/:trainId', auth, async (req, res) => {
  try {
    const train = await Train.findOneAndDelete({ trainId: req.params.trainId });
    if (!train) return res.status(404).json({ error: 'Train not found' });
    res.json({ message: 'Train deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── AUTH ─────────────────────────────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, stationId } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'All fields required' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already registered' });
    const user = await new User({ name, email, password, role: role || 'PASSENGER', stationId }).save();
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, stationId: user.stationId } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ error: 'Invalid credentials' });
    user.lastLogin = new Date();
    await user.save();
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, stationId: user.stationId } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/auth/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/auth/users', auth, async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/auth/users/:id', auth, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── Health ───────────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

app.listen(PORT, () => {
  console.log(`\n🚂 RailNavi Server running on http://localhost:${PORT}`);
  console.log(`   Stations: GET /api/stations`);
  console.log(`   Trains:   GET /api/trains?stationCode=PUNE`);
  console.log(`   Auth:     POST /api/auth/login\n`);
});
