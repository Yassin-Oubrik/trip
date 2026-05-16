import { safeGet, safeSet } from "./safeStorage";
import { MOROCCO_DESTINATIONS } from "./moroccoData";
const WEATHER_KEY = "amudux_weather_cache_v1";

export const getWeatherFallback = (destination) => {
  const name = (destination || "Morocco").toLowerCase();
  if (name.includes("merzouga") || name.includes("sahara")) {
    return { label: "Warm and dry", tempC: 28, icon: "Clear" };
  }
  if (name.includes("ifrane") || name.includes("atlas")) {
    return { label: "Cool mountain air", tempC: 14, icon: "Clouds" };
  }
  if (name.includes("agadir") || name.includes("essaouira") || name.includes("dakhla")) {
    return { label: "Coastal breeze", tempC: 20, icon: "Wind" };
  }
  return { label: "Mild and comfortable", tempC: 22, icon: "PartlyCloudy" };
};

export const getWeatherForCoords = async ({ lat, lng }) => {
  if (!lat || !lng) return null;

  try {
    const cacheKey = `${lat},${lng}`;
    const cache = safeGet(WEATHER_KEY, {});
    const cached = cache?.[cacheKey];
    if (cached && Date.now() - cached.timestamp < 1000 * 60 * 30) {
      return cached.value;
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,wind_speed_10m&timezone=auto`;
    const resp = await fetch(url);
    if (!resp.ok) return null;

    const data = await resp.json();
    const value = {
      tempC: Math.round(data?.current?.temperature_2m ?? 0),
      windKmh: Math.round(data?.current?.wind_speed_10m ?? 0),
      label: "Live preview",
      icon: "Live",
    };
    const next = { ...(typeof cache === "object" ? cache : {}), [cacheKey]: { timestamp: Date.now(), value } };
    safeSet(WEATHER_KEY, next);
    return value;
  } catch {
    return null;
  }
};

export const getDailyWeatherForTrip = async (location, noOfDays = 3) => {
  const fallback = Array.from({ length: noOfDays }, (_, i) => ({
    day: `Day ${i + 1}`,
    ...getWeatherFallback(location),
  }));

  try {
    const cityData = MOROCCO_DESTINATIONS.find(
      (c) => c.name.toLowerCase() === (location || "").toLowerCase()
    );

    if (!cityData) return fallback;

    const { lat, lng } = cityData;
    const cacheKey = `daily_${lat},${lng}_${noOfDays}`;
    const cache = safeGet(WEATHER_KEY, {});
    const cached = cache?.[cacheKey];
    
    // Cache daily forecast for 4 hours
    if (cached && Date.now() - cached.timestamp < 1000 * 60 * 60 * 4) {
      return cached.value;
    }

    // Free tier supports up to 16 days, but we will request up to the trip length (max 14 to be safe)
    const requestDays = Math.min(noOfDays, 14);
    
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,temperature_2m_min,weathercode,wind_speed_10m_max,precipitation_probability_max&timezone=auto&forecast_days=${requestDays}`;
    const resp = await fetch(url);
    if (!resp.ok) return fallback;

    const data = await resp.json();
    if (!data.daily) return fallback;

    const weatherCodeToIcon = (code) => {
      // Very basic WMO Code mapping
      if (code <= 3) return "Clear"; // 0-3 clear/partly cloudy
      if (code <= 49) return "Clouds"; // fog/overcast
      if (code <= 69) return "Rain"; // drizzle/rain
      if (code <= 79) return "Snow"; // snow
      if (code <= 99) return "Storm"; // thunderstorms
      return "PartlyCloudy";
    };

    const weatherCodeToLabel = (code) => {
      if (code <= 1) return "Clear skies";
      if (code <= 3) return "Partly cloudy";
      if (code <= 49) return "Overcast";
      if (code <= 69) return "Rain expected";
      if (code <= 79) return "Snow possible";
      if (code <= 99) return "Thunderstorms";
      return "Mild";
    };

    const value = Array.from({ length: noOfDays }, (_, i) => {
      if (i < requestDays && data.daily.temperature_2m_max[i] !== undefined) {
        const tempMax = Math.round(data.daily.temperature_2m_max[i]);
        const tempMin = Math.round(data.daily.temperature_2m_min[i]);
        const wind = Math.round(data.daily.wind_speed_10m_max[i]);
        const precip = data.daily.precipitation_probability_max[i] || 0;
        const code = data.daily.weathercode[i];

        return {
          day: `Day ${i + 1}`,
          date: data.daily.time[i],
          tempMax,
          tempMin,
          tempC: tempMax, // main temp display
          windKmh: wind,
          precipProb: precip,
          label: weatherCodeToLabel(code),
          icon: weatherCodeToIcon(code),
        };
      }
      
      // Fallback for days beyond forecast limit
      return {
        day: `Day ${i + 1}`,
        ...getWeatherFallback(location),
        label: "Seasonal estimate",
      };
    });

    const next = { ...(typeof cache === "object" ? cache : {}), [cacheKey]: { timestamp: Date.now(), value } };
    safeSet(WEATHER_KEY, next);
    return value;
  } catch (error) {
    console.error("Error fetching daily weather:", error);
    return fallback;
  }
};
