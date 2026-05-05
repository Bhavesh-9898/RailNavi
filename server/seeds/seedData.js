/**
 * seedData.js — Populates MongoDB with stations, trains, and default users
 * Run: node seeds/seedData.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Station  = require('../models/Station');
const Train    = require('../models/Train');
const User     = require('../models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/railnavi_app';

// ─── STATIONS DATA ──────────────────────────────────────────────────────────
const STATIONS = [
  {
    stationId: 's1', name: 'Pune Junction', code: 'PUNE', city: 'Pune',
    coordinates: { lat: 18.5289, lng: 73.8744 },
    platforms: [
      { number: 1, facilities: [
        { name: 'Comesum Food Plaza', type: 'Food & Dining', platform: 1, locationDetails: 'Main Entrance Side' },
        { name: 'Executive Waiting Lounge', type: 'Waiting Area', platform: 1, locationDetails: 'Near Clock Tower' },
        { name: 'SBI ATM', type: 'ATM', platform: 1, locationDetails: 'Beside Ticket Window' },
        { name: 'Drinking Water', type: 'Restroom', platform: 1, locationDetails: 'Every 50m' },
        { name: 'Ticket Counter', type: 'Ticket Counter', platform: 1, locationDetails: 'Main Hall' },
      ]},
      { number: 2, facilities: [
        { name: 'Amul Parlour', type: 'Food & Dining', platform: 2, locationDetails: 'Middle of Platform' },
        { name: 'General Restroom', type: 'Restroom', platform: 2, locationDetails: 'End of Platform (Mumbai side)' },
        { name: 'Book Stall', type: 'Shops & Kiosks', platform: 2, locationDetails: 'Near Overbridge' },
      ]},
      { number: 3, facilities: [
        { name: 'Medical Room', type: 'Medical Room', platform: 3, locationDetails: 'Near Station Master Office' },
        { name: 'Tea Stall', type: 'Food & Dining', platform: 3, locationDetails: 'Daund End' },
        { name: 'Cloak Room', type: 'Cloakroom', platform: 3, locationDetails: 'Entry Gate' },
      ]},
      { number: 4, facilities: [
        { name: 'Waiting Hall', type: 'Waiting Area', platform: 4, locationDetails: 'Center' },
        { name: 'Water Cooler', type: 'Restroom', platform: 4, locationDetails: 'Near Stairs' },
        { name: 'HDFC ATM', type: 'ATM', platform: 4, locationDetails: 'Near Exit' },
      ]},
      { number: 5, facilities: [
        { name: 'Snack Bar', type: 'Food & Dining', platform: 5, locationDetails: 'Mumbai End' },
        { name: 'Ladies Waiting Room', type: 'Waiting Area', platform: 5, locationDetails: 'Platform Start' },
      ]},
      { number: 6, facilities: [
        { name: 'Parcel Office', type: 'Other Services', platform: 6, locationDetails: 'Rear Entrance' },
        { name: 'Porter Services', type: 'Other Services', platform: 6, locationDetails: 'Near Entry' },
      ]},
    ],
    entryPoints: ['Main Gate (HH Agakhan Rd)', 'Second Entry (Raja Bahadur Mill Rd)', 'North Entry'],
    exitPoints: ['Main Gate', 'Second Entry', 'North Exit'],
  },
  {
    stationId: 's2', name: 'Chhatrapati Shivaji Maharaj Terminus', code: 'CSMT', city: 'Mumbai',
    coordinates: { lat: 18.9400, lng: 72.8353 },
    platforms: Array.from({ length: 18 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Digital Display Board', type: 'Other Services', platform: i + 1, locationDetails: 'Center' },
        { name: 'Water Vending', type: 'Restroom', platform: i + 1, locationDetails: 'Near Stairs' },
        ...(i === 0 ? [
          { name: 'Heritage Gallery', type: 'Waiting Area', platform: 1, locationDetails: 'Main Concourse' },
          { name: 'Emergency Medical Center', type: 'Medical Room', platform: 1, locationDetails: 'Platform 1 Start' },
          { name: 'Tourist Info Desk', type: 'Other Services', platform: 1, locationDetails: 'Entry Gate' },
          { name: 'IRCTC Food Plaza', type: 'Food & Dining', platform: 1, locationDetails: 'Main Hall' },
        ] : []),
        ...(i === 1 ? [
          { name: 'Central Lounge', type: 'Waiting Area', platform: 2, locationDetails: 'Center' },
          { name: 'SBI ATM', type: 'ATM', platform: 2, locationDetails: 'Near Exit' },
        ] : []),
      ],
    })),
    entryPoints: ['Main Terminal Entrance', "P D'Mello Road Entry", 'Fort Side Entry'],
    exitPoints: ['Fort Side Exit', "P D'Mello Exit", 'Bori Bunder Exit'],
  },
  {
    stationId: 's3', name: 'Jalgaon Junction', code: 'JL', city: 'Jalgaon',
    coordinates: { lat: 21.0183, lng: 75.5631 },
    platforms: [
      { number: 1, facilities: [
        { name: 'Jalgaon Refreshment Room', type: 'Food & Dining', platform: 1, locationDetails: 'Near Main Entrance' },
        { name: 'Ticket Counter', type: 'Ticket Counter', platform: 1, locationDetails: 'Entry Hall' },
        { name: 'Cloak Room', type: 'Cloakroom', platform: 1, locationDetails: 'Far Left' },
        { name: 'Waiting Hall', type: 'Waiting Area', platform: 1, locationDetails: 'Center of Hall' },
        { name: 'ATM', type: 'ATM', platform: 1, locationDetails: 'Main Entrance Left' },
      ]},
      { number: 2, facilities: [
        { name: 'Fruit Stall', type: 'Food & Dining', platform: 2, locationDetails: 'Center' },
        { name: 'Water Cooler', type: 'Restroom', platform: 2, locationDetails: 'Near Overbridge' },
      ]},
      { number: 3, facilities: [
        { name: 'Waiting Hall', type: 'Waiting Area', platform: 3, locationDetails: 'Center of Platform' },
        { name: 'Help Desk', type: 'Other Services', platform: 3, locationDetails: 'Stairs Base' },
        { name: 'Book Stall', type: 'Shops & Kiosks', platform: 3, locationDetails: 'Mumbai End' },
      ]},
      { number: 4, facilities: [
        { name: 'Water Cooler', type: 'Restroom', platform: 4, locationDetails: 'End' },
        { name: 'Tea Counter', type: 'Food & Dining', platform: 4, locationDetails: 'Center' },
      ]},
    ],
    entryPoints: ['Main Gate (Station Rd)', 'North Side Entry'],
    exitPoints: ['Main Gate', 'North Side Exit'],
  },
  {
    stationId: 's4', name: 'Nagpur Junction', code: 'NGP', city: 'Nagpur',
    coordinates: { lat: 21.1522, lng: 79.0887 },
    platforms: Array.from({ length: 8 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Haldirams Outlet', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' },
        { name: 'Orange City Stall', type: 'Shops & Kiosks', platform: i + 1, locationDetails: 'Near Bridge' },
        ...(i === 0 ? [
          { name: 'VIP Lounge', type: 'Waiting Area', platform: 1, locationDetails: 'Station Building' },
          { name: 'SBI ATM', type: 'ATM', platform: 1, locationDetails: 'Entry Gate' },
          { name: 'Medical Room', type: 'Medical Room', platform: 1, locationDetails: 'Platform Start' },
        ] : []),
      ],
    })),
    entryPoints: ['Main West Gate', 'East Gate (Santra Market)', 'VIP Gate'],
    exitPoints: ['Main West Gate', 'East Gate', 'VIP Gate'],
  },
  {
    stationId: 's6', name: 'Nashik Road', code: 'NK', city: 'Nashik',
    coordinates: { lat: 19.9632, lng: 73.8188 },
    platforms: Array.from({ length: 4 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Refreshment Room', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' },
        { name: 'Waiting Hall', type: 'Waiting Area', platform: 1, locationDetails: 'Main Building' },
      ],
    })),
    entryPoints: ['Main Entrance', 'Sinnar Side Entry'],
    exitPoints: ['Main Exit', 'Sinnar Side Exit'],
  },
  {
    stationId: 's7', name: 'Kalyan Junction', code: 'KYN', city: 'Kalyan',
    coordinates: { lat: 19.2352, lng: 73.1305 },
    platforms: Array.from({ length: 7 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Suburban Ticket Window', type: 'Ticket Counter', platform: i + 1, locationDetails: 'Entry' },
        { name: 'Vada Pav Stall', type: 'Food & Dining', platform: i + 1, locationDetails: 'Middle' },
      ],
    })),
    entryPoints: ['West Entrance', 'East Entrance'],
    exitPoints: ['West Exit', 'East Exit'],
  },
  {
    stationId: 's8', name: 'Howrah Junction', code: 'HWH', city: 'Kolkata',
    coordinates: { lat: 22.5830, lng: 88.3385 },
    platforms: Array.from({ length: 23 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Jan Ahaar', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' },
      ],
    })),
    entryPoints: ['Howrah Bridge Side', 'New Complex Entry'],
    exitPoints: ['Taxi Stand', 'Ferry Ghat'],
  },
  {
    stationId: 's9', name: 'Chennai Central', code: 'MAS', city: 'Chennai',
    coordinates: { lat: 13.0827, lng: 80.2707 },
    platforms: Array.from({ length: 17 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Sangeetha Veg Restaurant', type: 'Food & Dining', platform: 1, locationDetails: 'Main Hall' },
      ],
    })),
    entryPoints: ['Main Gate', 'Wall Tax Road Entry'],
    exitPoints: ['Main Exit', 'Suburban Exit'],
  },
  {
    stationId: 's10', name: 'KSR Bengaluru', code: 'SBC', city: 'Bengaluru',
    coordinates: { lat: 12.9779, lng: 77.5667 },
    platforms: Array.from({ length: 10 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Nandini Milk Parlour', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' },
      ],
    })),
    entryPoints: ['Main Entrance', 'Okalipuram Entry'],
    exitPoints: ['Main Exit', 'Rear Exit'],
  },
  {
    stationId: 's11', name: 'Bhopal Junction', code: 'BPL', city: 'Bhopal',
    coordinates: { lat: 23.2585, lng: 77.4020 },
    platforms: Array.from({ length: 6 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Sanchi Milk Parlour', type: 'Food & Dining', platform: i + 1, locationDetails: 'Center' },
        { name: 'Waiting Room', type: 'Waiting Area', platform: 1, locationDetails: 'Main Building' },
      ],
    })),
    entryPoints: ['Platform 1 Side', 'Platform 6 Side'],
    exitPoints: ['P1 Exit', 'P6 Exit'],
  },
  {
    stationId: 's12', name: 'Ahmedabad Junction', code: 'ADI', city: 'Ahmedabad',
    coordinates: { lat: 23.0272, lng: 72.6010 },
    platforms: Array.from({ length: 12 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Tea & Snacks', type: 'Food & Dining', platform: i + 1, locationDetails: 'Middle' },
      ],
    })),
    entryPoints: ['Kalupur Side', 'Saraspur Side'],
    exitPoints: ['Kalupur Main Exit', 'Saraspur Exit'],
  },
  {
    stationId: 's13', name: 'Jaipur Junction', code: 'JP', city: 'Jaipur',
    coordinates: { lat: 26.9189, lng: 75.7854 },
    platforms: Array.from({ length: 7 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { name: 'Rajasthani Thali Kiosk', type: 'Food & Dining', platform: 1, locationDetails: 'Entry' },
      ],
    })),
    entryPoints: ['Main Entry (Platform 1)', 'Second Entry (Platform 7)'],
    exitPoints: ['P1 Exit', 'P7 Exit'],
  },
];

// ─── TRAINS DATA ─────────────────────────────────────────────────────────────
const TRAINS = [
  // PUNE
  { trainId:'p1', stationCode:'PUNE', number:'12123', name:'DECCAN QUEEN', arrivalTime:'07:15 AM', departureTime:'07:35 AM', platform:4, status:'ON_TIME', origin:'Mumbai CST', destination:'Pune', trainType:'Express' },
  { trainId:'p2', stationCode:'PUNE', number:'11008', name:'DECCAN EXPRESS', arrivalTime:'03:15 PM', departureTime:'03:30 PM', platform:9, status:'ON_TIME', origin:'Mumbai CST', destination:'Pune', trainType:'Express' },
  { trainId:'p3', stationCode:'PUNE', number:'12157', name:'HUTATMA EXPRESS', arrivalTime:'06:00 PM', departureTime:'06:10 PM', platform:8, status:'DELAYED', delayInMinutes:15, origin:'Mumbai CST', destination:'Pune', trainType:'Express' },
  { trainId:'p4', stationCode:'PUNE', number:'12127', name:'INTERCITY EXPRESS', arrivalTime:'09:00 AM', departureTime:'09:15 AM', platform:3, status:'ON_TIME', origin:'Miraj', destination:'Pune', trainType:'Express' },
  { trainId:'p5', stationCode:'PUNE', number:'11301', name:'UDYAN EXPRESS', arrivalTime:'11:30 AM', departureTime:'11:45 AM', platform:6, status:'ON_TIME', origin:'Bengaluru', destination:'Mumbai CST', trainType:'Express' },
  { trainId:'p6', stationCode:'PUNE', number:'17412', name:'MAHALAXMI EXPRESS', arrivalTime:'02:00 PM', departureTime:'02:20 PM', platform:2, status:'ON_TIME', origin:'Kolhapur', destination:'Mumbai CST', trainType:'Express' },
  { trainId:'p7', stationCode:'PUNE', number:'12221', name:'PUNE RAJDHANI', arrivalTime:'04:35 PM', departureTime:'04:50 PM', platform:4, status:'ON_TIME', origin:'New Delhi', destination:'Pune', trainType:'Rajdhani' },
  { trainId:'p8', stationCode:'PUNE', number:'22943', name:'PUNE INDB SF EXP', arrivalTime:'08:30 AM', departureTime:'08:45 AM', platform:1, status:'ON_TIME', origin:'Indore', destination:'Pune', trainType:'Superfast' },
  { trainId:'p9', stationCode:'PUNE', number:'11077', name:'JHELUM EXPRESS', arrivalTime:'05:20 PM', departureTime:'05:40 PM', platform:3, status:'ON_TIME', origin:'Jammu Tawi', destination:'Pune', trainType:'Express' },
  { trainId:'p10', stationCode:'PUNE', number:'12130', name:'AZAD HIND EXP', arrivalTime:'10:45 PM', departureTime:'11:05 PM', platform:6, status:'ON_TIME', origin:'Howrah', destination:'Pune', trainType:'Superfast' },
  { trainId:'p11', stationCode:'PUNE', number:'12730', name:'PUNE NED EXPRESS', arrivalTime:'09:00 PM', departureTime:'09:20 PM', platform:2, status:'ON_TIME', origin:'Nanded', destination:'Pune', trainType:'Express' },
  { trainId:'p12', stationCode:'PUNE', number:'11030', name:'KOYNA EXPRESS', arrivalTime:'11:05 AM', departureTime:'11:20 AM', platform:5, status:'ON_TIME', origin:'Kolhapur', destination:'Mumbai CST', trainType:'Express' },
  
  // CSMT
  { trainId:'m1', stationCode:'CSMT', number:'12102', name:'JNANESWARI SUPER DLX', arrivalTime:'10:15 AM', departureTime:'10:30 AM', platform:3, status:'DELAYED', delayInMinutes:20, origin:'Howrah', destination:'Mumbai CST', trainType:'Superfast' },
  { trainId:'m2', stationCode:'CSMT', number:'12002', name:'MUMBAI SHATABDI', arrivalTime:'06:00 AM', departureTime:'06:15 AM', platform:3, status:'ON_TIME', origin:'Pune', destination:'Mumbai CST', trainType:'Shatabdi' },
  { trainId:'m3', stationCode:'CSMT', number:'12951', name:'MUMBAI RAJDHANI', arrivalTime:'05:00 PM', departureTime:'05:15 PM', platform:2, status:'ON_TIME', origin:'New Delhi', destination:'Mumbai Central', trainType:'Rajdhani' },
  { trainId:'m4', stationCode:'CSMT', number:'12269', name:'DURONTO EXPRESS', arrivalTime:'08:45 PM', departureTime:'09:00 PM', platform:5, status:'ON_TIME', origin:'Howrah', destination:'Mumbai CST', trainType:'Duronto' },
  { trainId:'m5', stationCode:'CSMT', number:'11057', name:'AMRITSAR EXPRESS', arrivalTime:'07:10 AM', departureTime:'07:25 AM', platform:6, status:'DELAYED', delayInMinutes:10, origin:'Amritsar', destination:'Mumbai CST', trainType:'Express' },
  { trainId:'m6', stationCode:'CSMT', number:'12137', name:'PUNJAB MAIL', arrivalTime:'03:40 PM', departureTime:'03:55 PM', platform:7, status:'ON_TIME', origin:'Firozpur', destination:'Mumbai CST', trainType:'Mail' },
  { trainId:'m7', stationCode:'CSMT', number:'12627', name:'KARNATAKA EXPRESS', arrivalTime:'11:20 AM', departureTime:'11:35 AM', platform:4, status:'ON_TIME', origin:'Bengaluru', destination:'New Delhi', trainType:'Express' },
  { trainId:'m8', stationCode:'CSMT', number:'22221', name:'CSMT RAJDHANI', arrivalTime:'06:05 PM', departureTime:'06:20 PM', platform:1, status:'ON_TIME', origin:'New Delhi', destination:'Mumbai CST', trainType:'Rajdhani' },
  { trainId:'m9', stationCode:'CSMT', number:'12105', name:'VIDARBHA EXPRESS', arrivalTime:'08:15 AM', departureTime:'08:30 AM', platform:8, status:'ON_TIME', origin:'Gondia', destination:'Mumbai CST', trainType:'Express' },
  { trainId:'m10', stationCode:'CSMT', number:'12321', name:'HOWRAH MAIL', arrivalTime:'09:30 AM', departureTime:'09:45 AM', platform:10, status:'ON_TIME', origin:'Howrah', destination:'Mumbai CST', trainType:'Mail' },
  { trainId:'m11', stationCode:'CSMT', number:'11401', name:'NANDIGRAM EXP', arrivalTime:'04:30 PM', departureTime:'04:45 PM', platform:12, status:'ON_TIME', origin:'Nagpur', destination:'Mumbai CST', trainType:'Express' },
  { trainId:'m12', stationCode:'CSMT', number:'22105', name:'INDRAYANI EXP', arrivalTime:'05:40 AM', departureTime:'05:55 AM', platform:13, status:'ON_TIME', origin:'Pune', destination:'Mumbai CST', trainType:'Express' },

  // JALGAON
  { trainId:'jl1', stationCode:'JL', number:'12137', name:'PUNJAB MAIL', arrivalTime:'05:50 AM', departureTime:'05:55 AM', platform:1, status:'ON_TIME', origin:'Mumbai CST', destination:'Firozpur', trainType:'Mail' },
  { trainId:'jl2', stationCode:'JL', number:'11093', name:'MAHANAGARI EXPRESS', arrivalTime:'08:15 AM', departureTime:'08:20 AM', platform:2, status:'ON_TIME', origin:'Mumbai LTT', destination:'Allahabad', trainType:'Express' },
  { trainId:'jl3', stationCode:'JL', number:'12650', name:'YPR SAMPARK KRANTI', arrivalTime:'10:30 AM', departureTime:'10:35 AM', platform:1, status:'DELAYED', delayInMinutes:10, origin:'Bengaluru', destination:'New Delhi', trainType:'Superfast' },
  { trainId:'jl4', stationCode:'JL', number:'12721', name:'DAKSHIN EXPRESS', arrivalTime:'01:00 PM', departureTime:'01:05 PM', platform:3, status:'ON_TIME', origin:'Hyderabad', destination:'New Delhi', trainType:'Express' },
  { trainId:'jl5', stationCode:'JL', number:'11057', name:'AMRITSAR EXPRESS', arrivalTime:'03:40 PM', departureTime:'03:45 PM', platform:2, status:'ON_TIME', origin:'Mumbai CST', destination:'Amritsar', trainType:'Express' },
  { trainId:'jl6', stationCode:'JL', number:'12533', name:'PUSHPAK EXPRESS', arrivalTime:'06:20 PM', departureTime:'06:25 PM', platform:1, status:'ON_TIME', origin:'Mumbai LTT', destination:'Lucknow', trainType:'Express' },
  { trainId:'jl7', stationCode:'JL', number:'12139', name:'SEWAGRAM EXPRESS', arrivalTime:'09:50 PM', departureTime:'09:55 PM', platform:2, status:'ON_TIME', origin:'Mumbai CST', destination:'Nagpur', trainType:'Express' },
  { trainId:'jl8', stationCode:'JL', number:'12617', name:'MANGALA LDIP EXP', arrivalTime:'11:20 PM', departureTime:'11:25 PM', platform:1, status:'ON_TIME', origin:'Ernakulam', destination:'Hazrat Nizamuddin', trainType:'Superfast' },
  { trainId:'jl9', stationCode:'JL', number:'12834', name:'HWH ADI EXPRESS', arrivalTime:'07:45 AM', departureTime:'07:50 AM', platform:3, status:'ON_TIME', origin:'Howrah', destination:'Ahmedabad', trainType:'Express' },
  { trainId:'jl10', stationCode:'JL', number:'12105', name:'VIDARBHA EXPRESS', arrivalTime:'02:15 AM', departureTime:'02:20 AM', platform:1, status:'ON_TIME', origin:'Mumbai CST', destination:'Gondia', trainType:'Express' },
  { trainId:'jl11', stationCode:'JL', number:'12716', name:'SACHKHAND EXP', arrivalTime:'04:30 AM', departureTime:'04:35 AM', platform:2, status:'ON_TIME', origin:'Amritsar', destination:'Nanded', trainType:'Superfast' },

  // NAGPUR
  { trainId:'n1', stationCode:'NGP', number:'12160', name:'JABALPUR EXPRESS', arrivalTime:'09:15 PM', departureTime:'09:30 PM', platform:1, status:'ON_TIME', origin:'Mumbai CST', destination:'Jabalpur', trainType:'Express' },
  { trainId:'n2', stationCode:'NGP', number:'12655', name:'NAVJEEVAN EXPRESS', arrivalTime:'07:20 AM', departureTime:'07:35 AM', platform:6, status:'ON_TIME', origin:'Chennai', destination:'Ahmedabad', trainType:'Express' },
  { trainId:'n3', stationCode:'NGP', number:'12106', name:'VIDARBHA EXPRESS', arrivalTime:'04:30 PM', departureTime:'04:45 PM', platform:7, status:'ON_TIME', origin:'Mumbai CST', destination:'Gondia', trainType:'Express' },
  { trainId:'n4', stationCode:'NGP', number:'12810', name:'HOWRAH MAIL', arrivalTime:'10:00 AM', departureTime:'10:15 AM', platform:3, status:'DELAYED', delayInMinutes:10, origin:'Mumbai CST', destination:'Howrah', trainType:'Mail' },
  { trainId:'n5', stationCode:'NGP', number:'11039', name:'MAHARASHTRA EXPRESS', arrivalTime:'02:30 PM', departureTime:'02:45 PM', platform:2, status:'ON_TIME', origin:'Kolhapur', destination:'Gondia', trainType:'Express' },
  { trainId:'n6', stationCode:'NGP', number:'12870', name:'HOWRAH DURONTO', arrivalTime:'05:00 AM', departureTime:'05:10 AM', platform:4, status:'ON_TIME', origin:'Mumbai CST', destination:'Howrah', trainType:'Duronto' },
  { trainId:'n7', stationCode:'NGP', number:'12621', name:'TAMIL NADU EXP', arrivalTime:'08:00 AM', departureTime:'08:15 AM', platform:5, status:'ON_TIME', origin:'Chennai', destination:'New Delhi', trainType:'Express' },
  { trainId:'n8', stationCode:'NGP', number:'12289', name:'NAGPUR DURONTO', arrivalTime:'07:15 AM', departureTime:'07:30 AM', platform:1, status:'ON_TIME', origin:'Mumbai CST', destination:'Nagpur', trainType:'Duronto' },
  { trainId:'n9', stationCode:'NGP', number:'12433', name:'CHENNAI RAJDHANI', arrivalTime:'09:40 AM', departureTime:'09:50 AM', platform:2, status:'ON_TIME', origin:'Chennai', destination:'New Delhi', trainType:'Rajdhani' },
  { trainId:'n10', stationCode:'NGP', number:'12723', name:'TELANGANA EXP', arrivalTime:'12:30 PM', departureTime:'12:40 PM', platform:3, status:'ON_TIME', origin:'Hyderabad', destination:'New Delhi', trainType:'Express' },
  { trainId:'n11', stationCode:'NGP', number:'22691', name:'RAJDHANI EXP', arrivalTime:'02:15 PM', departureTime:'02:25 PM', platform:1, status:'ON_TIME', origin:'Bengaluru', destination:'Hazrat Nizamuddin', trainType:'Rajdhani' },

  // NK
  { trainId:'nk1', stationCode:'NK', number:'12109', name:'PANCHAVATI EXPRESS', arrivalTime:'06:15 AM', departureTime:'06:30 AM', platform:1, status:'ON_TIME', origin:'Mumbai CST', destination:'Manmad', trainType:'Express' },
  { trainId:'nk2', stationCode:'NK', number:'12137', name:'PUNJAB MAIL', arrivalTime:'10:15 AM', departureTime:'10:20 AM', platform:2, status:'ON_TIME', origin:'Mumbai CST', destination:'Firozpur', trainType:'Mail' },
  { trainId:'nk3', stationCode:'NK', number:'12139', name:'SEWAGRAM EXPRESS', arrivalTime:'06:45 PM', departureTime:'06:50 PM', platform:3, status:'ON_TIME', origin:'Mumbai CST', destination:'Nagpur', trainType:'Express' },
  { trainId:'nk4', stationCode:'NK', number:'12617', name:'MANGALA LDIP EXP', arrivalTime:'08:30 PM', departureTime:'08:35 PM', platform:1, status:'ON_TIME', origin:'Ernakulam', destination:'Hazrat Nizamuddin', trainType:'Superfast' },
  { trainId:'nk5', stationCode:'NK', number:'11093', name:'MAHANAGARI EXPRESS', arrivalTime:'04:30 AM', departureTime:'04:35 AM', platform:2, status:'ON_TIME', origin:'Mumbai LTT', destination:'Varanasi', trainType:'Express' },
  { trainId:'nk6', stationCode:'NK', number:'12117', name:'GODAVARI EXP', arrivalTime:'03:00 PM', departureTime:'03:15 PM', platform:1, status:'ON_TIME', origin:'Lokmanya Tilak T', destination:'Manmad', trainType:'Express' },

  // KYN
  { trainId:'kyn1', stationCode:'KYN', number:'12125', name:'PRAGATI EXPRESS', arrivalTime:'08:00 AM', departureTime:'08:10 AM', platform:2, status:'ON_TIME', origin:'Mumbai CST', destination:'Pune', trainType:'Express' },
  { trainId:'kyn2', stationCode:'KYN', number:'12123', name:'DECCAN QUEEN', arrivalTime:'06:10 AM', departureTime:'06:15 AM', platform:3, status:'ON_TIME', origin:'Mumbai CST', destination:'Pune', trainType:'Express' },
  { trainId:'kyn3', stationCode:'KYN', number:'11007', name:'DECCAN EXPRESS', arrivalTime:'07:45 AM', departureTime:'07:50 AM', platform:4, status:'ON_TIME', origin:'Mumbai CST', destination:'Pune', trainType:'Express' },
  { trainId:'kyn4', stationCode:'KYN', number:'12127', name:'INTERCITY EXP', arrivalTime:'07:15 AM', departureTime:'07:20 AM', platform:5, status:'ON_TIME', origin:'Mumbai CST', destination:'Pune', trainType:'Express' },
  { trainId:'kyn5', stationCode:'KYN', number:'11019', name:'KONARK EXPRESS', arrivalTime:'03:50 PM', departureTime:'03:55 PM', platform:6, status:'ON_TIME', origin:'Mumbai CST', destination:'Bhubaneswar', trainType:'Express' },
  { trainId:'kyn6', stationCode:'KYN', number:'12105', name:'VIDARBHA EXPRESS', arrivalTime:'07:45 PM', departureTime:'07:50 PM', platform:3, status:'ON_TIME', origin:'Mumbai CST', destination:'Gondia', trainType:'Express' },

  // HWH
  { trainId:'hw1', stationCode:'HWH', number:'12301', name:'HOWRAH RAJDHANI', arrivalTime:'07:55 AM', departureTime:'08:10 AM', platform:5, status:'ON_TIME', origin:'New Delhi', destination:'Howrah', trainType:'Rajdhani' },
  { trainId:'hw2', stationCode:'HWH', number:'12311', name:'NETAJI EXPRESS', arrivalTime:'08:30 AM', departureTime:'08:45 AM', platform:6, status:'ON_TIME', origin:'Howrah', destination:'Kalka', trainType:'Express' },
  { trainId:'hw3', stationCode:'HWH', number:'12810', name:'HOWRAH MAIL', arrivalTime:'05:45 AM', departureTime:'06:00 AM', platform:1, status:'ON_TIME', origin:'Mumbai CST', destination:'Howrah', trainType:'Mail' },
  { trainId:'hw4', stationCode:'HWH', number:'12322', name:'KOLKATA MAIL', arrivalTime:'07:15 AM', departureTime:'07:30 AM', platform:2, status:'ON_TIME', origin:'Mumbai CST', destination:'Howrah', trainType:'Mail' },
  { trainId:'hw5', stationCode:'HWH', number:'12102', name:'JNANESWARI EXP', arrivalTime:'06:10 PM', departureTime:'06:25 PM', platform:12, status:'ON_TIME', origin:'Howrah', destination:'Mumbai CST', trainType:'Superfast' },
  { trainId:'hw6', stationCode:'HWH', number:'12303', name:'POORVA EXPRESS', arrivalTime:'08:05 AM', departureTime:'08:20 AM', platform:9, status:'ON_TIME', origin:'Howrah', destination:'New Delhi', trainType:'Express' },

  // MAS
  { trainId:'mas1', stationCode:'MAS', number:'12615', name:'GRAND TRUNK EXP', arrivalTime:'06:15 AM', departureTime:'06:30 AM', platform:3, status:'ON_TIME', origin:'Chennai', destination:'New Delhi', trainType:'Express' },
  { trainId:'mas2', stationCode:'MAS', number:'12433', name:'CHENNAI RAJDHANI', arrivalTime:'06:10 AM', departureTime:'06:25 AM', platform:1, status:'ON_TIME', origin:'Chennai', destination:'New Delhi', trainType:'Rajdhani' },
  { trainId:'mas3', stationCode:'MAS', number:'12621', name:'TAMIL NADU EXP', arrivalTime:'10:00 PM', departureTime:'10:15 PM', platform:2, status:'ON_TIME', origin:'Chennai', destination:'New Delhi', trainType:'Express' },
  { trainId:'mas4', stationCode:'MAS', number:'12656', name:'NAVJEEVAN EXP', arrivalTime:'10:10 AM', departureTime:'10:25 AM', platform:4, status:'ON_TIME', origin:'Chennai', destination:'Ahmedabad', trainType:'Express' },
  { trainId:'mas5', stationCode:'MAS', number:'12007', name:'MYSURU SHATABDI', arrivalTime:'06:00 AM', departureTime:'06:15 AM', platform:7, status:'ON_TIME', origin:'Chennai', destination:'Mysuru', trainType:'Shatabdi' },
  { trainId:'mas6', stationCode:'MAS', number:'12601', name:'MANGALURU MAIL', arrivalTime:'08:15 PM', departureTime:'08:30 PM', platform:5, status:'ON_TIME', origin:'Chennai', destination:'Mangaluru', trainType:'Mail' },

  // SBC
  { trainId:'sbc1', stationCode:'SBC', number:'12627', name:'KARNATAKA EXPRESS', arrivalTime:'07:15 AM', departureTime:'07:30 AM', platform:5, status:'ON_TIME', origin:'Bengaluru', destination:'New Delhi', trainType:'Express' },
  { trainId:'sbc2', stationCode:'SBC', number:'22691', name:'RAJDHANI EXPRESS', arrivalTime:'08:00 PM', departureTime:'08:15 PM', platform:1, status:'ON_TIME', origin:'Bengaluru', destination:'Hazrat Nizamuddin', trainType:'Rajdhani' },
  { trainId:'sbc3', stationCode:'SBC', number:'12007', name:'SHATABDI EXPRESS', arrivalTime:'10:40 AM', departureTime:'10:55 AM', platform:2, status:'ON_TIME', origin:'Chennai', destination:'Mysuru', trainType:'Shatabdi' },
  { trainId:'sbc4', stationCode:'SBC', number:'16525', name:'CAPE SBC EXPRES', arrivalTime:'06:10 AM', departureTime:'06:25 AM', platform:4, status:'ON_TIME', origin:'Kanniyakumari', destination:'Bengaluru', trainType:'Express' },
  { trainId:'sbc5', stationCode:'SBC', number:'12657', name:'CHENNAI MAIL', arrivalTime:'09:15 PM', departureTime:'09:30 PM', platform:3, status:'ON_TIME', origin:'Chennai', destination:'Bengaluru', trainType:'Mail' },
  { trainId:'sbc6', stationCode:'SBC', number:'11301', name:'UDYAN EXPRESS', arrivalTime:'08:10 AM', departureTime:'08:25 AM', platform:1, status:'ON_TIME', origin:'Mumbai CST', destination:'Bengaluru', trainType:'Express' },

  // NEW DELHI
  { trainId:'d1', stationCode:'NDLS', number:'12952', name:'MUMBAI RAJDHANI', arrivalTime:'08:32 AM', departureTime:'08:45 AM', platform:2, status:'ON_TIME', origin:'Mumbai Central', destination:'New Delhi', trainType:'Rajdhani' },
  { trainId:'d2', stationCode:'NDLS', number:'12002', name:'BHOPAL SHATABDI', arrivalTime:'06:00 AM', departureTime:'06:15 AM', platform:3, status:'ON_TIME', origin:'Bhopal', destination:'New Delhi', trainType:'Shatabdi' },
  { trainId:'d3', stationCode:'NDLS', number:'12302', name:'HOWRAH RAJDHANI', arrivalTime:'09:55 AM', departureTime:'10:10 AM', platform:2, status:'ON_TIME', origin:'Howrah', destination:'New Delhi', trainType:'Rajdhani' },
  { trainId:'d4', stationCode:'NDLS', number:'12560', name:'SHIV GANGA EXP', arrivalTime:'07:10 AM', departureTime:'07:25 AM', platform:5, status:'DELAYED', delayInMinutes:25, origin:'Varanasi', destination:'New Delhi', trainType:'Express' },
  { trainId:'d5', stationCode:'NDLS', number:'12628', name:'KARNATAKA EXP', arrivalTime:'06:30 AM', departureTime:'06:45 AM', platform:9, status:'ON_TIME', origin:'Bengaluru', destination:'New Delhi', trainType:'Express' },
  { trainId:'d6', stationCode:'NDLS', number:'12910', name:'GARIB RATH', arrivalTime:'11:15 AM', departureTime:'11:30 AM', platform:7, status:'ON_TIME', origin:'Bandra', destination:'New Delhi', trainType:'Garib Rath' },
  { trainId:'d7', stationCode:'NDLS', number:'12222', name:'PUNE DURONTO', arrivalTime:'03:30 PM', departureTime:'03:45 PM', platform:6, status:'ON_TIME', origin:'Pune', destination:'New Delhi', trainType:'Duronto' },
  { trainId:'d8', stationCode:'NDLS', number:'12453', name:'RAJDHANI EXPRESS', arrivalTime:'08:15 PM', departureTime:'08:30 PM', platform:1, status:'ON_TIME', origin:'Ranchi', destination:'New Delhi', trainType:'Rajdhani' },
  { trainId:'d9', stationCode:'NDLS', number:'12423', name:'DIBRUGARH RAJ', arrivalTime:'10:30 AM', departureTime:'10:45 AM', platform:12, status:'ON_TIME', origin:'Dibrugarh', destination:'New Delhi', trainType:'Rajdhani' },
  { trainId:'d10', stationCode:'NDLS', number:'12301', name:'HOWRAH RAJDHANI', arrivalTime:'04:50 PM', departureTime:'05:05 PM', platform:11, status:'ON_TIME', origin:'New Delhi', destination:'Howrah', trainType:'Rajdhani' },
  { trainId:'d11', stationCode:'NDLS', number:'12011', name:'KALKA SHATABDI', arrivalTime:'07:40 AM', departureTime:'07:55 AM', platform:1, status:'ON_TIME', origin:'New Delhi', destination:'Kalka', trainType:'Shatabdi' },
  { trainId:'d12', stationCode:'NDLS', number:'12433', name:'CHENNAI RAJDHANI', arrivalTime:'06:10 AM', departureTime:'06:25 AM', platform:3, status:'ON_TIME', origin:'Chennai', destination:'New Delhi', trainType:'Rajdhani' },
  // BHOPAL
  { trainId:'bpl1', stationCode:'BPL', number:'12001', name:'SHATABDI EXPRESS', arrivalTime:'02:40 PM', departureTime:'02:50 PM', platform:1, status:'ON_TIME', origin:'New Delhi', destination:'Habibganj', trainType:'Shatabdi' },
  { trainId:'bpl2', stationCode:'BPL', number:'12137', name:'PUNJAB MAIL', arrivalTime:'09:45 AM', departureTime:'09:55 AM', platform:2, status:'ON_TIME', origin:'Mumbai CST', destination:'Firozpur', trainType:'Mail' },
  // AHMEDABAD
  { trainId:'adi1', stationCode:'ADI', number:'12901', name:'GUJARAT MAIL', arrivalTime:'06:00 AM', departureTime:'06:15 AM', platform:1, status:'ON_TIME', origin:'Mumbai Central', destination:'Ahmedabad', trainType:'Mail' },
  { trainId:'adi2', stationCode:'ADI', number:'12009', name:'SHATABDI EXPRESS', arrivalTime:'01:30 PM', departureTime:'01:45 PM', platform:2, status:'ON_TIME', origin:'Mumbai Central', destination:'Ahmedabad', trainType:'Shatabdi' },
  // JAIPUR
  { trainId:'jp1', stationCode:'JP', number:'12957', name:'SWARNA JAYANTI RAJ', arrivalTime:'02:30 AM', departureTime:'02:40 AM', platform:1, status:'ON_TIME', origin:'Ahmedabad', destination:'New Delhi', trainType:'Rajdhani' },
  { trainId:'jp2', stationCode:'JP', number:'12404', name:'JP PRAYAGRAJ EXP', arrivalTime:'03:00 PM', departureTime:'03:15 PM', platform:2, status:'ON_TIME', origin:'Jaipur', destination:'Prayagraj', trainType:'Express' },
];


// ─── USERS ────────────────────────────────────────────────────────────────────
const USERS = [
  { name: 'Admin User', email: 'admin@railnavi.com', password: 'admin123', role: 'ADMIN' },
  { name: 'Station Authority', email: 'authority@railnavi.com', password: 'auth123', role: 'AUTHORITY' },
  { name: 'Test Passenger', email: 'passenger@railnavi.com', password: 'pass123', role: 'PASSENGER' },
];

// ─── SEED FUNCTION ────────────────────────────────────────────────────────────
async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Station.deleteMany({});
    await Train.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Add IDs to facilities and stations if missing
    const processedStations = STATIONS.map((s, idx) => ({
      ...s,
      stationId: s.stationId || `s${idx + 1}`,
      id: s.id || s.stationId || `s${idx + 1}`,
      platforms: s.platforms.map(p => ({
        ...p,
        facilities: p.facilities.map((f, fidx) => ({
          ...f,
          id: f.id || `f_${s.code}_${p.number}_${fidx + 1}`
        }))
      }))
    }));

    // Insert stations
    await Station.insertMany(processedStations);
    console.log(`🏢 Inserted ${processedStations.length} stations`);

    // Insert trains
    await Train.insertMany(TRAINS);
    console.log(`🚂 Inserted ${TRAINS.length} trains`);

    // Insert users (password hashing via pre-save hook)
    for (const u of USERS) {
      await new User(u).save();
    }
    console.log(`👤 Inserted ${USERS.length} users`);

    console.log('\n✨ Database seeded successfully!');
    console.log('Demo Login:');
    console.log('  Admin:     admin@railnavi.com / admin123');
    console.log('  Authority: authority@railnavi.com / auth123');
    console.log('  Passenger: passenger@railnavi.com / pass123');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
