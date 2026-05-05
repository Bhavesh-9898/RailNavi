
import React, { useState, useEffect } from 'react';
import useLocalStorage from './hooks/useLocalStorage';
import { useTranslation } from 'react-i18next';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Locator from './components/Locator';
import Assistant from './components/Assistant';
import Schedule from './components/Schedule';
import AdminPanel from './components/AdminPanel';
import StationMap from './components/StationMap';
import Home from './components/Home';
import AuthorityPanel from './components/AuthorityPanel';
import { MOCK_USERS, MOCK_STATIONS, MOCK_TRAINS, MOCK_TRAINS_BY_CITY } from './mockData';
import { User, Station, Train } from './types';
import { Train as TrainIcon, Lock, Mail, ArrowRight, ShieldCheck, User as UserIcon } from 'lucide-react';
import { fetchLiveStation, fetchTrainsForCity } from './services/railApiService';
import { fetchStations, fetchTrainsByStation, saveStations, login, register, logout, getStoredUser } from './services/dataService';

const GUEST_USER: User = {
  id: 'guest',
  name: 'Guest Passenger',
  role: 'PASSENGER',
  email: 'guest@railnavi.com'
};

const CITY_KEYWORDS: Record<string, string[]> = {
  "Delhi": ["delhi", "nizamuddin", "ndls", "nzm", "rohilla"],
  "Mumbai": ["mumbai", "bandra", "cst", "csmt", "lokmanyatilak", "ltt", "central", "bct", "mmct", "bdts", "dadar"],
  "Nagpur": ["nagpur", "ngp"],
  "Pune": ["pune"],
  "Kolkata": ["kolkata", "howrah", "sealdah", "hwh", "sdah"],
  "Chennai": ["chennai", "central", "egmore", "mas"],
  "Jaipur": ["jaipur", "jp"],
  "Ahmedabad": ["ahmedabad", "adi"],
  "Bengaluru": ["bengaluru", "bangalore", "sbc", "ypr"]
};

const isStationMatch = (stationName: string | undefined, stationCode: string | undefined, city: string): boolean => {
  if (!stationName) return false;
  const nameLower = stationName.toLowerCase();
  const codeLower = (stationCode || "").toLowerCase();
  const cityLower = city.toLowerCase();
  
  // 1. Direct city name match
  if (nameLower.includes(cityLower)) return true;
  
  // 2. Keyword-based match
  const keywords = CITY_KEYWORDS[city] || [];
  return keywords.some(keyword => nameLower.includes(keyword) || codeLower.includes(keyword));
};

const parseTime = (timeStr: string): number => {
  if (!timeStr || timeStr === '--:--' || timeStr === 'First' || timeStr === 'Last') return Infinity;
  const match = timeStr.match(/(\d+)[:.](\d+)\s*(AM|PM)?/i);
  if (!match) return Infinity;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3]?.toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
};

const sortTrains = (trainList: Train[]) => {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  return [...trainList].sort((a, b) => {
    let diffA = parseTime(a.arrivalTime) - currentMinutes;
    if (diffA < 0) diffA += 24 * 60;
    
    let diffB = parseTime(b.arrivalTime) - currentMinutes;
    if (diffB < 0) diffB += 24 * 60;
    
    return diffA - diffB;
  });
};

const App: React.FC = () => {
  const [user, setUser] = useState<User>(GUEST_USER);
  const [stations, setStations] = useLocalStorage<Station[]>('railnavi_stations', []);
  const [trains, setTrains] = useState<Train[]>([]);
  const [activeStationId, setActiveStationId] = useState<string>('');

  // Initial Data Load
  useEffect(() => {
    const loadInitialData = async () => {
      const loadedStations = await fetchStations();
      setStations(loadedStations);
      if (loadedStations.length > 0) {
        setActiveStationId(loadedStations[0].id);
      }

      // Check for stored user session & restore view
      const storedUser = getStoredUser();
      if (storedUser && storedUser.id !== 'guest') {
        setUser(storedUser);
        if (storedUser.role === 'STATION_AUTHORITY') {
          setCurrentView('authority');
        } else if (storedUser.role === 'ADMIN') {
          setCurrentView('admin');
        } else {
          setCurrentView('dashboard');
        }
      }
    };
    loadInitialData();
  }, []);
  const [isLiveData, setIsLiveData] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Data is now handled exclusively by the city-based effect below

  // Derive activeStation from stations to ensure updates from AdminPanel reflect everywhere
  const activeStation = stations.find(s => s.id === activeStationId) || stations[0] || {
    id: 'placeholder',
    name: 'Loading Stations...',
    code: '...',
    city: '...',
    coordinates: { lat: 20, lng: 78 },
    platforms: [],
    entryPoints: [],
    exitPoints: []
  } as Station;

  const [currentView, setCurrentView] = useState('home');
  const [isDark, setIsDark] = useState(true);
  const [mapTarget, setMapTarget] = useState<{ lat: number, lng: number, name: string } | null>(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Fetch live trains when active station/city changes
  React.useEffect(() => {
    const loadLiveTrains = async () => {
      console.log(`[NETWORK] Starting fetch for city: ${activeStation.city}`);
      setIsLoading(true);
      setApiError(null);
      
      try {
        if (!activeStation.city) {
          setIsLoading(false);
          return;
        }
        
        // 1. Try Live API (external)
        try {
          const responseData = await fetchTrainsForCity(activeStation.city);
          if (responseData && responseData.length > 0) {
            console.log(`[NETWORK] SUCCESS: Received ${responseData.length} trains from external API`);
            
            const liveTrains: Train[] = responseData.map((apiResponse: any) => {
              const trainData = apiResponse.data;
              const trainNo = parseInt(trainData.train_no, 10);
              
              let arrivalTime = '--:--';
              let departureTime = '--:--';
              
              const isArrivalMatch = isStationMatch(trainData.to_stn_name, trainData.to_stn_code, activeStation.city) || trainData.to_stn_code === activeStation.code;
              const isDepartureMatch = isStationMatch(trainData.from_stn_name, trainData.from_stn_code, activeStation.city) || trainData.from_stn_code === activeStation.code;

              if (isArrivalMatch) {
                arrivalTime = trainData.to_time || '--:--';
                departureTime = 'Last'; 
              } 
              else if (isDepartureMatch) {
                arrivalTime = 'First';
                departureTime = trainData.from_time || '--:--';
              }
              else {
                arrivalTime = trainData.from_time || '--:--';
                departureTime = trainData.to_time || '--:--';
              }
              
              return {
                id: `api_${trainData.train_no}_${Date.now()}_${Math.random()}`,
                number: trainData.train_no || 'N/A',
                name: trainData.train_name || 'Unknown Train',
                arrivalTime: arrivalTime,
                departureTime: departureTime,
                platform: (trainNo % 10) + 1,
                status: 'ON_TIME',
                delayInMinutes: 0
              };
            });
            
            setTrains(sortTrains(liveTrains));
            setIsLiveData(true);
            setIsLoading(false);
            return; // Exit if external API succeeded
          }
        } catch (e) {
          console.warn("[NETWORK] External API failed, trying internal dataService.");
        }

        // 2. Try Internal dataService (MongoDB -> localStorage -> Mock)
        const localTrains = await fetchTrainsByStation(activeStation.code, activeStation.city);
        setTrains(sortTrains(localTrains));
        setIsLiveData(true);

      } catch (err: any) {
        const errorMsg = err.message || "Connection failed";
        console.error(`[NETWORK] ALL DATA SOURCES FAILED: ${errorMsg}.`);
        setApiError(errorMsg);
      } finally {
        setIsLoading(false);
        console.log(`[NETWORK] Fetch sequence completed for ${activeStation.city}`);
      }
    };

    loadLiveTrains();
    const intervalId = setInterval(loadLiveTrains, 60000);
    return () => clearInterval(intervalId);
  }, [activeStation.city, activeStation.code]);

  // Theme Toggle Effect
  React.useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const { t } = useTranslation();

  const toggleTheme = () => setIsDark(!isDark);

  const [isRegistering, setIsRegistering] = React.useState(false);
  const [registerName, setRegisterName]   = React.useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');

    try {
      const loggedInUser = await login(loginEmail, loginPassword);
      if (loggedInUser) {
        setUser(loggedInUser);
        if (loggedInUser.role === 'STATION_AUTHORITY') {
          setCurrentView('authority');
        } else {
          setCurrentView('dashboard');
        }
      } else {
        setLoginError('Invalid User ID or Password');
      }
    } catch (err) {
      setLoginError(err instanceof Error ? `Connection Error: ${err.message}` : 'Server connection failed');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');

    try {
      const newUser = await register(registerName, loginEmail, loginPassword);
      if (newUser) {
        setUser(newUser);
        if (newUser.role === 'STATION_AUTHORITY') {
          setCurrentView('authority');
        } else {
          setCurrentView('dashboard');
        }
      } else {
        setLoginError('Registration failed. Try again.');
      }
    } catch (err) {
      setLoginError('Server connection failed during registration');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    logout();
    setUser(GUEST_USER);
    setCurrentView('home');
    setLoginEmail('');
    setLoginPassword('');
    setRegisterName('');
    setIsRegistering(false);
  };

  const renderLoginView = () => (
    <div className="flex items-center justify-center py-10 sm:py-20 px-4 animate-in fade-in zoom-in-95 duration-700">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden p-8 sm:p-12 border border-gray-100 dark:border-slate-800 transition-all duration-500">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-600 p-4 rounded-3xl text-white mb-6 shadow-xl shadow-blue-600/20">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight text-center">
            {isRegistering ? 'Create Account' : t('common.login')}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-xs mt-3 text-center font-medium max-w-xs px-4">
            {isRegistering ? 'Join the next generation of rail travel intelligence' : t('common.restricted_access')}
          </p>
        </div>

        <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-6">
          {isRegistering && (
            <div>
              <label className="block text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-2 ml-1">Full Name</label>
              <div className="relative group">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={18} />
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 transition-all text-sm text-gray-900 dark:text-white font-bold placeholder-gray-400"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-2 ml-1">
              {isRegistering ? 'Email Address' : t('common.government_id')}
            </label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={18} />
              <input
                type="text"
                required
                placeholder={isRegistering ? "email@example.com" : "Enter ID"}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 transition-all text-sm text-gray-900 dark:text-white font-bold placeholder-gray-400"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-2 ml-1">
              {isRegistering ? 'Secure Password' : t('common.secure_pin')}
            </label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={18} />
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-blue-600/5 focus:border-blue-600 transition-all text-sm text-gray-900 dark:text-white font-bold placeholder-gray-400"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
          </div>

          {loginError && <p className="text-xs text-rose-500 font-bold text-center bg-rose-500/10 py-3 rounded-xl border border-rose-500/20 mb-4 animate-in shake duration-500">{loginError}</p>}

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-600/20 transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
          >
            {isLoggingIn ? t('common.verifying') : (isRegistering ? 'Create Account' : t('common.login'))}
            {!isLoggingIn && <ArrowRight size={16} />}
          </button>

          <div className="flex flex-col gap-4 mt-6">
            <button
              type="button"
              onClick={() => { setIsRegistering(!isRegistering); setLoginError(''); }}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline transition-all"
            >
              {isRegistering ? 'Already have an account? Sign In' : 'New Passenger? Create an Account'}
            </button>

            {!isRegistering && (
              <div className="p-4 bg-gray-50 dark:bg-slate-950/50 rounded-2xl border border-gray-100 dark:border-slate-800/50">
                <p className="text-[10px] text-gray-400 dark:text-slate-500 font-black uppercase tracking-widest mb-1">Sign In Tips</p>
                <p className="text-[10px] text-gray-500 dark:text-slate-400 font-medium">Use your registered email and password. Official accounts are pre-provisioned by the administration.</p>
              </div>
            )}
          </div>
        </form>

        <div className="mt-12 pt-8 border-t border-gray-100 dark:border-slate-800/50 text-center">
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest flex items-center justify-center gap-2">
            <ShieldCheck size={12} className="text-emerald-500" />
            {t('common.protected_by')}
          </p>
        </div>
      </div>
    </div>
  );

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard activeStation={activeStation} trains={trains} onNavigate={() => setCurrentView('map')} />;
      case 'locator': return (
          <Locator 
            activeStation={activeStation} 
            onSelectFacility={(f) => {
              if (f.coordinates) {
                setMapTarget({ lat: f.coordinates.lat, lng: f.coordinates.lng, name: f.name });
                setCurrentView('map');
              }
            }} 
          />
        );
      case 'navigation': return <Assistant activeStation={activeStation} />;
      case 'schedule': return <Schedule activeStation={activeStation} trains={trains} isLiveData={isLiveData} isLoading={isLoading} />;
      case 'map': return (
          <StationMap 
            station={activeStation} 
            mapTarget={mapTarget} 
            onClearTarget={() => setMapTarget(null)} 
            onSetTarget={(f) => {
              if (f.coordinates) {
                setMapTarget({ lat: f.coordinates.lat, lng: f.coordinates.lng, name: f.name });
              }
            }}
          />
        );
      case 'admin': return <AdminPanel stations={stations} setStations={setStations} trains={trains} setTrains={setTrains} />;
      case 'authority': return <AuthorityPanel user={user} stations={stations} setStations={setStations} trains={trains} />;
      case 'login': return renderLoginView();
      default: return <Dashboard activeStation={activeStation} trains={trains} onNavigate={() => setCurrentView('navigation')} />;
    }
  };

  if (currentView === 'home') {
    return (
      <Home
        onExplore={() => setCurrentView('dashboard')}
        onOpenAssistant={() => setCurrentView('navigation')}
        toggleTheme={toggleTheme}
        isDark={isDark}
      />
    );
  }

  return (
    <Layout
      user={user}
      stations={stations}
      activeStation={activeStation}
      onStationChange={(s) => setActiveStationId(s.id)}
      onLogout={handleLogout}
      currentView={currentView}
      onViewChange={setCurrentView}
      toggleTheme={toggleTheme}
      isDark={isDark}
    >
      {renderView()}
    </Layout>
  );
};

export default App;
