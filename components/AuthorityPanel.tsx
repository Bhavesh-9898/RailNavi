import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Edit2, Trash2, Save, Layout as LayoutIcon, X, Check, Loader2, MapPin } from 'lucide-react';
import { generateStationReport } from '../services/reportService';
import { updateStation } from '../services/dataService';
import { Station, ServiceType, Facility, Train } from '../types';

interface AuthorityPanelProps {
  user: { stationId?: string };
  stations: Station[];
  setStations: React.Dispatch<React.SetStateAction<Station[]>>;
  trains: Train[];
}

const AuthorityPanel: React.FC<AuthorityPanelProps> = ({ user, stations, setStations, trains }) => {
  const { t } = useTranslation();
  
  const handleGenerateReport = () => {
    if (station) {
      generateStationReport(station, trains.filter(t => t.stationCode === station.code));
    }
  };
  
  // Find the station this authority is assigned to
  const station = stations.find(s => s.id === user.stationId);
  
  const [editingFacilityId, setEditingFacilityId] = useState<string | null>(null);
  const [facEditForm, setFacEditForm] = useState<Partial<Facility>>({});
  const [editingPlatformNum, setEditingPlatformNum] = useState<number | null>(null);
  const [platformEditForm, setPlatformEditForm] = useState<Partial<Platform>>({});
  const [isSaving, setIsSaving] = useState(false);

  if (!station) {
    return (
      <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-[2.5rem] border border-gray-200 dark:border-slate-800 shadow-2xl">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-4">No Station Assigned</h2>
        <p className="text-gray-500 dark:text-slate-400 font-medium">Please contact the administrator to assign you to a station.</p>
      </div>
    );
  }

  const handleAddPlatform = async () => {
    if (station) {
      const newPlatformNumber = station.platforms.length > 0 ? Math.max(...station.platforms.map(p => p.number)) + 1 : 1;
      const newPlatform: Platform = { 
        number: newPlatformNumber, 
        name: `Platform ${newPlatformNumber}`,
        coordinates: {
          lat: station.coordinates.lat,
          lng: station.coordinates.lng
        },
        facilities: [] 
      };
      const updatedPlatforms = [...station.platforms, newPlatform];
      
      setIsSaving(true);
      const updated = await updateStation(station.code, { platforms: updatedPlatforms });
      if (updated) {
        setStations(prev => prev.map(s => s.id === station.id ? updated : s));
      }
      setIsSaving(false);
    }
  };

  const handleDeletePlatform = async (platformNum: number) => {
    const updatedPlatforms = station.platforms.filter(p => p.number !== platformNum);
    
    setIsSaving(true);
    const updated = await updateStation(station.code, { platforms: updatedPlatforms });
    if (updated) {
      setStations(prev => prev.map(s => s.id === station.id ? updated : s));
    }
    setIsSaving(false);
  };

  const handleAddFacility = async (platformNum: number) => {
    const newFacId = `f_new_${Date.now()}`;
    const newFac: Facility = {
      id: newFacId,
      name: 'New Facility',
      type: ServiceType.OTHER,
      platform: platformNum,
      locationDetails: '',
      coordinates: {
        lat: station.coordinates.lat + (Math.random() - 0.5) * 0.002,
        lng: station.coordinates.lng + (Math.random() - 0.5) * 0.002,
      }
    };
    
    const updatedPlatforms = station.platforms.map(p => {
      if (p.number === platformNum) {
        return { ...p, facilities: [...p.facilities, newFac] };
      }
      return p;
    });

    setIsSaving(true);
    const updated = await updateStation(station.code, { platforms: updatedPlatforms });
    if (updated) {
      setStations(prev => prev.map(s => s.id === station.id ? updated : s));
      setEditingFacilityId(newFacId);
      setFacEditForm(newFac);
    }
    setIsSaving(false);
  };

  const saveFacilityEdit = async (platformNum: number) => {
    if (editingFacilityId && facEditForm) {
      const updatedPlatforms = station.platforms.map(p => {
        if (p.number === platformNum) {
          const updatedFacs = p.facilities.map(f => 
            f.id === editingFacilityId ? { ...f, ...facEditForm } as Facility : f
          );
          return { ...p, facilities: updatedFacs };
        }
        return p;
      });
      
      setIsSaving(true);
      const updated = await updateStation(station.code, { platforms: updatedPlatforms });
      if (updated) {
        setStations(prev => prev.map(s => s.id === station.id ? updated : s));
      }
      setIsSaving(false);
    }
    setEditingFacilityId(null);
  };

  const savePlatformEdit = async () => {
    if (editingPlatformNum !== null && platformEditForm && station) {
      const updatedPlatforms = station.platforms.map(p => 
        p.number === editingPlatformNum ? { ...p, ...platformEditForm } : p
      );
      
      setIsSaving(true);
      const updated = await updateStation(station.code, { platforms: updatedPlatforms });
      if (updated) {
        setStations(prev => prev.map(s => s.id === station.id ? updated : s));
      }
      setIsSaving(false);
    }
    setEditingPlatformNum(null);
  };

  const handleDeleteFacility = async (platformNum: number, facilityId: string) => {
    const updatedPlatforms = station.platforms.map(p => {
      if (p.number === platformNum) {
        return { ...p, facilities: p.facilities.filter(f => f.id !== facilityId) };
      }
      return p;
    });
    
    setIsSaving(true);
    const updated = await updateStation(station.code, { platforms: updatedPlatforms });
    if (updated) {
      setStations(prev => prev.map(s => s.id === station.id ? updated : s));
    }
    setIsSaving(false);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-4">
            Station Authority Portal <span className="bg-emerald-500/10 text-emerald-500 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-500/20">{station.name}</span>
          </h1>
          <p className="text-gray-500 dark:text-slate-400 mt-2 font-medium">Manage station facilities and passenger amenities</p>
        </div>
        <button 
          onClick={handleGenerateReport}
          className="flex items-center gap-3 bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-300 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 dark:hover:bg-slate-800 transition-all border border-gray-200 dark:border-slate-800 shadow-sm"
        >
          <LayoutIcon size={18} /> {t('dashboard.generate_report')}
        </button>
      </div>

      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-[2.5rem] border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="p-8 border-b border-gray-200 dark:border-slate-800 flex justify-between items-center bg-gray-50/50 dark:bg-slate-950/20">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-black text-gray-900 dark:text-white flex items-center gap-3">
              <LayoutIcon size={20} className="text-emerald-500" /> Facility Inventory
            </h2>
            <button 
              onClick={handleAddPlatform}
              disabled={isSaving}
              className="flex items-center gap-2 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all disabled:opacity-50"
            >
              <Plus size={14} /> Add Platform
            </button>
          </div>
          {isSaving && (
            <div className="flex items-center gap-2 text-blue-500 font-bold text-xs">
              <Loader2 size={16} className="animate-spin" />
              Syncing...
            </div>
          )}
        </div>
        
        <div className="p-8 space-y-8 max-h-[700px] overflow-y-auto custom-scrollbar">
          {station.platforms.length === 0 ? (
            <div className="text-center py-20 text-gray-500 dark:text-slate-500 font-bold uppercase tracking-widest text-sm bg-gray-50 dark:bg-slate-950/30 rounded-3xl border border-dashed border-gray-300 dark:border-slate-800">
              No Platforms Defined for this Station
            </div>
          ) : (
            station.platforms.sort((a, b) => a.number - b.number).map((platform, i) => (
              <div key={i} className="bg-white dark:bg-slate-950/50 border border-gray-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="bg-gray-100 dark:bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-gray-200 dark:border-slate-800">
                  {editingPlatformNum === platform.number ? (
                    <div className="flex flex-1 items-center gap-4">
                      <input 
                        type="text" 
                        value={platformEditForm.name || ''} 
                        onChange={e => setPlatformEditForm(p => ({ ...p, name: e.target.value }))} 
                        className="px-4 py-2 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-bold w-48"
                      />
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-blue-500 shrink-0" />
                        <input 
                          type="number" step="any"
                          value={platformEditForm.coordinates?.lat || ''} 
                          onChange={e => setPlatformEditForm(p => ({ ...p, coordinates: { lat: parseFloat(e.target.value) || 0, lng: p.coordinates?.lng || 0 } }))} 
                          placeholder="Lat"
                          className="px-4 py-2 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-bold w-24"
                        />
                        <input 
                          type="number" step="any"
                          value={platformEditForm.coordinates?.lng || ''} 
                          onChange={e => setPlatformEditForm(p => ({ ...p, coordinates: { lat: p.coordinates?.lat || 0, lng: parseFloat(e.target.value) || 0 } }))} 
                          placeholder="Lng"
                          className="px-4 py-2 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-bold w-24"
                        />
                      </div>
                      <button onClick={savePlatformEdit} className="bg-emerald-500 text-white p-2 rounded-lg hover:bg-emerald-600 transition-all"><Check size={14} /></button>
                      <button onClick={() => setEditingPlatformNum(null)} className="bg-gray-200 dark:bg-slate-800 text-gray-500 p-2 rounded-lg hover:bg-gray-300 transition-all"><X size={14} /></button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                          <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center text-[10px]">P</div>
                          {platform.name || `Platform ${platform.number}`}
                        </h3>
                        {platform.coordinates && (
                          <p className="text-[9px] text-blue-500 font-bold mt-0.5 flex items-center gap-1">
                            <MapPin size={10} /> {platform.coordinates.lat.toFixed(4)}, {platform.coordinates.lng.toFixed(4)}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingPlatformNum(platform.number); setPlatformEditForm(platform); }} className="p-2 text-gray-400 hover:text-blue-500 bg-white dark:bg-slate-950 rounded-xl border border-gray-200 dark:border-slate-800 transition-all">
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleAddFacility(platform.number)} 
                          disabled={isSaving}
                          className="flex items-center gap-2 bg-white dark:bg-slate-950 text-blue-600 dark:text-blue-400 font-bold text-[10px] px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-800 hover:bg-gray-50 hover:border-blue-500/50 transition-all uppercase tracking-wide disabled:opacity-50"
                        >
                          <Plus size={14} /> Add Facility
                        </button>
                        <button 
                          onClick={() => handleDeletePlatform(platform.number)} 
                          disabled={isSaving}
                          className="p-2 text-gray-400 hover:text-rose-500 bg-white dark:bg-slate-950 rounded-xl border border-gray-200 dark:border-slate-800 hover:border-rose-500/50 transition-all disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
                <div className="p-6">
                  {platform.facilities.length === 0 ? (
                    <p className="text-xs text-center text-gray-400 dark:text-slate-600 font-bold uppercase tracking-wider py-8">No Facilities defined on this platform</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {platform.facilities.map(facility => (
                        editingFacilityId === facility.id ? (
                          <div key={facility.id} className="border-2 border-emerald-500 rounded-2xl p-5 bg-emerald-50/50 dark:bg-slate-900 ring-4 ring-emerald-500/10 animate-in zoom-in-95 duration-300">
                            <div className="flex justify-between items-center mb-4">
                              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Edit Details</span>
                              <div className="flex gap-2">
                                <button onClick={() => saveFacilityEdit(platform.number)} className="bg-emerald-500 text-white p-2 rounded-lg shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all"><Check size={14} /></button>
                                <button onClick={() => setEditingFacilityId(null)} className="bg-gray-200 dark:bg-slate-800 text-gray-500 p-2 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-700 transition-all"><X size={14} /></button>
                              </div>
                            </div>
                            <div className="space-y-3">
                              <input 
                                type="text" 
                                value={facEditForm.name || ''} 
                                onChange={e => setFacEditForm(p => ({ ...p, name: e.target.value }))} 
                                placeholder="Facility Name" 
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all" 
                              />
                              <select 
                                value={facEditForm.type || ServiceType.OTHER} 
                                onChange={e => setFacEditForm(p => ({ ...p, type: e.target.value as ServiceType }))} 
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                              >
                                {Object.values(ServiceType).map(t => <option key={t} value={t}>{t}</option>)}
                              </select>
                              <input 
                                type="text" 
                                value={facEditForm.locationDetails || ''} 
                                onChange={e => setFacEditForm(p => ({ ...p, locationDetails: e.target.value }))} 
                                placeholder="Specific Location Details" 
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all" 
                              />
                              <div className="flex items-center gap-2">
                                <MapPin size={14} className="text-blue-500 shrink-0" />
                                <input 
                                  type="number" step="any"
                                  value={facEditForm.coordinates?.lat || ''} 
                                  onChange={e => setFacEditForm(p => ({ ...p, coordinates: { lat: parseFloat(e.target.value) || 0, lng: p.coordinates?.lng || 0 } }))} 
                                  placeholder="Latitude" 
                                  className="w-1/2 px-4 py-2.5 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all" 
                                />
                                <input 
                                  type="number" step="any"
                                  value={facEditForm.coordinates?.lng || ''} 
                                  onChange={e => setFacEditForm(p => ({ ...p, coordinates: { lat: p.coordinates?.lat || 0, lng: parseFloat(e.target.value) || 0 } }))} 
                                  placeholder="Longitude" 
                                  className="w-1/2 px-4 py-2.5 bg-white dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all" 
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div key={facility.id} className="border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-emerald-500/50 hover:bg-emerald-50/10 dark:hover:bg-emerald-950/10 transition-all group bg-white dark:bg-slate-950/30">
                            <div>
                              <div className="flex justify-between items-start mb-2">
                                <p className="font-black text-sm text-gray-900 dark:text-gray-100">{facility.name}</p>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                                  <button onClick={() => { setEditingFacilityId(facility.id); setFacEditForm(facility); }} className="p-2 text-gray-400 hover:text-blue-500 bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm"><Edit2 size={12} /></button>
                                  <button onClick={() => handleDeleteFacility(platform.number, facility.id)} className="p-2 text-gray-400 hover:text-rose-500 bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm"><Trash2 size={12} /></button>
                                </div>
                              </div>
                              <span className="inline-block px-2.5 py-1 bg-emerald-500/10 text-emerald-500 text-[9px] font-black uppercase tracking-widest rounded-lg border border-emerald-500/20 mb-3">
                                {facility.type}
                              </span>
                              <p className="text-xs text-gray-500 dark:text-slate-400 font-medium leading-relaxed">{facility.locationDetails || 'No location details provided'}</p>
                              {facility.coordinates && (
                                <p className="text-[10px] text-blue-500 font-bold mt-1.5 flex items-center gap-1"><MapPin size={10} />{facility.coordinates.lat.toFixed(4)}, {facility.coordinates.lng.toFixed(4)}</p>
                              )}
                            </div>
                          </div>
                        )
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthorityPanel;
