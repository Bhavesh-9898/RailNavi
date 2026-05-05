
import { Station, Train, User, ServiceType } from './types';

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Admin User', role: 'ADMIN', email: 'admin@railnavi.com', password: 'admin123' },
  { id: '2', name: 'John Doe', role: 'PASSENGER', email: 'passenger@railnavi.com', password: 'pass123' },
  { id: '3', name: 'Pune Authority', role: 'STATION_AUTHORITY', email: 'pune@railnavi.com', password: 'pune123', stationId: 's1' },
];

export const MOCK_STATIONS: Station[] = [
  {
    id: 's1',
    name: 'Pune Junction',
    code: 'PUNE',
    city: 'Pune',
    coordinates: { lat: 18.5289, lng: 73.8744 },
    platforms: [
      {
        number: 1,
        facilities: [
          { id: 'p1f1', name: 'Comesum Food Plaza', type: ServiceType.FOOD, platform: 1, locationDetails: 'Main Entrance Side' },
          { id: 'p1f2', name: 'Executive Waiting Lounge', type: ServiceType.WAITING, platform: 1, locationDetails: 'Near Clock Tower' },
          { id: 'p1f3', name: 'SBI ATM', type: ServiceType.ATM, platform: 1, locationDetails: 'Beside Ticket Window' },
          { id: 'p1f4', name: 'Drinking Water', type: ServiceType.RESTROOM, platform: 1, locationDetails: 'Every 50m' }
        ]
      },
      {
        number: 2,
        facilities: [
          { id: 'p2f1', name: 'Amul Parlour', type: ServiceType.FOOD, platform: 2, locationDetails: 'Middle of Platform' },
          { id: 'p2f2', name: 'General Restroom', type: ServiceType.RESTROOM, platform: 2, locationDetails: 'End of Platform (Mumbai side)' },
          { id: 'p2f3', name: 'Book Stall', type: ServiceType.SHOP, platform: 2, locationDetails: 'Near Overbridge' }
        ]
      },
      {
        number: 3,
        facilities: [
          { id: 'p3f1', name: 'Medical Room', type: ServiceType.MEDICAL, platform: 3, locationDetails: 'Near Station Master Office' },
          { id: 'p3f2', name: 'Tea Stall', type: ServiceType.FOOD, platform: 3, locationDetails: 'Daund End' }
        ]
      },
      {
        number: 4,
        facilities: [
          { id: 'p4f1', name: 'Waiting Hall', type: ServiceType.WAITING, platform: 4, locationDetails: 'Center' },
          { id: 'p4f2', name: 'Water Cooler', type: ServiceType.RESTROOM, platform: 4, locationDetails: 'Near Stairs' }
        ]
      },
      {
        number: 5,
        facilities: [
          { id: 'p5f1', name: 'Snack Bar', type: ServiceType.FOOD, platform: 5, locationDetails: 'Mumbai End' }
        ]
      },
      {
        number: 6,
        facilities: [
          { id: 'p6f1', name: 'Parcel Office', type: ServiceType.OTHER, platform: 6, locationDetails: 'Rear Entrance' }
        ]
      }
    ],
    entryPoints: ['Main Gate (HH Agakhan Rd)', 'Second Entry (Raja Bahadur Mill Rd)'],
    exitPoints: ['Main Gate', 'Second Entry']
  },
  {
    id: 's2',
    name: 'Chhatrapati Shivaji Maharaj Terminus',
    code: 'CSMT',
    city: 'Mumbai',
    coordinates: { lat: 18.9400, lng: 72.8353 },
    platforms: Array.from({ length: 18 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { id: `px${i}f1`, name: 'Digital Display', type: ServiceType.OTHER, platform: i + 1, locationDetails: 'Center' },
        { id: `px${i}f2`, name: 'Water Vending', type: ServiceType.RESTROOM, platform: i + 1, locationDetails: 'Near Stairs' },
        ...(i === 0 ? [
          { id: 'c1f1', name: 'Heritage Gallery', type: ServiceType.WAITING, platform: 1, locationDetails: 'Main Concourse' },
          { id: 'c1f2', name: 'Emergency Medical Center', type: ServiceType.MEDICAL, platform: 1, locationDetails: 'Platform 1 Start' }
        ] : [])
      ]
    })),
    entryPoints: ['Main Terminal Entrance', 'P D\'Mello Road Entry'],
    exitPoints: ['Fort Side Exit', 'P D\'Mello Exit']
  },
  {
    id: 's3',
    name: 'Jalgaon Junction',
    code: 'JL',
    city: 'Jalgaon',
    coordinates: { lat: 21.0183, lng: 75.5631 },
    platforms: [
      {
        number: 1,
        facilities: [
          { id: 'j1f1', name: 'Jalgaon Refreshment Room', type: ServiceType.FOOD, platform: 1, locationDetails: 'Near Main Entrance' },
          { id: 'j1f2', name: 'Ticket Counter', type: ServiceType.TICKET, platform: 1, locationDetails: 'Entry Hall' },
          { id: 'j1f3', name: 'Cloak Room', type: ServiceType.OTHER, platform: 1, locationDetails: 'Far Left' }
        ]
      },
      {
        number: 2,
        facilities: [
          { id: 'j2f1', name: 'Fruit Stall', type: ServiceType.FOOD, platform: 2, locationDetails: 'Center' }
        ]
      },
      {
        number: 3,
        facilities: [
          { id: 'j3f1', name: 'Waiting Hall', type: ServiceType.WAITING, platform: 3, locationDetails: 'Center of Platform' },
          { id: 'j3f2', name: 'Help Desk', type: ServiceType.OTHER, platform: 3, locationDetails: 'Stairs Base' }
        ]
      },
      {
        number: 4,
        facilities: [
          { id: 'j4f1', name: 'Water Cooler', type: ServiceType.RESTROOM, platform: 4, locationDetails: 'End' }
        ]
      }
    ],
    entryPoints: ['Main Gate (Station Rd)', 'North Side Entry'],
    exitPoints: ['Main Gate', 'North Side Exit']
  },
  {
    id: 's4',
    name: 'Nagpur Junction',
    code: 'NGP',
    city: 'Nagpur',
    coordinates: { lat: 21.1522, lng: 79.0887 },
    platforms: Array.from({ length: 8 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { id: `n${i}f1`, name: 'Haldirams Outlet', type: ServiceType.FOOD, platform: i + 1, locationDetails: 'Center' },
        { id: `n${i}f2`, name: 'Orange City Stall', type: ServiceType.SHOP, platform: i + 1, locationDetails: 'Near Bridge' }
      ]
    })),
    entryPoints: ['Main West Gate', 'East Gate (Santra Market)'],
    exitPoints: ['Main West Gate', 'East Gate']
  },
  {
    id: 's5',
    name: 'Nashik Road',
    code: 'NK',
    city: 'Nashik',
    coordinates: { lat: 19.9472, lng: 73.8422 },
    platforms: [
      { number: 1, facilities: [{ id: 'nk1f1', name: 'VIP Lounge', type: ServiceType.WAITING, platform: 1, locationDetails: 'Entry' }] },
      { number: 2, facilities: [{ id: 'nk2f1', name: 'Book Store', type: ServiceType.SHOP, platform: 2, locationDetails: 'Mid' }] },
      { number: 3, facilities: [{ id: 'nk3f1', name: 'Tea Stall', type: ServiceType.FOOD, platform: 3, locationDetails: 'Mid' }] },
      { number: 4, facilities: [{ id: 'nk4f1', name: 'Water Tap', type: ServiceType.RESTROOM, platform: 4, locationDetails: 'End' }] }
    ],
    entryPoints: ['Main Road Entry'],
    exitPoints: ['Main Road Exit']
  },
  {
    id: 's6',
    name: 'Solapur Junction',
    code: 'SUR',
    city: 'Solapur',
    coordinates: { lat: 17.6639, lng: 75.8931 },
    platforms: [
      { number: 1, facilities: [{ id: 'su1f1', name: 'Siddheshwar Canteen', type: ServiceType.FOOD, platform: 1, locationDetails: 'Entry' }] },
      { number: 2, facilities: [{ id: 'su2f1', name: 'Waiting Room', type: ServiceType.WAITING, platform: 2, locationDetails: 'Mid' }] },
      { number: 3, facilities: [{ id: 'su3f1', name: 'Dairy Stall', type: ServiceType.FOOD, platform: 3, locationDetails: 'End' }] }
    ],
    entryPoints: ['Main Entrance'],
    exitPoints: ['Main Exit']
  },
  {
    id: 's7',
    name: 'Bhusaval Junction',
    code: 'BSL',
    city: 'Bhusaval',
    coordinates: { lat: 21.0472, lng: 75.7886 },
    platforms: Array.from({ length: 8 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { id: `bsl${i}f1`, name: 'Rail Neer Stand', type: ServiceType.FOOD, platform: i + 1, locationDetails: 'Center' },
        { id: `bsl${i}f2`, name: 'Waiting Hall', type: ServiceType.WAITING, platform: i + 1, locationDetails: 'Near Stairs' }
      ]
    })),
    entryPoints: ['Main City Side'],
    exitPoints: ['Main City Side']
  },
  {
    id: 's8',
    name: 'Manmad Junction',
    code: 'MMR',
    city: 'Manmad',
    coordinates: { lat: 20.2497, lng: 74.4383 },
    platforms: Array.from({ length: 6 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { id: `mmr${i}f1`, name: 'Food Plaza', type: ServiceType.FOOD, platform: i + 1, locationDetails: 'Near Bridge' }
      ]
    })),
    entryPoints: ['Main Gate'],
    exitPoints: ['Main Gate']
  },
  {
    id: 's9',
    name: 'Kalyan Junction',
    code: 'KYN',
    city: 'Kalyan',
    coordinates: { lat: 19.2352, lng: 73.1305 },
    platforms: Array.from({ length: 7 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { id: `kyn${i}f1`, name: 'Suburban Ticketing', type: ServiceType.TICKET, platform: i + 1, locationDetails: 'Entry' },
        { id: `kyn${i}f2`, name: 'Vada Pav Stall', type: ServiceType.FOOD, platform: i + 1, locationDetails: 'Mid Platform' }
      ]
    })),
    entryPoints: ['West Entrance', 'East Entrance'],
    exitPoints: ['West Exit', 'East Exit']
  },
  {
    id: 's10',
    name: 'Akola Junction',
    code: 'AK',
    city: 'Akola',
    coordinates: { lat: 20.7072, lng: 77.0029 },
    platforms: [
      { number: 1, facilities: [{ id: 'ak1f1', name: 'Waiting Room', type: ServiceType.WAITING, platform: 1, locationDetails: 'Main Building' }] },
      { number: 2, facilities: [{ id: 'ak2f1', name: 'Tea Stall', type: ServiceType.FOOD, platform: 2, locationDetails: 'Center' }] }
    ],
    entryPoints: ['Main Gate'],
    exitPoints: ['Main Gate']
  },
  {
    id: 's11',
    name: 'New Delhi Railway Station',
    code: 'NDLS',
    city: 'Delhi',
    coordinates: { lat: 28.6415, lng: 77.2197 },
    platforms: Array.from({ length: 16 }, (_, i) => ({
      number: i + 1,
      facilities: [
        { id: `nd${i}f1`, name: 'IRCTC Food Plaza', type: ServiceType.FOOD, platform: i + 1, locationDetails: 'Main Entrance' }
      ]
    })),
    entryPoints: ['Ajmeri Gate Side', 'Paharganj Side'],
    exitPoints: ['Ajmeri Gate', 'Paharganj']
  },
  {
    id: 's12',
    name: 'Howrah Junction',
    code: 'HWH',
    city: 'Kolkata',
    coordinates: { lat: 22.5837, lng: 88.3415 },
    platforms: Array.from({ length: 23 }, (_, i) => ({
      number: i + 1,
      facilities: [{ id: `hw${i}f1`, name: 'Food Plaza', type: ServiceType.FOOD, platform: i + 1, locationDetails: 'Center' }]
    })),
    entryPoints: ['Main Entrance'],
    exitPoints: ['Main Exit']
  },
  {
    id: 's13',
    name: 'Chennai Central',
    code: 'MAS',
    city: 'Chennai',
    coordinates: { lat: 13.0827, lng: 80.2707 },
    platforms: Array.from({ length: 11 }, (_, i) => ({
      number: i + 1,
      facilities: [{ id: `mas${i}f1`, name: 'Medical Center', type: ServiceType.MEDICAL, platform: i + 1, locationDetails: 'Platform Start' }]
    })),
    entryPoints: ['Main Gate'],
    exitPoints: ['Main Gate']
  },
  {
    id: 's14',
    name: 'Jaipur Junction',
    code: 'JP',
    city: 'Jaipur',
    coordinates: { lat: 26.9197, lng: 75.7878 },
    platforms: Array.from({ length: 7 }, (_, i) => ({
      number: i + 1,
      facilities: [{ id: `jp${i}f1`, name: 'Pink City Cafe', type: ServiceType.FOOD, platform: i + 1, locationDetails: 'Mid' }]
    })),
    entryPoints: ['Gate 1', 'Gate 2'],
    exitPoints: ['Gate 1', 'Gate 2']
  },
  {
    id: 's15',
    name: 'Ahmedabad Junction',
    code: 'ADI',
    city: 'Ahmedabad',
    coordinates: { lat: 23.0269, lng: 72.5950 },
    platforms: Array.from({ length: 12 }, (_, i) => ({
      number: i + 1,
      facilities: [{ id: `adi${i}f1`, name: 'Amul Outlet', type: ServiceType.FOOD, platform: i + 1, locationDetails: 'Center' }]
    })),
    entryPoints: ['Kalupur Side', 'Saraspur Side'],
    exitPoints: ['Kalupur', 'Saraspur']
  },
  {
    id: 's16',
    name: 'KSR Bengaluru',
    code: 'SBC',
    city: 'Bengaluru',
    coordinates: { lat: 12.9781, lng: 77.5694 },
    platforms: Array.from({ length: 10 }, (_, i) => ({
      number: i + 1,
      facilities: [{ id: `sbc${i}f1`, name: 'Nandini Milk Stall', type: ServiceType.FOOD, platform: i + 1, locationDetails: 'Center' }]
    })),
    entryPoints: ['City Station Side', 'Okalipuram Side'],
    exitPoints: ['City Side', 'Okalipuram Side']
  }
];

const generateMockTrains = (stationCode: string, count = 6): Train[] => {
  const trains: Train[] = [];

  for (let i = 0; i < count; i++) {
    const trainNum = 12000 + Math.floor(Math.random() * 1000);
    const isDelayed = Math.random() > 0.7;

    trains.push({
      id: `mock-${stationCode}-${trainNum}-${i}`,
      number: `${trainNum}`,
      name: `Express ${i + 1}`,
      arrivalTime: `${8 + i}:${Math.floor(Math.random() * 60).toString().padStart(2, "0")} AM`,
      departureTime: `${8 + i}:${Math.floor(Math.random() * 60).toString().padStart(2, "0")} AM`,
      platform: Math.ceil(Math.random() * 6),
      status: isDelayed ? 'DELAYED' : 'ON_TIME',
      delayInMinutes: isDelayed ? 10 : 0
    });
  }

  return trains;
};

export const MOCK_TRAINS_BY_CITY: Record<string, Train[]> = {
  "Pune": [
    { id: 'p1', number: '12123', name: 'DECCAN QUEEN', arrivalTime: '07:15 AM', departureTime: '07:35 AM', platform: (12123 % 10) + 1, status: 'ON_TIME' },
    { id: 'p2', number: '11008', name: 'DECCAN EXPRESS', arrivalTime: '03:15 PM', departureTime: '03:30 PM', platform: (11008 % 10) + 1, status: 'ON_TIME' },
    { id: 'p3', number: '12157', name: 'HUTATMA EXPRESS', arrivalTime: '06:00 PM', departureTime: '06:10 PM', platform: (12157 % 10) + 1, status: 'ON_TIME' }
  ],
  "Mumbai": [
    { id: 'm1', number: '12102', name: 'JNANESWARI EXP', arrivalTime: '10:15 AM', departureTime: '10:30 AM', platform: (12102 % 10) + 1, status: 'DELAYED', delayInMinutes: 20 },
    { id: 'm2', number: '12002', name: 'SHATABDI EXPRESS', arrivalTime: '06:00 AM', departureTime: '06:15 AM', platform: (12002 % 10) + 1, status: 'ON_TIME' },
    { id: 'm3', number: '12951', name: 'NDLS TEJAS RAJ', arrivalTime: '05:00 PM', departureTime: '05:15 PM', platform: (12951 % 10) + 1, status: 'ON_TIME' }
  ],
  "Delhi": [
    { id: 'd1', number: '12951', name: 'NDLS TEJAS RAJ', arrivalTime: '08:32 AM', departureTime: '08:45 AM', platform: (12951 % 10) + 1, status: 'ON_TIME' },
    { id: 'd2', number: '12002', name: 'SHATABDI EXPRESS', arrivalTime: '08:00 AM', departureTime: '08:15 AM', platform: (12002 % 10) + 1, status: 'ON_TIME' },
    { id: 'd3', number: '12301', name: 'HOWRAH RAJDHANI', arrivalTime: '09:55 AM', departureTime: '10:10 AM', platform: (12301 % 10) + 1, status: 'ON_TIME' }
  ],
  "Nagpur": [
    { id: 'n1', number: '12160', name: 'JABALPUR EXP', arrivalTime: '09:15 PM', departureTime: '09:30 PM', platform: (12160 % 10) + 1, status: 'ON_TIME' },
    { id: 'n2', number: '12655', name: 'NAVJEEVAN EXP', arrivalTime: '07:20 AM', departureTime: '07:35 AM', platform: (12655 % 10) + 1, status: 'ON_TIME' },
    { id: 'n3', number: '12106', name: 'VIDARBHA EXP', arrivalTime: '04:30 PM', departureTime: '04:45 PM', platform: (12106 % 10) + 1, status: 'ON_TIME' }
  ],
  "Nashik": generateMockTrains("NK"),
  "Kalyan": generateMockTrains("KYN"),
  "Jalgaon": generateMockTrains("JL"),
  "Solapur": generateMockTrains("SUR"),
  "Bhusaval": generateMockTrains("BSL"),
  "Manmad": generateMockTrains("MMR"),
  "Akola": generateMockTrains("AK"),
  "Kolkata": generateMockTrains("HWH"),
  "Chennai": generateMockTrains("MAS"),
  "Jaipur": generateMockTrains("JP"),
  "Ahmedabad": generateMockTrains("ADI"),
  "Bengaluru": generateMockTrains("SBC")
};

// Default generic fallback
export const MOCK_TRAINS: Train[] = [
  ...MOCK_TRAINS_BY_CITY["Pune"],
  ...MOCK_TRAINS_BY_CITY["Mumbai"]
];
