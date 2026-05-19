import { safeGet, safeSet } from "./safeStorage";
import { getTripById } from "./tripStorage";
import { getSession } from "./sessionStorage";

const FAVORITES_KEY = "morocco_ai_favorites";

// Dispatches a custom event to keep the UI reactive without prop drilling or context
const dispatchFavoritesEvent = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("amudux:favorites:changed"));
  }
};

export const getAllFavoritesRaw = () => {
  const raw = safeGet(FAVORITES_KEY, []);
  return Array.isArray(raw) ? raw : [];
};

/**
 * Normalizes legacy string favorites into objects and fetches trip details.
 */
export const getAllFavorites = () => {
  const rawFavorites = getAllFavoritesRaw();
  const session = getSession();
  const userId = session ? session.email : "guest";

  const userRawFavorites = rawFavorites.filter((item) => {
    if (typeof item === "string") {
      const trip = getTripById(item);
      return trip && (trip.userId || "guest") === userId;
    }
    return item && (item.userId || "guest") === userId;
  });

  const normalized = userRawFavorites.map((item) => {
    if (typeof item === "string") {
      const trip = getTripById(item);
      return {
        id: item,
        userId,
        type: "trip",
        title: trip?.userSelection?.location || "Saved Trip",
        location: trip?.userSelection?.location || "Morocco",
        image: trip?.userSelection?.location?.photoUrl || null,
        description: `A ${trip?.userSelection?.noOfDays || 1}-day trip for ${
          trip?.userSelection?.traveler || "someone"
        } with a ${trip?.userSelection?.budget || "standard"} budget.`,
        rating: null,
        dateSaved: trip?.createdAt || new Date().toISOString(),
        meta: trip,
      };
    }
    return item;
  });

  return normalized.filter((fav) => fav && fav.id); // clean up any broken references
};

export const addFavorite = (favoriteObj) => {
  if (!favoriteObj || !favoriteObj.id) return false;
  
  const rawFavorites = getAllFavoritesRaw();
  const session = getSession();
  const userId = session ? session.email : "guest";

  // Prevent duplicates (comparing IDs and types)
  const exists = rawFavorites.some((item) => {
    const itemId = typeof item === "string" ? item : item.id;
    const itemUserId = typeof item === "string" ? "guest" : (item.userId || "guest");
    return itemId === favoriteObj.id && itemUserId === userId;
  });

  if (exists) return false;

  const favWithUser = { ...favoriteObj, userId };
  const newFavorites = [{ ...favWithUser, dateSaved: new Date().toISOString() }, ...rawFavorites];
  safeSet(FAVORITES_KEY, newFavorites);
  dispatchFavoritesEvent();
  return true;
};

export const removeFavorite = (id) => {
  if (!id) return false;
  const rawFavorites = getAllFavoritesRaw();
  const session = getSession();
  const userId = session ? session.email : "guest";

  const nextFavorites = rawFavorites.filter((item) => {
    const itemId = typeof item === "string" ? item : item.id;
    const itemUserId = typeof item === "string" ? "guest" : (item.userId || "guest");
    return !(itemId === id && itemUserId === userId);
  });

  safeSet(FAVORITES_KEY, nextFavorites);
  dispatchFavoritesEvent();
  return true;
};

export const isFavorite = (id) => {
  if (!id) return false;
  const rawFavorites = getAllFavoritesRaw();
  const session = getSession();
  const userId = session ? session.email : "guest";

  return rawFavorites.some((item) => {
    const itemId = typeof item === "string" ? item : item.id;
    const itemUserId = typeof item === "string" ? "guest" : (item.userId || "guest");
    return itemId === id && itemUserId === userId;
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
    const rawFavorites = getAllFavoritesRaw();
    const session = getSession();
    const userId = session ? session.email : "guest";
    const newFavItem = {
      id: tripId,
      userId,
      type: "trip",
      dateSaved: new Date().toISOString(),
    };
    safeSet(FAVORITES_KEY, [newFavItem, ...rawFavorites]);
    dispatchFavoritesEvent();
    return true;
  }
};

