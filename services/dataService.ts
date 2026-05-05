/**
 * dataService.ts
 * Unified data layer for RailNavi:
 * 1. Tries MongoDB API (http://localhost:4000/api)
 * 2. Falls back to localStorage (persisted admin edits)
 * 3. Final fallback: static mockData
 */

import { Station, Train, User } from '../types';
import { MOCK_STATIONS, MOCK_TRAINS_BY_CITY, MOCK_USERS } from '../mockData';

const API_BASE = 'http://localhost:4000/api';
const LS_STATIONS_KEY = 'railnavi_stations';
const LS_TRAINS_KEY   = 'railnavi_trains';
const LS_TOKEN_KEY    = 'railnavi_token';
const LS_USER_KEY     = 'railnavi_user';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const lsGet = <T>(key: string): T | null => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : null; }
  catch { return null; }
};

const lsSet = <T>(key: string, value: T) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota exceeded */ }
};

/** Convert MongoDB station doc → frontend Station type */
const mapMongoStation = (doc: any): Station => ({
  id: doc.stationId || doc._id || doc.id,
  name: doc.name,
  code: doc.code,
  city: doc.city,
  coordinates: doc.coordinates,
  platforms: (doc.platforms || []).map((p: any) => ({
    number: p.number,
    name: p.name || `Platform ${p.number}`,
    ...(p.coordinates?.lat && p.coordinates?.lng ? { coordinates: { lat: p.coordinates.lat, lng: p.coordinates.lng } } : {}),
    facilities: (p.facilities || []).map((f: any, i: number) => ({
      id: f.id || `${doc.code}_p${p.number}_f${i}`,
      name: f.name,
      type: f.type,
      platform: f.platform ?? p.number,
      locationDetails: f.locationDetails || '',
      ...(f.coordinates?.lat && f.coordinates?.lng ? { coordinates: { lat: f.coordinates.lat, lng: f.coordinates.lng } } : {}),
    })),
  })),
  entryPoints: doc.entryPoints || [],
  exitPoints: doc.exitPoints || [],
});

/** Convert MongoDB train doc → frontend Train type */
const mapMongoTrain = (doc: any): Train => ({
  id: doc.trainId,
  number: doc.number,
  name: doc.name,
  arrivalTime: doc.arrivalTime,
  departureTime: doc.departureTime,
  platform: doc.platform,
  status: doc.status,
  delayInMinutes: doc.delayInMinutes,
  stationCode: doc.stationCode,
});

// ─── Fetch Stations ───────────────────────────────────────────────────────────
export const fetchStations = async (): Promise<Station[]> => {
  // 1. Try MongoDB API
  try {
    const res = await fetch(`${API_BASE}/stations`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const docs = await res.json();
      const stations: Station[] = docs.map(mapMongoStation);
      lsSet(LS_STATIONS_KEY, stations); // cache to localStorage
      console.log('[dataService] Stations loaded from MongoDB');
      return stations;
    }
  } catch { /* API unavailable */ }

  // 2. localStorage cache (includes admin edits)
  const cached = lsGet<Station[]>(LS_STATIONS_KEY);
  if (cached && cached.length > 0) {
    console.log('[dataService] Stations loaded from localStorage');
    return cached;
  }

  // 3. Static mock data
  console.log('[dataService] Stations loaded from mock data');
  return MOCK_STATIONS;
};

// ─── Fetch Trains by Station ──────────────────────────────────────────────────
export const fetchTrainsByStation = async (stationCode: string, city: string): Promise<Train[]> => {
  // 1. Try MongoDB API
  try {
    const res = await fetch(`${API_BASE}/trains?stationCode=${stationCode}`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const docs = await res.json();
      if (docs.length > 0) {
        const trains: Train[] = docs.map(mapMongoTrain);
        const all = lsGet<Record<string, Train[]>>(LS_TRAINS_KEY) || {};
        all[stationCode] = trains;
        lsSet(LS_TRAINS_KEY, all);
        console.log(`[dataService] Trains for ${stationCode} loaded from MongoDB`);
        return trains;
      }
    }
  } catch { /* API unavailable */ }

  // 2. localStorage cache
  const allCached = lsGet<Record<string, Train[]>>(LS_TRAINS_KEY);
  if (allCached?.[stationCode]) {
    console.log(`[dataService] Trains for ${stationCode} loaded from localStorage`);
    return allCached[stationCode];
  }

  // 3. Mock data by city
  const mockTrains = MOCK_TRAINS_BY_CITY[city] || [];
  console.log(`[dataService] Trains for ${stationCode} loaded from mock data`);
  return mockTrains;
};

// ─── Save station edits back to localStorage (and optionally API) ─────────────
export const saveStations = (stations: Station[]) => {
  lsSet(LS_STATIONS_KEY, stations);
};

// --- NEW CRUD API METHODS ---

const getAuthHeaders = () => {
  const token = localStorage.getItem(LS_TOKEN_KEY);
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const createStation = async (stationData: any): Promise<Station | null> => {
  try {
    const res = await fetch(`${API_BASE}/stations`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(stationData),
    });
    return res.ok ? mapMongoStation(await res.json()) : null;
  } catch (err) { return null; }
};

export const updateStation = async (code: string, stationData: any): Promise<Station | null> => {
  try {
    const res = await fetch(`${API_BASE}/stations/${code}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(stationData),
    });
    return res.ok ? mapMongoStation(await res.json()) : null;
  } catch (err) { return null; }
};

export const deleteStation = async (code: string): Promise<boolean> => {
  try {
    const res = await fetch(`${API_BASE}/stations/${code}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch (err) { return false; }
};

export const createTrain = async (trainData: any): Promise<Train | null> => {
  try {
    const res = await fetch(`${API_BASE}/trains`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(trainData),
    });
    return res.ok ? mapMongoTrain(await res.json()) : null;
  } catch (err) { return null; }
};

export const updateTrain = async (trainId: string, trainData: any): Promise<Train | null> => {
  try {
    const res = await fetch(`${API_BASE}/trains/${trainId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(trainData),
    });
    return res.ok ? mapMongoTrain(await res.json()) : null;
  } catch (err) { return null; }
};

export const deleteTrain = async (trainId: string): Promise<boolean> => {
  try {
    const res = await fetch(`${API_BASE}/trains/${trainId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch (err) { return false; }
};

// --- USER MANAGEMENT ---

export const fetchUsers = async (): Promise<User[]> => {
  try {
    const res = await fetch(`${API_BASE}/auth/users`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const users = await res.json();
      return users.map((u: any) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        stationId: u.stationId
      }));
    }
    return [];
  } catch (err) { return []; }
};

export const createUser = async (userData: any): Promise<User | null> => {
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(userData),
    });
    if (res.ok) {
      const data = await res.json();
      const u = data.user;
      return {
        id: u.id || u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        stationId: u.stationId
      };
    }
  } catch (err) { return null; }
  return null;
};

export const deleteUser = async (userId: string): Promise<boolean> => {
  try {
    const res = await fetch(`${API_BASE}/auth/users/${userId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch (err) { return false; }
};


// ─── Auth ─────────────────────────────────────────────────────────────────────
export const login = async (email: string, password: string): Promise<User | null> => {
  // 1. Try MongoDB API
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    
    if (res.ok) {
      const data = await res.json();
      if (data.token) localStorage.setItem(LS_TOKEN_KEY, data.token);
      const u = data.user;
      const mappedUser: User = {
        id: u.id || u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        stationId: u.stationId
      };
      lsSet(LS_USER_KEY, mappedUser);
      console.log('[dataService] Login successful via API, role:', mappedUser.role);
      return mappedUser;
    }
  } catch (err) {
    console.warn('[dataService] API Login failed:', err);
  }

  // 2. Fallback to mock data for demo purposes
  try {
    const mockUser = MOCK_USERS.find(u => 
      u.email.toLowerCase().trim() === email.toLowerCase().trim() && 
      u.password === password
    );
    
    if (mockUser) {
      const { password: _, ...userWithoutPassword } = mockUser;
      lsSet(LS_USER_KEY, userWithoutPassword);
      console.log('[dataService] Login successful via Mock Data');
      return userWithoutPassword as User;
    }
  } catch (err) {
    console.error('[dataService] Mock login fallback failed:', err);
  }

  return null;
};

export const register = async (name: string, email: string, password: string): Promise<User | null> => {
  // 1. Try MongoDB API
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    
    if (res.ok) {
      const data = await res.json();
      if (data.token) localStorage.setItem(LS_TOKEN_KEY, data.token);
      if (data.user) lsSet(LS_USER_KEY, data.user);
      console.log('[dataService] Registration successful via API');
      return data.user;
    }
  } catch (err) {
    console.warn('[dataService] API Registration failed:', err);
  }

  // 2. Fallback to mock behavior for demo
  const newUser: User = {
    id: Math.random().toString(36).substr(2, 9),
    name,
    email,
    role: 'PASSENGER'
  };
  lsSet(LS_USER_KEY, newUser);
  console.log('[dataService] Registration successful via Mock Fallback');
  return newUser;
};

export const logout = () => {
  localStorage.removeItem(LS_TOKEN_KEY);
  localStorage.removeItem(LS_USER_KEY);
};

export const getStoredUser = (): User | null => {
  return lsGet<User>(LS_USER_KEY);
};

export const syncStationsToCloud = async (stations: Station[]): Promise<boolean> => {
  const token = localStorage.getItem(LS_TOKEN_KEY);
  if (!token) return false;

  try {
    for (const station of stations) {
      // Map back to MongoDB format
      const body = {
        name: station.name,
        code: station.code,
        city: station.city,
        coordinates: station.coordinates,
        platforms: station.platforms.map(p => ({
          number: p.number,
          facilities: p.facilities.map(f => ({
            name: f.name,
            type: f.type,
            platform: f.platform,
            locationDetails: f.locationDetails || '',
          }))
        })),
        entryPoints: station.entryPoints,
        exitPoints: station.exitPoints,
      };

      await fetch(`${API_BASE}/stations/${station.code}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body),
      });
    }
    return true;
  } catch (err) {
    console.error('[dataService] Sync failed:', err);
    return false;
  }
};


