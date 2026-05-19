import { safeGet, safeSet } from "./safeStorage";
import { getSession } from "./sessionStorage";

const TRIPS_KEY = "morocco_ai_trips";

export const getAllTripsRaw = () => {
  const parsed = safeGet(TRIPS_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
};

export const getAllTrips = () => {
  const trips = getAllTripsRaw();
  const session = getSession();
  const userId = session ? session.email : "guest";
  return trips.filter((trip) => (trip?.userId || "guest") === userId);
};

export const saveTrip = (trip) => {
  if (!trip || typeof trip !== "object" || !trip.id) {
    return null;
  }
  const session = getSession();
  const userId = session ? session.email : "guest";
  const trips = getAllTripsRaw();
  const tripWithUser = { ...trip, userId };
  const nextTrips = [tripWithUser, ...trips];
  safeSet(TRIPS_KEY, nextTrips);
  return tripWithUser;
};

export const getTripById = (tripId) => {
  if (!tripId) return null;
  const trips = getAllTrips();
  return trips.find((trip) => trip?.id === tripId) || null;
};

export const updateTripById = (tripId, updates) => {
  if (!tripId) return null;
  const trips = getAllTripsRaw();
  const session = getSession();
  const userId = session ? session.email : "guest";
  const nextTrips = trips.map((trip) =>
    trip?.id === tripId && (trip?.userId || "guest") === userId
      ? { ...trip, ...updates, updatedAt: new Date().toISOString() }
      : trip
  );
  safeSet(TRIPS_KEY, nextTrips);
  return nextTrips.find((trip) => trip?.id === tripId) || null;
};

export const deleteTripById = (tripId) => {
  if (!tripId) return [];
  const trips = getAllTripsRaw();
  const session = getSession();
  const userId = session ? session.email : "guest";
  const nextTrips = trips.filter((trip) => !(trip?.id === tripId && (trip?.userId || "guest") === userId));
  safeSet(TRIPS_KEY, nextTrips);
  return nextTrips.filter((trip) => (trip?.userId || "guest") === userId);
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



