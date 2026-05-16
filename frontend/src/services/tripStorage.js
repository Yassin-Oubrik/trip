import { safeGet, safeSet } from "./safeStorage";

const TRIPS_KEY = "morocco_ai_trips";
const FAVORITES_KEY = "morocco_ai_favorites";

export const getAllTrips = () => {
  const parsed = safeGet(TRIPS_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
};

export const saveTrip = (trip) => {
  if (!trip || typeof trip !== "object" || !trip.id) {
    return null;
  }
  const trips = getAllTrips();
  const nextTrips = [trip, ...trips];
  safeSet(TRIPS_KEY, nextTrips);
  return trip;
};

export const getTripById = (tripId) => {
  if (!tripId) return null;
  const trips = getAllTrips();
  return trips.find((trip) => trip?.id === tripId) || null;
};

export const updateTripById = (tripId, updates) => {
  if (!tripId) return null;
  const trips = getAllTrips();
  const nextTrips = trips.map((trip) =>
    trip?.id === tripId
      ? { ...trip, ...updates, updatedAt: new Date().toISOString() }
      : trip
  );
  safeSet(TRIPS_KEY, nextTrips);
  return nextTrips.find((trip) => trip?.id === tripId) || null;
};

export const deleteTripById = (tripId) => {
  if (!tripId) return [];
  const trips = getAllTrips();
  const nextTrips = trips.filter((trip) => trip?.id !== tripId);
  safeSet(TRIPS_KEY, nextTrips);
  return nextTrips;
};

export const duplicateTripById = (tripId) => {
  if (!tripId) return null;
  const trip = getTripById(tripId);
  if (!trip) return null;

  const duplicatedTrip = {
    ...trip,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    duplicatedFrom: tripId,
  };
  saveTrip(duplicatedTrip);
  return duplicatedTrip;
};

const getFavorites = () => {
  const parsed = safeGet(FAVORITES_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
};

const setFavorites = (favorites) => {
  safeSet(FAVORITES_KEY, Array.isArray(favorites) ? favorites : []);
};

export const isFavoriteTrip = (tripId) => {
  if (!tripId) return false;
  return getFavorites().includes(tripId);
};

export const toggleFavoriteTrip = (tripId) => {
  if (!tripId) return false;
  const favorites = getFavorites();
  const exists = favorites.includes(tripId);
  const next = exists
    ? favorites.filter((id) => id !== tripId)
    : [tripId, ...favorites];
  setFavorites(next);
  return !exists;
};

export const getFavoriteTripIds = () => getFavorites();
