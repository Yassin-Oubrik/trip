import { safeGet, safeSet } from "./safeStorage";
import { getTripById } from "./tripStorage";

const FAVORITES_KEY = "morocco_ai_favorites";

// Dispatches a custom event to keep the UI reactive without prop drilling or context
const dispatchFavoritesEvent = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("amudux:favorites:changed"));
  }
};

/**
 * Normalizes legacy string favorites into objects and fetches trip details.
 */
export const getAllFavorites = () => {
  const rawFavorites = safeGet(FAVORITES_KEY, []);
  if (!Array.isArray(rawFavorites)) return [];

  const normalized = rawFavorites.map((item) => {
    // Legacy migration: if it's a string, it's a trip ID
    if (typeof item === "string") {
      const trip = getTripById(item);
      return {
        id: item,
        type: "trip",
        title: trip?.userSelection?.location?.label || "Saved Trip",
        location: trip?.userSelection?.location?.label || "Morocco",
        image: trip?.userSelection?.location?.photoUrl || null,
        description: `A ${trip?.userSelection?.noOfDays || 1}-day trip for ${
          trip?.userSelection?.traveler || "someone"
        } with a ${trip?.userSelection?.budget || "standard"} budget.`,
        rating: null,
        dateSaved: trip?.createdAt || new Date().toISOString(),
        meta: trip, // keep the full trip for reference
      };
    }
    return item;
  });

  return normalized.filter((fav) => fav && fav.id); // clean up any broken references
};

export const addFavorite = (favoriteObj) => {
  if (!favoriteObj || !favoriteObj.id) return false;
  
  const rawFavorites = safeGet(FAVORITES_KEY, []);
  if (!Array.isArray(rawFavorites)) return false;

  // Prevent duplicates (comparing IDs and types)
  const exists = rawFavorites.some(
    (item) => (typeof item === "string" ? item === favoriteObj.id : item.id === favoriteObj.id)
  );

  if (exists) return false;

  const newFavorites = [{ ...favoriteObj, dateSaved: new Date().toISOString() }, ...rawFavorites];
  safeSet(FAVORITES_KEY, newFavorites);
  dispatchFavoritesEvent();
  return true;
};

export const removeFavorite = (id) => {
  if (!id) return false;
  const rawFavorites = safeGet(FAVORITES_KEY, []);
  if (!Array.isArray(rawFavorites)) return false;

  const nextFavorites = rawFavorites.filter((item) => {
    if (typeof item === "string") return item !== id;
    return item.id !== id;
  });

  safeSet(FAVORITES_KEY, nextFavorites);
  dispatchFavoritesEvent();
  return true;
};

export const isFavorite = (id) => {
  if (!id) return false;
  const rawFavorites = safeGet(FAVORITES_KEY, []);
  if (!Array.isArray(rawFavorites)) return false;

  return rawFavorites.some((item) => {
    if (typeof item === "string") return item === id;
    return item.id === id;
  });
};

export const toggleFavorite = (favoriteObj) => {
  if (!favoriteObj || !favoriteObj.id) return false;
  
  if (isFavorite(favoriteObj.id)) {
    removeFavorite(favoriteObj.id);
    return false;
  } else {
    addFavorite(favoriteObj);
    return true;
  }
};

// --- Utilities for Global System ---

export const generateStableFavoriteId = (type, title, location = "") => {
  const safeStr = (str) => (str || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${type}-${safeStr(location)}-${safeStr(title)}`;
};

export const guessFavoriteCategory = (placeName, details = "") => {
  const text = `${placeName} ${details}`.toLowerCase();
  if (text.match(/restaurant|cafe|dining|food|eat|meal|bistro|brasserie|snack/)) return "restaurant";
  if (text.match(/hotel|riad|resort|hostel|stay|villa|camp|bivouac/)) return "hotel";
  if (text.match(/tour|camel|trek|experience|activity|ride|class|workshop|hike|balloon/)) return "experience";
  return "destination";
};

// --- Legacy Helpers for Backward Compatibility ---
export const getFavoriteTripIds = () => {
  return getAllFavorites().filter(f => f.type === "trip").map(f => f.id);
};

export const toggleFavoriteTrip = (tripId) => {
  if (!tripId) return false;
  if (isFavorite(tripId)) {
    removeFavorite(tripId);
    return false;
  } else {
    const rawFavorites = safeGet(FAVORITES_KEY, []);
    safeSet(FAVORITES_KEY, [tripId, ...rawFavorites]);
    dispatchFavoritesEvent();
    return true;
  }
};
