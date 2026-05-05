import trainsData from './trains.json';

// Mapping specifically using trains available in the local database (trains.json)
const CITY_TRAIN_MAPPING: Record<string, string[]> = {
  "Mumbai": ["22656", "22654", "11058", "12138", "12432", "12450", "12472", "12484", "12618", "12904", "12908", "12910", "12926", "12954", "22414", "12264", "12218", "12215", "12952", "12248", "22222", "22210", "22918"],
  "Delhi": ["22656", "22654", "11058", "12138", "12432", "12450", "12472", "12484", "22660", "12618", "12904", "12908", "12910", "12926", "12954", "22414", "12264", "12218", "12215", "12952", "12494", "12248", "12284", "22950", "12172", "01492", "22222", "22452", "22210", "22918", "22634", "22544"],
  "Nagpur": ["12138"], // Common crossover
  "Pune": ["12264", "01492"],
  "Nashik": ["12138"],
  "Kalyan": ["12138", "11058"],
  "Jalgaon": ["12138", "11058"],
  "Bhusaval": ["12138", "11058"],
  "Manmad": ["12138", "11058"],
  "Akola": ["12138"],
  "Kolkata": ["12102"], // Not in local db yet, will show as empty
  "Chennai": ["12655"], // Not in local db yet, will show as empty
  "Jaipur": ["12952"],
  "Ahmedabad": ["12655", "12843", "12952", "22452", "22210", "22950", "12472", "12484", "22660", "12618"],
  "Bengaluru": ["11301"] // Not in local db yet
};

export const fetchLiveStation = async (stationCode: string) => {
  // Return mock success for local db mode
  return { success: true, data: { status: 'Live' } };
};

export const fetchTrainSchedule = async (trainNumber: string) => {
  // Since we only have summary data, we can't show real-time full route from JSON alone
  // But we return mock success with empty route to avoid crashes
  return { success: true, data: [] };
};

const fetchTrainDetails = async (trainNumber: string | number) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const train = trainsData.find(t => t.trainNo === String(trainNumber));
  if (train) {
    return { 
      success: true, 
      data: train.data 
    };
  }
  return { success: false, error: 'Train not found in local database' };
};

export const fetchTrainsForCity = async (city: string) => {
  const trainNumbers = CITY_TRAIN_MAPPING[city] || [];
  if (trainNumbers.length === 0) return [];

  const results = [];
  for (const no of trainNumbers) {
    const res = await fetchTrainDetails(no);
    if (res && res.success) {
      results.push(res);
    }
  }
  return results;
};
