
import { Station, Train } from '../types';

/**
 * Generates a CSV report for a station and its trains.
 * @param station The station object
 * @param trains List of trains at this station
 */
export const generateStationReport = (station: Station, trains: Train[]) => {
  if (!station) return;

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `RailNavi_Report_${station.code}_${timestamp}.csv`;

  // --- CSV Header ---
  let csvContent = `RailNavi Station Report: ${station.name} (${station.code})\n`;
  csvContent += `Generated at: ${new Date().toLocaleString()}\n\n`;

  // --- Station Overview ---
  csvContent += `STATION DETAILS\n`;
  csvContent += `Name,Code,City,Latitude,Longitude,Platforms\n`;
  csvContent += `"${station.name}","${station.code}","${station.city}",${station.coordinates.lat},${station.coordinates.lng},${station.platforms.length}\n\n`;

  // --- Platforms & Facilities ---
  csvContent += `PLATFORM FACILITIES\n`;
  csvContent += `Platform,Facility Name,Type,Location Details\n`;
  station.platforms.forEach(p => {
    if (p.facilities.length === 0) {
      csvContent += `${p.number},No facilities defined,,\n`;
    } else {
      p.facilities.forEach(f => {
        csvContent += `${p.number},"${f.name}","${f.type}","${f.locationDetails || ''}"\n`;
      });
    }
  });
  csvContent += `\n`;

  // --- Live Trains ---
  csvContent += `LIVE TRAIN STATUS\n`;
  csvContent += `Train No,Train Name,Arrival,Departure,Platform,Status,Delay (mins)\n`;
  trains.forEach(t => {
    csvContent += `"${t.number}","${t.name}","${t.arrivalTime}","${t.departureTime}",${t.platform},"${t.status}",${t.delayInMinutes || 0}\n`;
  });

  // --- Trigger Download ---
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
