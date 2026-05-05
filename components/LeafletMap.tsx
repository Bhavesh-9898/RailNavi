/**
 * LeafletMap.tsx
 * Full interactive Leaflet map with:
 *  - Station marker (blue railway pin)
 *  - User location marker (pulsing dot) with accuracy circle
 *  - Distance badge showing how far the user is from the station
 *  - Driving route via OSRM
 *  - Expand/collapse toggle with proper tile invalidation
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Circle, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, Layers, LocateFixed, Loader2, Route as RouteIcon, X } from 'lucide-react';
import { Station } from '../types';

// Fix Leaflet's default icon path issue with bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom station icon (blue railway)
const stationIcon = L.divIcon({
  className: '',
  html: `<div style="
    background: linear-gradient(135deg, #2563eb, #1d4ed8);
    border: 3px solid white;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    width: 36px; height: 36px;
    box-shadow: 0 4px 20px rgba(37,99,235,0.6);
    display: flex; align-items: center; justify-content: center;
  "><span style="transform: rotate(45deg); font-size: 16px; display:block; text-align:center; line-height:30px;">🚉</span></div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -40],
});

// Custom user location icon (pulsing green dot)
const userIcon = L.divIcon({
  className: '',
  html: `<div style="position:relative; width:20px; height:20px;">
    <div style="
      position:absolute; inset:0;
      background: rgba(16,185,129,0.3);
      border-radius:50%;
      animation: leaflet-pulse 1.5s ease-out infinite;
    "></div>
    <div style="
      position:absolute; inset:4px;
      background:#10b981;
      border: 2px solid white;
      border-radius:50%;
      box-shadow: 0 2px 8px rgba(16,185,129,0.7);
    "></div>
  </div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -14],
});

const serviceEmojis: Record<string, string> = {
  'Food & Dining': '🍴',
  'Restroom': '🚻',
  'Ticket Counter': '🎫',
  'Medical Room': '🏥',
  'ATM': '🏧',
  'Cloakroom': '🧳',
  'Waiting Area': '🛋️',
  'Shops & Kiosks': '🛍️',
  'Information Desk': 'ℹ️',
  'Escalator': '🪜',
  'Elevator/Lift': '🛗',
  'Parking Area': '🅿️',
  'Security/Police': '👮',
  'Other Services': '✨',
};

/** Haversine formula – returns distance in kilometres */
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/** Helper: forces Leaflet to recalculate tiles after container resize */
function MapInvalidator({ trigger }: { trigger: any }) {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize({ animate: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [trigger, map]);
  return null;
}

/** Helper: re-centers/fits the map view */
function RecenterMap({ lat, lng, bounds }: { lat?: number; lng?: number; bounds?: L.LatLngBounds }) {
  const map = useMap();
  useEffect(() => {
    // Invalidate size first to make sure the container is measured correctly
    map.invalidateSize();
    if (bounds) {
      map.fitBounds(bounds, { padding: [60, 60], animate: true, maxZoom: 15 });
    } else if (lat !== undefined && lng !== undefined) {
      map.setView([lat, lng], 15, { animate: true });
    }
  }, [lat, lng, bounds, map]);
  return null;
}

interface LeafletMapProps {
  station: Station;
  mapTarget?: { lat: number, lng: number, name: string } | null;
}

interface UserLocation {
  lat: number;
  lng: number;
  accuracy: number;
}

const LeafletMap: React.FC<LeafletMapProps> = ({ station, mapTarget }) => {
  const [isExpanded, setIsExpanded]       = useState(false);
  const [userLoc, setUserLoc]             = useState<UserLocation | null>(null);
  const [locating, setLocating]           = useState(false);
  const [locError, setLocError]           = useState<string | null>(null);
  const [tileLayer, setTileLayer]         = useState<'street' | 'satellite'>('street');
  const [route, setRoute]                 = useState<[number, number][] | null>(null);
  const [routeInfo, setRouteInfo]         = useState<{ distance: number; duration: number } | null>(null);
  const [isRouting, setIsRouting]         = useState(false);
  const watchIdRef                        = useRef<number | null>(null);

  // Reset route when station changes
  useEffect(() => {
    setRoute(null);
    setRouteInfo(null);
  }, [station.code]);

  // Clean up watcher on unmount
  useEffect(() => () => {
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
  }, []);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) {
      setLocError('Geolocation not supported by this browser.');
      return;
    }
    setLocating(true);
    setLocError(null);

    // Clear existing watcher
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
        setLocating(false);
      },
      (err) => {
        setLocError(`Could not get location: ${err.message}`);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }, []);

  const getRoute = useCallback(async (targetCoord?: { lat: number, lng: number }) => {
    const dest = targetCoord || (mapTarget ? { lat: mapTarget.lat, lng: mapTarget.lng } : station.coordinates);
    if (!userLoc) {
      handleLocate();
      return;
    }

    setIsRouting(true);
    setLocError(null);
    try {
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${userLoc.lng},${userLoc.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`
      );
      const data = await response.json();

      if (data.code === 'Ok') {
        const r = data.routes[0];
        const coordinates: [number, number][] = r.geometry.coordinates.map(
          (coord: [number, number]) => [coord[1], coord[0]]
        );
        setRoute(coordinates);
        setRouteInfo({
          distance: r.distance / 1000,
          duration: r.duration / 60
        });
      } else {
        setLocError('Could not find a driving route.');
      }
    } catch (err) {
      setLocError('Routing service unavailable. Try again.');
    } finally {
      setIsRouting(false);
    }
  }, [userLoc, station.coordinates, mapTarget, handleLocate]);

  // Auto-trigger routing when mapTarget is set
  useEffect(() => {
    if (mapTarget && userLoc) {
      getRoute({ lat: mapTarget.lat, lng: mapTarget.lng });
    } else if (mapTarget && !userLoc && !locating) {
      handleLocate();
    }
  }, [mapTarget, userLoc, getRoute, handleLocate, locating]);

  const distance = userLoc
    ? haversineKm(userLoc.lat, userLoc.lng, station.coordinates.lat, station.coordinates.lng)
    : null;

  const tileSources = {
    street:    { url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', attr: '&copy; OpenStreetMap contributors' },
    satellite: { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attr: '&copy; Esri' },
  };

  // Build route bounds for fit
  const routeBounds = route ? L.latLngBounds(route) : undefined;

  return (
    <div className={`relative rounded-[2rem] overflow-hidden border border-gray-200 dark:border-slate-800 shadow-2xl transition-all duration-500 ${isExpanded ? 'h-[550px]' : 'h-[340px]'}`}>

      {/* Top-left info overlay */}
      <div className="absolute top-4 left-4 z-[500] flex flex-col gap-2">
        <div className="bg-white/90 dark:bg-slate-950/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 shadow-lg">
          <p className="text-[9px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">Live Feed</p>
          <p className="text-xs font-black text-gray-900 dark:text-white font-mono">
            {station.coordinates.lat.toFixed(4)}, {station.coordinates.lng.toFixed(4)}
          </p>
        </div>

        {/* Distance badge */}
        {distance !== null && !routeInfo && (
          <div className="bg-emerald-500 text-white px-4 py-2 rounded-xl shadow-lg shadow-emerald-500/30 animate-in fade-in slide-in-from-top-2 duration-500">
            <p className="text-[9px] font-bold uppercase tracking-widest opacity-80">You are</p>
            <p className="text-sm font-black">{formatDistance(distance)} from station</p>
          </div>
        )}

        {/* Route Info Badge */}
        {routeInfo && (
          <div className="bg-blue-600 text-white px-4 py-3 rounded-2xl shadow-xl shadow-blue-600/30 animate-in fade-in slide-in-from-left-4 duration-500 border border-blue-400/30 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <RouteIcon size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Fastest Route</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-lg font-black">{Math.round(routeInfo.duration)} min</p>
                  <p className="text-xs font-bold opacity-80">({routeInfo.distance.toFixed(1)} km)</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {locError && (
          <div className="bg-rose-500 text-white px-4 py-2 rounded-xl shadow-lg text-xs font-bold max-w-[200px]">
            {locError}
          </div>
        )}
      </div>

      {/* Top-right tile toggle */}
      <div className="absolute top-4 right-4 z-[500] flex gap-2">
        <button
          onClick={() => setTileLayer(t => t === 'street' ? 'satellite' : 'street')}
          className="bg-white/90 dark:bg-slate-950/90 backdrop-blur-md p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 shadow-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
          title="Toggle satellite/street view"
        >
          <Layers size={18} className="text-gray-700 dark:text-white" />
        </button>
        <button
          onClick={handleLocate}
          disabled={locating}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white p-2.5 rounded-xl shadow-lg shadow-emerald-500/30 transition-all"
          title="Find my location"
        >
          {locating
            ? <Loader2 size={18} className="animate-spin" />
            : <LocateFixed size={18} />
          }
        </button>
      </div>

      {/* Leaflet Map */}
      <MapContainer
        key={station.code}
        center={[station.coordinates.lat, station.coordinates.lng]}
        zoom={15}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
        attributionControl={true}
        whenReady={(map: any) => {
          // Force tile recalculation after mount
          setTimeout(() => map.target.invalidateSize(), 200);
          setTimeout(() => map.target.invalidateSize(), 600);
        }}
      >
        {/* Invalidate on expand/collapse */}
        <MapInvalidator trigger={isExpanded} />

        <RecenterMap 
          lat={route ? undefined : station.coordinates.lat} 
          lng={route ? undefined : station.coordinates.lng} 
          bounds={routeBounds ? routeBounds.pad(0.2) : undefined} 
        />

        <TileLayer url={tileSources[tileLayer].url} attribution={tileSources[tileLayer].attr} />

        {/* Station marker */}
        <Marker position={[station.coordinates.lat, station.coordinates.lng]} icon={stationIcon}>
          <Popup>
            <div className="font-sans">
              <p className="font-black text-base">{station.name}</p>
              <p className="text-xs text-gray-500">{station.code} · {station.city}</p>
              <p className="text-xs mt-1 text-gray-400">{station.platforms.length} platforms</p>
            </div>
          </Popup>
        </Marker>

        {/* User location marker + accuracy circle */}
        {userLoc && (
          <>
            <Marker position={[userLoc.lat, userLoc.lng]} icon={userIcon}>
              <Popup>
                <div className="font-sans">
                  <p className="font-black text-sm">📍 You are here</p>
                  {distance !== null && (
                    <p className="text-xs text-emerald-600 font-bold">{formatDistance(distance)} from {station.name}</p>
                  )}
                  <p className="text-[10px] text-gray-400 mt-1">Accuracy: ±{Math.round(userLoc.accuracy)}m</p>
                </div>
              </Popup>
            </Marker>
            <Circle
              center={[userLoc.lat, userLoc.lng]}
              radius={userLoc.accuracy}
              pathOptions={{ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.1, weight: 1 }}
            />
          </>
        )}

        {/* Platform markers */}
        {station.platforms.filter(p => p.coordinates?.lat && p.coordinates?.lng).map(p => (
          <Marker
            key={`p_${p.number}`}
            position={[p.coordinates!.lat, p.coordinates!.lng]}
            icon={L.divIcon({
              className: '',
              html: `<div style="
                background: linear-gradient(135deg, #2563eb, #1d4ed8);
                border: 2px solid white;
                border-radius: 50%;
                width: 26px; height: 26px;
                box-shadow: 0 2px 10px rgba(37,99,235,0.5);
                display: flex; align-items: center; justify-content: center;
                color: white; font-weight: 900; font-size: 12px;
              ">P${p.number}</div>`,
              iconSize: [26, 26],
              iconAnchor: [13, 13],
              popupAnchor: [0, -14],
            })}
          >
            <Popup>
              <div className="font-sans">
                <p className="font-black text-sm">{p.name || `Platform ${p.number}`}</p>
                <p className="text-[10px] text-blue-600 font-bold uppercase">Railway Platform</p>
                <p className="text-xs text-gray-500 mt-1">{p.facilities.length} Facilities</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Facility markers */}
        {station.platforms.flatMap(p => p.facilities).filter(f => f.coordinates?.lat && f.coordinates?.lng).map(f => (
          <Marker
            key={f.id}
            position={[f.coordinates!.lat, f.coordinates!.lng]}
            icon={L.divIcon({
              className: '',
              html: `<div style="
                background: linear-gradient(135deg, #10b981, #059669);
                border: 2px solid white;
                border-radius: 50%;
                width: 22px; height: 22px;
                box-shadow: 0 2px 10px rgba(16,185,129,0.5);
                display: flex; align-items: center; justify-content: center;
                font-size: 11px;
              ">${serviceEmojis[f.type] || '🏪'}</div>`,
              iconSize: [22, 22],
              iconAnchor: [11, 11],
              popupAnchor: [0, -14],
            })}
          >
            <Popup>
              <div className="font-sans">
                <p className="font-black text-sm">{f.name}</p>
                <p className="text-[10px] text-emerald-600 font-bold uppercase">{f.type}</p>
                <p className="text-xs text-gray-500 mt-1">Platform {f.platform}</p>
                {f.locationDetails && <p className="text-[10px] text-gray-400 mt-0.5">{f.locationDetails}</p>}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Route Polyline */}
        {route && (
          <Polyline 
            positions={route} 
            pathOptions={{ 
              color: '#3b82f6', 
              weight: 6, 
              opacity: 0.8,
              lineJoin: 'round',
              lineCap: 'round'
            }} 
          />
        )}
      </MapContainer>

      {/* Bottom controls */}
      <div className="absolute bottom-4 left-4 right-4 z-[500] flex justify-between items-end pointer-events-none">
        <div className="flex gap-2 pointer-events-auto">
          <button
            onClick={() => setIsExpanded(e => !e)}
            className="bg-white/90 dark:bg-slate-950/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 shadow-lg text-[10px] font-black uppercase tracking-wider text-gray-700 dark:text-white hover:bg-gray-100 transition-all"
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </button>
        </div>

        <div className="flex gap-2 pointer-events-auto">
          {route ? (
            <button
              onClick={() => { setRoute(null); setRouteInfo(null); }}
              className="bg-rose-500 hover:bg-rose-600 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-rose-600/30 flex items-center gap-2 transition-all"
            >
              <X size={14} /> Clear Route
            </button>
          ) : (
            <button
              onClick={() => getRoute()}
              disabled={isRouting}
              className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-600/30 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 disabled:opacity-70"
            >
              {isRouting ? <Loader2 size={14} className="animate-spin" /> : <RouteIcon size={14} />} 
              {isRouting ? 'Routing...' : 'Show Route'}
            </button>
          )}
          
          <button
            onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${station.coordinates.lat},${station.coordinates.lng}`, '_blank')}
            className="bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl transition-all flex items-center gap-2"
          >
            <Navigation size={14} /> External
          </button>
        </div>
      </div>

      <style>{`
        @keyframes leaflet-pulse {
          0%   { transform: scale(1);   opacity: 0.8; }
          100% { transform: scale(2.5); opacity: 0;   }
        }
      `}</style>
    </div>
  );
};

export default LeafletMap;
