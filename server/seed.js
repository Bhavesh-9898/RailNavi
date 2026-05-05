/**
 * Seed script: Insert all original station & train data into MongoDB
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Station = require('./models/Station');
const Train = require('./models/Train');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/railnavi_app';

const STATIONS = [
  {
    stationId: 's1', name: 'Pune Junction', code: 'PUNE', city: 'Pune',
    coordinates: { lat: 18.5289, lng: 73.8744 },
    platforms: [
      { number: 1, facilities: [
        { id: 'p1f1', name: 'Comesum Food Plaza', type: 'Food & Dining', platform: 1, locationDetails: 'Main Entrance Side' },
        { id: 'p1f2', name: 'Executive Waiting Lounge', type: 'Waiting Area', platform: 1, locationDetails: 'Near Clock Tower' },
        { id: 'p1f3', name: 'SBI ATM', type: 'ATM', platform: 1, locationDetails: 'Beside Ticket Window' },
        { id: 'p1f4', name: 'Drinking Water', type: 'Restroom', platform: 1, locationDetails: 'Every 50m' }
      ]},
      { number: 2, facilities: [
        { id: 'p2f1', name: 'Amul Parlour', type: 'Food & Dining', platform: 2, locationDetails: 'Middle of Platform' },
        { id: 'p2f2', name: 'General Restroom', type: 'Restroom', platform: 2, locationDetails: 'End of Platform (Mumbai side)' },
        { id: 'p2f3', name: 'Book Stall', type: 'Shops & Kiosks', platform: 2, locationDetails: 'Near Overbridge' }
      ]},
      { number: 3, facilities: [
        { id: 'p3f1', name: 'Medical Room', type: 'Medical Room', platform: 3, locationDetails: 'Near Station Master Office' },
        { id: 'p3f2', name: 'Tea Stall', type: 'Food & Dining', platform: 3, locationDetails: 'Daund End' }
      ]},
      { number: 4, facilities: [
        { id: 'p4f1', name: 'Waiting Hall', type: 'Waiting Area', platform: 4, locationDetails: 'Center' },
        { id: 'p4f2', name: 'Water Cooler', type: 'Restroom', platform: 4, locationDetails: 'Near Stairs' }
      ]},
      { number: 5, facilities: [{ id: 'p5f1', name: 'Snack Bar', type: 'Food & Dining', platform: 5, locationDetails: 'Mumbai End' }] },
      { number: 6, facilities: [{ id: 'p6f1', name: 'Parcel Office', type: 'Other Services', platform: 6, locationDetails: 'Rear Entrance' }] }
    ],
    entryPoints: ['Main Gate (HH Agakhan Rd)', 'Second Entry (Raja Bahadur Mill Rd)'],
    exitPoints: ['Main Gate', 'Second Entry']
  },
  {
    stationId: 's2', name: 'Chhatrapati Shivaji Maharaj Terminus', code: 'CSMT', city: 'Mumbai',
    coordinates: { lat: 18.9400, lng: 72.8353 },
    platforms: Array.from({ length: 18 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { id: `px${i}f1`, name: 'Digital Display', type: 'Other Services', platform: i + 1, locationDetails: 'Center' },
        { id: `px${i}f2`, name: 'Water Vending', type: 'Restroom', platform: i + 1, locationDetails: 'Near Stairs' },
        ...(i === 0 ? [
          { id: 'c1f1', name: 'Heritage Gallery', type: 'Waiting Area', platform: 1, locationDetails: 'Main Concourse' },
          { id: 'c1f2', name: 'Emergency Medical Center', type: 'Medical Room', platform: 1, locationDetails: 'Platform 1 Start' }
        ] : [])
      ]
    })),
    entryPoints: ['Main Terminal Entrance', "P D'Mello Road Entry"],
    exitPoints: ['Fort Side Exit', "P D'Mello Exit"]
  },
  {
    stationId: 's3', name: 'Jalgaon Junction', code: 'JL', city: 'Jalgaon',
    coordinates: { lat: 21.0183, lng: 75.5631 },
    platforms: [
      { number: 1, facilities: [
        { id: 'j1f1', name: 'Jalgaon Refreshment Room', type: 'Food & Dining', platform: 1, locationDetails: 'Near Main Entrance' },
        { id: 'j1f2', name: 'Ticket Counter', type: 'Ticket Counter', platform: 1, locationDetails: 'Entry Hall' },
        { id: 'j1f3', name: 'Cloak Room', type: 'Other Services', platform: 1, locationDetails: 'Far Left' }
      ]},
      { number: 2, facilities: [{ id: 'j2f1', name: 'Fruit Stall', type: 'Food & Dining', platform: 2, locationDetails: 'Center' }] },
      { number: 3, facilities: [
        { id: 'j3f1', name: 'Waiting Hall', type: 'Waiting Area', platform: 3, locationDetails: 'Center of Platform' },
        { id: 'j3f2', name: 'Help Desk', type: 'Other Services', platform: 3, locationDetails: 'Stairs Base' }
      ]},
      { number: 4, facilities: [{ id: 'j4f1', name: 'Water Cooler', type: 'Restroom', platform: 4, locationDetails: 'End' }] }
    ],
    entryPoints: ['Main Gate (Station Rd)', 'North Side Entry'],
    exitPoints: ['Main Gate', 'North Side Exit']
  },
  {
    stationId: 's4', name: 'Nagpur Junction', code: 'NGP', city: 'Nagpur',
    coordinates: { lat: 21.1522, lng: 79.0887 },
    platforms: Array.from({ length: 8 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { id: `n${i}f1`, name: 'Haldirams Outlet', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' },
        { id: `n${i}f2`, name: 'Orange City Stall', type: 'Shops & Kiosks', platform: i + 1, locationDetails: 'Near Bridge' }
      ]
    })),
    entryPoints: ['Main West Gate', 'East Gate (Santra Market)'], exitPoints: ['Main West Gate', 'East Gate']
  },
  {
    stationId: 's5', name: 'Nashik Road', code: 'NK', city: 'Nashik',
    coordinates: { lat: 19.9472, lng: 73.8422 },
    platforms: [
      { number: 1, facilities: [{ id: 'nk1f1', name: 'VIP Lounge', type: 'Waiting Area', platform: 1, locationDetails: 'Entry' }] },
      { number: 2, facilities: [{ id: 'nk2f1', name: 'Book Store', type: 'Shops & Kiosks', platform: 2, locationDetails: 'Mid' }] },
      { number: 3, facilities: [{ id: 'nk3f1', name: 'Tea Stall', type: 'Food & Dining', platform: 3, locationDetails: 'Mid' }] },
      { number: 4, facilities: [{ id: 'nk4f1', name: 'Water Tap', type: 'Restroom', platform: 4, locationDetails: 'End' }] }
    ],
    entryPoints: ['Main Road Entry'], exitPoints: ['Main Road Exit']
  },
  {
    stationId: 's6', name: 'Solapur Junction', code: 'SUR', city: 'Solapur',
    coordinates: { lat: 17.6639, lng: 75.8931 },
    platforms: [
      { number: 1, facilities: [{ id: 'su1f1', name: 'Siddheshwar Canteen', type: 'Food & Dining', platform: 1, locationDetails: 'Entry' }] },
      { number: 2, facilities: [{ id: 'su2f1', name: 'Waiting Room', type: 'Waiting Area', platform: 2, locationDetails: 'Mid' }] },
      { number: 3, facilities: [{ id: 'su3f1', name: 'Dairy Stall', type: 'Food & Dining', platform: 3, locationDetails: 'End' }] }
    ],
    entryPoints: ['Main Entrance'], exitPoints: ['Main Exit']
  },
  {
    stationId: 's7', name: 'Bhusaval Junction', code: 'BSL', city: 'Bhusaval',
    coordinates: { lat: 21.0472, lng: 75.7886 },
    platforms: Array.from({ length: 8 }, (_, i) => ({
      number: i + 1, facilities: [
        { id: `bsl${i}f1`, name: 'Rail Neer Stand', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' },
        { id: `bsl${i}f2`, name: 'Waiting Hall', type: 'Waiting Area', platform: i + 1, locationDetails: 'Near Stairs' }
      ]
    })),
    entryPoints: ['Main City Side'], exitPoints: ['Main City Side']
  },
  {
    stationId: 's8', name: 'Manmad Junction', code: 'MMR', city: 'Manmad',
    coordinates: { lat: 20.2497, lng: 74.4383 },
    platforms: Array.from({ length: 6 }, (_, i) => ({
      number: i + 1, facilities: [{ id: `mmr${i}f1`, name: 'Food Plaza', type: 'Food & Dining', platform: i + 1, locationDetails: 'Near Bridge' }]
    })),
    entryPoints: ['Main Gate'], exitPoints: ['Main Gate']
  },
  {
    stationId: 's9', name: 'Kalyan Junction', code: 'KYN', city: 'Kalyan',
    coordinates: { lat: 19.2352, lng: 73.1305 },
    platforms: Array.from({ length: 7 }, (_, i) => ({
      number: i + 1, facilities: [
        { id: `kyn${i}f1`, name: 'Suburban Ticketing', type: 'Ticket Counter', platform: i + 1, locationDetails: 'Entry' },
        { id: `kyn${i}f2`, name: 'Vada Pav Stall', type: 'Food & Dining', platform: i + 1, locationDetails: 'Mid Platform' }
      ]
    })),
    entryPoints: ['West Entrance', 'East Entrance'], exitPoints: ['West Exit', 'East Exit']
  },
  {
    stationId: 's10', name: 'Akola Junction', code: 'AK', city: 'Akola',
    coordinates: { lat: 20.7072, lng: 77.0029 },
    platforms: [
      { number: 1, facilities: [{ id: 'ak1f1', name: 'Waiting Room', type: 'Waiting Area', platform: 1, locationDetails: 'Main Building' }] },
      { number: 2, facilities: [{ id: 'ak2f1', name: 'Tea Stall', type: 'Food & Dining', platform: 2, locationDetails: 'Center' }] }
    ],
    entryPoints: ['Main Gate'], exitPoints: ['Main Gate']
  },
  {
    stationId: 's11', name: 'New Delhi Railway Station', code: 'NDLS', city: 'Delhi',
    coordinates: { lat: 28.6415, lng: 77.2197 },
    platforms: Array.from({ length: 16 }, (_, i) => ({
      number: i + 1, facilities: [{ id: `nd${i}f1`, name: 'IRCTC Food Plaza', type: 'Food & Dining', platform: i + 1, locationDetails: 'Main Entrance' }]
    })),
    entryPoints: ['Ajmeri Gate Side', 'Paharganj Side'], exitPoints: ['Ajmeri Gate', 'Paharganj']
  },
  {
    stationId: 's12', name: 'Howrah Junction', code: 'HWH', city: 'Kolkata',
    coordinates: { lat: 22.5837, lng: 88.3415 },
    platforms: Array.from({ length: 23 }, (_, i) => ({
      number: i + 1, facilities: [{ id: `hw${i}f1`, name: 'Food Plaza', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' }]
    })),
    entryPoints: ['Main Entrance'], exitPoints: ['Main Exit']
  },
  {
    stationId: 's13', name: 'Chennai Central', code: 'MAS', city: 'Chennai',
    coordinates: { lat: 13.0827, lng: 80.2707 },
    platforms: Array.from({ length: 11 }, (_, i) => ({
      number: i + 1, facilities: [{ id: `mas${i}f1`, name: 'Medical Center', type: 'Medical Room', platform: i + 1, locationDetails: 'Platform Start' }]
    })),
    entryPoints: ['Main Gate'], exitPoints: ['Main Gate']
  },
  {
    stationId: 's14', name: 'Jaipur Junction', code: 'JP', city: 'Jaipur',
    coordinates: { lat: 26.9197, lng: 75.7878 },
    platforms: Array.from({ length: 7 }, (_, i) => ({
      number: i + 1, facilities: [{ id: `jp${i}f1`, name: 'Pink City Cafe', type: 'Food & Dining', platform: i + 1, locationDetails: 'Mid' }]
    })),
    entryPoints: ['Gate 1', 'Gate 2'], exitPoints: ['Gate 1', 'Gate 2']
  },
  {
    stationId: 's15', name: 'Ahmedabad Junction', code: 'ADI', city: 'Ahmedabad',
    coordinates: { lat: 23.0269, lng: 72.5950 },
    platforms: Array.from({ length: 12 }, (_, i) => ({
      number: i + 1, facilities: [{ id: `adi${i}f1`, name: 'Amul Outlet', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' }]
    })),
    entryPoints: ['Kalupur Side', 'Saraspur Side'], exitPoints: ['Kalupur', 'Saraspur']
  },
  {
    stationId: 's16', name: 'KSR Bengaluru', code: 'SBC', city: 'Bengaluru',
    coordinates: { lat: 12.9781, lng: 77.5694 },
    platforms: Array.from({ length: 10 }, (_, i) => ({
      number: i + 1, facilities: [{ id: `sbc${i}f1`, name: 'Nandini Milk Stall', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' }]
    })),
    entryPoints: ['City Station Side', 'Okalipuram Side'], exitPoints: ['City Side', 'Okalipuram Side']
  }
];

const TRAINS = [
  { trainId: 'p1', stationCode: 'PUNE', number: '12123', name: 'DECCAN QUEEN', arrivalTime: '07:15 AM', departureTime: '07:35 AM', platform: 4, status: 'ON_TIME' },
  { trainId: 'p2', stationCode: 'PUNE', number: '11008', name: 'DECCAN EXPRESS', arrivalTime: '03:15 PM', departureTime: '03:30 PM', platform: 9, status: 'ON_TIME' },
  { trainId: 'p3', stationCode: 'PUNE', number: '12157', name: 'HUTATMA EXPRESS', arrivalTime: '06:00 PM', departureTime: '06:10 PM', platform: 8, status: 'ON_TIME' },
  { trainId: 'm1', stationCode: 'CSMT', number: '12102', name: 'JNANESWARI EXP', arrivalTime: '10:15 AM', departureTime: '10:30 AM', platform: 3, status: 'DELAYED', delayInMinutes: 20 },
  { trainId: 'm2', stationCode: 'CSMT', number: '12002', name: 'SHATABDI EXPRESS', arrivalTime: '06:00 AM', departureTime: '06:15 AM', platform: 3, status: 'ON_TIME' },
  { trainId: 'm3', stationCode: 'CSMT', number: '12951', name: 'NDLS TEJAS RAJ', arrivalTime: '05:00 PM', departureTime: '05:15 PM', platform: 2, status: 'ON_TIME' },
  { trainId: 'd1', stationCode: 'NDLS', number: '12951', name: 'NDLS TEJAS RAJ', arrivalTime: '08:32 AM', departureTime: '08:45 AM', platform: 2, status: 'ON_TIME' },
  { trainId: 'd2', stationCode: 'NDLS', number: '12002', name: 'SHATABDI EXPRESS', arrivalTime: '08:00 AM', departureTime: '08:15 AM', platform: 3, status: 'ON_TIME' },
  { trainId: 'd3', stationCode: 'NDLS', number: '12301', name: 'HOWRAH RAJDHANI', arrivalTime: '09:55 AM', departureTime: '10:10 AM', platform: 2, status: 'ON_TIME' },
  { trainId: 'n1', stationCode: 'NGP', number: '12160', name: 'JABALPUR EXP', arrivalTime: '09:15 PM', departureTime: '09:30 PM', platform: 1, status: 'ON_TIME' },
  { trainId: 'n2', stationCode: 'NGP', number: '12655', name: 'NAVJEEVAN EXP', arrivalTime: '07:20 AM', departureTime: '07:35 AM', platform: 6, status: 'ON_TIME' },
  { trainId: 'n3', stationCode: 'NGP', number: '12106', name: 'VIDARBHA EXP', arrivalTime: '04:30 PM', departureTime: '04:45 PM', platform: 7, status: 'ON_TIME' },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await Station.deleteMany({});
  await Train.deleteMany({});
  console.log('✅ Cleared existing stations & trains');

  // Insert stations
  for (const s of STATIONS) {
    await Station.create(s);
  }
  console.log(`✅ Inserted ${STATIONS.length} stations`);

  // Insert trains
  for (const t of TRAINS) {
    await Train.create(t);
  }
  console.log(`✅ Inserted ${TRAINS.length} trains`);

  // Seed admin user if not exists
  const adminExists = await User.findOne({ email: 'admin@railnavi.com' });
  if (!adminExists) {
    await User.create({ name: 'Admin User', email: 'admin@railnavi.com', password: 'admin123', role: 'ADMIN' });
    console.log('✅ Seeded admin: admin@railnavi.com / admin123');
  } else {
    console.log('ℹ️  Admin user already exists');
  }

  // Seed Pune authority if not exists
  const authExists = await User.findOne({ email: 'pune@railnavi.com' });
  if (!authExists) {
    await User.create({ name: 'Pune Authority', email: 'pune@railnavi.com', password: 'pune123', role: 'STATION_AUTHORITY', stationId: 's1' });
    console.log('✅ Seeded authority: pune@railnavi.com / pune123 (Pune Junction)');
  } else {
    console.log('ℹ️  Pune authority already exists');
  }

  await mongoose.disconnect();
  console.log('\n🎉 Seed complete!');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
