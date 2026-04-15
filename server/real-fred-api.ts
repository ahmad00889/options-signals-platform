import axios from 'axios';

const FRED_API_KEY = process.env.FRED_API_KEY || '';
const FRED_API_BASE_URL = 'https://api.stlouisfed.org/fred';

export interface EconomicIndicator {
  date: string;
  value: number;
  indicator: string;
}

/**
 * جلب بيانات CPI (مؤشر أسعار المستهلك) من FRED
 */
export async function fetchCPI(): Promise<number> {
  try {
    if (!FRED_API_KEY) {
      console.warn('FRED_API_KEY is not configured. Using mock data.');
      return 3.2; // Mock value
    }

    const response = await axios.get(`${FRED_API_BASE_URL}/series/data`, {
      params: {
        series_id: 'CPIAUCSL', // Consumer Price Index for All Urban Consumers
        api_key: FRED_API_KEY,
        limit: 1,
        sort_order: 'desc'
      },
      timeout: 10000
    });

    const latestData = response.data.observations[0];
    return parseFloat(latestData.value);
  } catch (error) {
    console.error('Error fetching CPI from FRED:', error);
    return 3.2; // Mock fallback
  }
}

/**
 * جلب بيانات PPI (مؤشر أسعار المنتجين) من FRED
 */
export async function fetchPPI(): Promise<number> {
  try {
    if (!FRED_API_KEY) {
      console.warn('FRED_API_KEY is not configured. Using mock data.');
      return 3.5; // Mock value
    }

    const response = await axios.get(`${FRED_API_BASE_URL}/series/data`, {
      params: {
        series_id: 'PPIAUCSL', // Producer Price Index
        api_key: FRED_API_KEY,
        limit: 1,
        sort_order: 'desc'
      },
      timeout: 10000
    });

    const latestData = response.data.observations[0];
    return parseFloat(latestData.value);
  } catch (error) {
    console.error('Error fetching PPI from FRED:', error);
    return 3.5; // Mock fallback
  }
}

/**
 * جلب معدل الفائدة الفيدرالي من FRED
 */
export async function fetchFedRate(): Promise<number> {
  try {
    if (!FRED_API_KEY) {
      console.warn('FRED_API_KEY is not configured. Using mock data.');
      return 4.75; // Mock value
    }

    const response = await axios.get(`${FRED_API_BASE_URL}/series/data`, {
      params: {
        series_id: 'FEDFUNDS', // Effective Federal Funds Rate
        api_key: FRED_API_KEY,
        limit: 1,
        sort_order: 'desc'
      },
      timeout: 10000
    });

    const latestData = response.data.observations[0];
    return parseFloat(latestData.value);
  } catch (error) {
    console.error('Error fetching Fed Rate from FRED:', error);
    return 4.75; // Mock fallback
  }
}

/**
 * جلب معدل البطالة من FRED
 */
export async function fetchUnemploymentRate(): Promise<number> {
  try {
    if (!FRED_API_KEY) {
      console.warn('FRED_API_KEY is not configured. Using mock data.');
      return 3.8; // Mock value
    }

    const response = await axios.get(`${FRED_API_BASE_URL}/series/data`, {
      params: {
        series_id: 'UNRATE', // Unemployment Rate
        api_key: FRED_API_KEY,
        limit: 1,
        sort_order: 'desc'
      },
      timeout: 10000
    });

    const latestData = response.data.observations[0];
    return parseFloat(latestData.value);
  } catch (error) {
    console.error('Error fetching Unemployment Rate from FRED:', error);
    return 3.8; // Mock fallback
  }
}

/**
 * جلب معدل النمو الاقتصادي (GDP) من FRED
 */
export async function fetchGDPGrowth(): Promise<number> {
  try {
    if (!FRED_API_KEY) {
      console.warn('FRED_API_KEY is not configured. Using mock data.');
      return 2.5; // Mock value
    }

    const response = await axios.get(`${FRED_API_BASE_URL}/series/data`, {
      params: {
        series_id: 'A191RL1Q225SBEA', // Real GDP Growth Rate
        api_key: FRED_API_KEY,
        limit: 1,
        sort_order: 'desc'
      },
      timeout: 10000
    });

    const latestData = response.data.observations[0];
    return parseFloat(latestData.value);
  } catch (error) {
    console.error('Error fetching GDP Growth from FRED:', error);
    return 2.5; // Mock fallback
  }
}

/**
 * جلب جميع البيانات الاقتصادية الرئيسية
 */
export async function fetchAllEconomicData() {
  const [cpi, ppi, fedRate, unemployment, gdpGrowth] = await Promise.all([
    fetchCPI(),
    fetchPPI(),
    fetchFedRate(),
    fetchUnemploymentRate(),
    fetchGDPGrowth()
  ]);

  return {
    cpi,
    ppi,
    fedRate,
    unemployment,
    gdpGrowth,
    lastUpdated: new Date()
  };
}
