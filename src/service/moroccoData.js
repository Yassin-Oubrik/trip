export const MOROCCO_CITIES = [
  "Marrakech",
  "Fes",
  "Chefchaouen",
  "Tangier",
  "Casablanca",
  "Rabat",
  "Essaouira",
  "Agadir",
  "Merzouga",
  "Ouarzazate",
  "Ifrane",
  "Dakhla",
  "Tetouan",
  "Al Hoceima",
  "Zagora",
  "Meknes",
  "Asilah",
  "Akchour",
  "Atlas Mountains",
  "Paradise Valley",
  "Legzira",
  "Ouzoud Falls",
  "Volubilis",
  "Ait Ben Haddou",
  "Saidia",
  "El Jadida",
  "Tarfaya",
  "Tafraoute",
  "Bin El Ouidane",
];

/**
 * Each city has a PRIMARY Unsplash URL and a SECONDARY fallback.
 * getMoroccoImageByText() always returns the primary. 
 * Use getImageWithFallbacks() to get the full chain for progressive loading.
 */
export const CITY_IMAGE_MAP = {
  Marrakech:
    "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=80",
  Fes: "https://images.unsplash.com/photo-1631545806603-066f6a1940c0?auto=format&fit=crop&w=1400&q=80",
  Chefchaouen:
    "https://images.unsplash.com/photo-1611150218086-2f9058df7297?auto=format&fit=crop&w=1400&q=80",
  Agadir:
    "https://images.unsplash.com/photo-1664020206760-b45f9f271594?auto=format&fit=crop&w=1400&q=80",
  Tangier:
    "https://images.unsplash.com/photo-1687943625788-b4de67f5ef92?auto=format&fit=crop&w=1400&q=80",
  Merzouga:
    "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=80",
  Ouarzazate:
    "https://images.unsplash.com/photo-1709291535925-572d879ca759?auto=format&fit=crop&w=1400&q=80",
  Casablanca:
    "https://images.unsplash.com/photo-1567601380901-7db4f9f23be7?auto=format&fit=crop&w=1400&q=80",
  Rabat:
    "https://images.unsplash.com/photo-1705155227717-ec5f8d85666a?auto=format&fit=crop&w=1400&q=80",
  Essaouira:
    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=80",
  Ifrane:
    "https://images.unsplash.com/photo-1649872493865-8e925ebca9e5?auto=format&fit=crop&w=1400&q=80",
  Dakhla:
    "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=80",
  Tetouan:
    "https://images.unsplash.com/photo-1548018560-c7c6412d1aa1?auto=format&fit=crop&w=1400&q=80",
  "Al Hoceima":
    "https://images.unsplash.com/photo-1490077476659-095159692ab5?auto=format&fit=crop&w=1400&q=80",
  Zagora:
    "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=80",
  Meknes:
    "https://images.unsplash.com/photo-1631545806603-066f6a1940c0?auto=format&fit=crop&w=1400&q=80",
  Asilah:
    "https://images.unsplash.com/photo-1548018560-c7c6412d1aa1?auto=format&fit=crop&w=1400&q=80",
  Akchour:
    "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=1400&q=80",
  "Atlas Mountains":
    "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=1400&q=80",
  "Paradise Valley":
    "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=1400&q=80",
  Legzira:
    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=80",
  "Ouzoud Falls":
    "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=1400&q=80",
  Volubilis:
    "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=80",
  "Ait Ben Haddou":
    "https://images.unsplash.com/photo-1709291535925-572d879ca759?auto=format&fit=crop&w=1400&q=80",
  Saidia:
    "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=80",
  "El Jadida":
    "https://images.unsplash.com/photo-1567601380901-7db4f9f23be7?auto=format&fit=crop&w=1400&q=80",
  Tarfaya:
    "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=80",
  Tafraoute:
    "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=1400&q=80",
  "Bin El Ouidane":
    "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=1400&q=80",
};

/* Secondary fallback per city — different photographer/source */
const CITY_IMAGE_FALLBACK = {
  Marrakech:
    "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1400&q=80",
  Fes: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=1400&q=80",
  Chefchaouen:
    "https://images.unsplash.com/photo-1538427573855-4714a2e4802d?auto=format&fit=crop&w=1400&q=80",
  Merzouga:
    "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1400&q=80",
  Essaouira:
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=80",
  Casablanca:
    "https://images.unsplash.com/photo-1577948000111-9c970dfe3743?auto=format&fit=crop&w=1400&q=80",
  Ouarzazate:
    "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1400&q=80",
};

/* Absolute last-resort gradient placeholders — never broken */
const GRADIENT_FALLBACKS = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1400' height='900'%3E%3CdefinS%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%230d1117'/%3E%3Cstop offset='50%25' stop-color='%230f3460'/%3E%3Cstop offset='100%25' stop-color='%2316213e'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect fill='url(%23g)' width='1400' height='900'/%3E%3C/svg%3E",
];

export const DEFAULT_MOROCCO_IMAGE =
  "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=80";

export const getMoroccoImageByText = (text) => {
  const lowerText = (text || "").toLowerCase();
  const city = MOROCCO_CITIES.find((item) =>
    lowerText.includes(item.toLowerCase())
  );
  return city ? CITY_IMAGE_MAP[city] ?? DEFAULT_MOROCCO_IMAGE : DEFAULT_MOROCCO_IMAGE;
};

/**
 * Returns ordered array of image URLs to try (primary → secondary → final fallback).
 * Used by <SmartImage /> to progressively try sources.
 */
export const getImageFallbackChain = (text) => {
  const lowerText = (text || "").toLowerCase();
  const city = MOROCCO_CITIES.find((item) =>
    lowerText.includes(item.toLowerCase())
  );
  const primary = city ? CITY_IMAGE_MAP[city] : null;
  const secondary = city ? CITY_IMAGE_FALLBACK[city] : null;
  return [
    primary,
    secondary,
    DEFAULT_MOROCCO_IMAGE,
  ].filter(Boolean);
};

export const MOROCCO_DESTINATIONS = [
  { name: "Marrakech", lat: 31.6295, lng: -7.9811, type: "City" },
  { name: "Fes", lat: 34.0331, lng: -5.0003, type: "City" },
  { name: "Chefchaouen", lat: 35.1688, lng: -5.2636, type: "City" },
  { name: "Tangier", lat: 35.7595, lng: -5.83395, type: "City" },
  { name: "Casablanca", lat: 33.5731, lng: -7.5898, type: "City" },
  { name: "Rabat", lat: 34.0209, lng: -6.8417, type: "City" },
  { name: "Essaouira", lat: 31.5085, lng: -9.7595, type: "Coastal" },
  { name: "Agadir", lat: 30.4278, lng: -9.5981, type: "Coastal" },
  { name: "Merzouga", lat: 31.0994, lng: -4.0126, type: "Desert" },
  { name: "Ouarzazate", lat: 30.9335, lng: -6.937, type: "Desert" },
  { name: "Ifrane", lat: 33.5228, lng: -5.11, type: "Mountain" },
  { name: "Dakhla", lat: 23.6848, lng: -15.957, type: "Coastal" },
  { name: "Tetouan", lat: 35.5889, lng: -5.3626, type: "City" },
  { name: "Al Hoceima", lat: 35.247, lng: -3.9317, type: "Coastal" },
  { name: "Zagora", lat: 30.3324, lng: -5.8384, type: "Desert" },
  { name: "Meknes", lat: 33.8731, lng: -5.5407, type: "City" },
  { name: "Asilah", lat: 35.4652, lng: -6.0342, type: "Coastal" },
  { name: "Akchour", lat: 35.2351, lng: -5.2095, type: "Nature" },
  { name: "Atlas Mountains", lat: 31.047, lng: -7.914, type: "Mountain" },
  { name: "Paradise Valley", lat: 30.5724, lng: -9.5365, type: "Nature" },
  { name: "Legzira", lat: 29.4381, lng: -10.1738, type: "Coastal" },
  { name: "Ouzoud Falls", lat: 32.0139, lng: -6.7198, type: "Nature" },
  { name: "Volubilis", lat: 34.0745, lng: -5.5525, type: "Historic" },
  { name: "Ait Ben Haddou", lat: 31.0472, lng: -7.1305, type: "Historic" },
  { name: "Saidia", lat: 35.0817, lng: -2.2267, type: "Coastal" },
  { name: "El Jadida", lat: 33.2316, lng: -8.5007, type: "Coastal" },
  { name: "Tarfaya", lat: 27.939, lng: -12.926, type: "Coastal" },
  { name: "Tafraoute", lat: 29.7219, lng: -8.9747, type: "Mountain" },
  { name: "Bin El Ouidane", lat: 32.1014, lng: -6.4564, type: "Lake" },
];

export const buildMockTripData = (location, noOfDays, traveler, budget) => {
  const city = MOROCCO_CITIES.find(
    (item) => item.toLowerCase() === (location || "").trim().toLowerCase()
  )
    ? location
    : "Marrakech";

  const days = Number(noOfDays) > 0 ? Number(noOfDays) : 3;

  return {
    hotel_options: [
      {
        name: `${city} Medina Riad`,
        address: `Old Medina, ${city}, Morocco`,
        price: budget === "Luxury" ? "1200 MAD / night" : "650 MAD / night",
        image_url: getMoroccoImageByText(city),
        geo_coordinates: "31.6295,-7.9811",
        rating: "4.5",
        description:
          "Traditional Moroccan riad with local breakfast and easy access to souks.",
      },
      {
        name: `${city} Coastal Stay`,
        address: `Central District, ${city}, Morocco`,
        price: budget === "Cheap" ? "400 MAD / night" : "850 MAD / night",
        image_url: getMoroccoImageByText(city),
        geo_coordinates: "31.6295,-7.9811",
        rating: "4.2",
        description:
          "Comfortable stay with modern rooms and guided city tour options.",
      },
    ],
    itinerary: Array.from({ length: days }, (_, index) => ({
      day: `Day ${index + 1}`,
      plan: [
        {
          time: "Morning",
          place: `${city} Old City Walk`,
          details:
            "Explore historical streets, artisan shops, and local Moroccan architecture.",
          image_url: getMoroccoImageByText(city),
          geo_coordinates: "31.6295,-7.9811",
          ticket_pricing: "Free",
          rating: "4.6",
        },
        {
          time: "Afternoon",
          place: `${city} Cultural Museum`,
          details:
            "Learn about Moroccan heritage, crafts, and regional history.",
          image_url: getMoroccoImageByText(city),
          geo_coordinates: "31.6295,-7.9811",
          ticket_pricing: "50 MAD",
          rating: "4.4",
        },
        {
          time: "Evening",
          place: `${city} Sunset Viewpoint`,
          details:
            "Enjoy sunset with Moroccan tea and traditional music performances.",
          image_url: getMoroccoImageByText(city),
          geo_coordinates: "31.6295,-7.9811",
          ticket_pricing: "30 MAD",
          rating: "4.7",
        },
      ],
    })),
    metadata: {
      source: "mock",
      traveler,
      budget,
    },
    restaurants: [
      { name: `${city} Rooftop Dining`, cuisine: "Moroccan fusion", price_range: "250-450 MAD" },
      { name: `${city} Traditional Kitchen`, cuisine: "Tagine and couscous", price_range: "120-220 MAD" },
    ],
    local_experiences: [
      "Traditional hammam and spa ritual",
      "Guided souk craft tour with local artisans",
      "Sunset tea with live Gnawa music",
    ],
    transportation: [
      "Private airport transfer",
      "High-speed train where available",
      "Comfort-class intercity transport",
    ],
    best_travel_time: "March to May and September to November",
    budget_estimate: `${days * 900} to ${days * 1600} MAD per person`,
    cultural_recommendations: [
      "Dress respectfully in historic medina areas",
      "Carry cash for small markets",
      "Ask before photographing locals",
    ],
  };
};

export const normalizeTripData = (rawData, fallbackArgs = {}) => {
  const fallback = buildMockTripData(
    fallbackArgs.location,
    fallbackArgs.noOfDays,
    fallbackArgs.traveler,
    fallbackArgs.budget
  );

  if (!rawData || typeof rawData !== "object") {
    return fallback;
  }

  const hotelOptions = Array.isArray(rawData.hotel_options)
    ? rawData.hotel_options
    : [];
  const itinerary = Array.isArray(rawData.itinerary) ? rawData.itinerary : [];

  if (hotelOptions.length === 0 || itinerary.length === 0) {
    return fallback;
  }

  const safeItinerary = itinerary
    .map((dayItem, dayIndex) => ({
      day: dayItem?.day || `Day ${dayIndex + 1}`,
      plan: Array.isArray(dayItem?.plan)
        ? dayItem.plan.filter((place) => place && typeof place === "object")
        : [],
    }))
    .filter((dayItem) => dayItem.plan.length > 0);

  if (safeItinerary.length === 0) {
    return fallback;
  }

  return {
    ...fallback,
    ...rawData,
    hotel_options: hotelOptions,
    itinerary: safeItinerary,
    metadata: {
      ...(rawData.metadata || {}),
      source: rawData?.metadata?.source || "ai",
    },
  };
};
