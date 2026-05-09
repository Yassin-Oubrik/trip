import { safeGet, safeSet } from "./safeStorage";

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
