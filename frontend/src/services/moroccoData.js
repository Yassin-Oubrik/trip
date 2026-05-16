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

/**
 * Context-aware image library — maps activity/experience categories
 * to premium curated Unsplash images.
 * Each key has a primary + fallback URL.
 */
export const CONTEXT_IMAGE_MAP = {
  // ── Dining & Food ─────────────────────────────────────────────────────────
  restaurant: [
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80",
  ],
  dining: [
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80",
  ],
  lunch: [
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80",
  ],
  dinner: [
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80",
  ],
  cafe: [
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1400&q=80",
  ],
  rooftop: [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80",
  ],
  tagine: [
    "https://images.unsplash.com/photo-1516901408081-6fcb1e28e854?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80",
  ],
  // ── Accommodation ────────────────────────────────────────────────────────
  hotel: [
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=80",
  ],
  riad: [
    "https://images.unsplash.com/photo-1598935888738-cd2622bcd437?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1540541338537-1220059a3c8a?auto=format&fit=crop&w=1400&q=80",
  ],
  villa: [
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80",
  ],
  // ── Wellness & Culture ──────────────────────────────────────────────────
  hammam: [
    "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=80",
  ],
  spa: [
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1400&q=80",
  ],
  souk: [
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1490197415175-074fd86b1fcc?auto=format&fit=crop&w=1400&q=80",
  ],
  market: [
    "https://images.unsplash.com/photo-1490197415175-074fd86b1fcc?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1400&q=80",
  ],
  mosque: [
    "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=80",
  ],
  museum: [
    "https://images.unsplash.com/photo-1573648952759-0d5d7e7b9eb0?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1400&q=80",
  ],
  garden: [
    "https://images.unsplash.com/photo-1585320806297-9794b3e4aaae?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1527856263669-12c3a0af2aa6?auto=format&fit=crop&w=1400&q=80",
  ],
  medina: [
    "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=80",
  ],
  palace: [
    "https://images.unsplash.com/photo-1624439762564-2b71d3af5793?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=80",
  ],
  // ── Desert & Adventure ───────────────────────────────────────────────────
  desert: [
    "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1400&q=80",
  ],
  camel: [
    "https://images.unsplash.com/photo-1500493162928-46e93a9d6e03?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=80",
  ],
  sahara: [
    "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1500493162928-46e93a9d6e03?auto=format&fit=crop&w=1400&q=80",
  ],
  // ── Mountains & Nature ──────────────────────────────────────────────────
  hiking: [
    "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=1400&q=80",
  ],
  mountain: [
    "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1400&q=80",
  ],
  waterfall: [
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=1400&q=80",
  ],
  nature: [
    "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=80",
  ],
  // ── Ocean & Coastal ──────────────────────────────────────────────────────
  surf: [
    "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=80",
  ],
  beach: [
    "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1400&q=80",
  ],
  ocean: [
    "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=80",
  ],
  port: [
    "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=80",
  ],
  // ── Arts, Music & Nightlife ──────────────────────────────────────────────
  music: [
    "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1400&q=80",
  ],
  nightlife: [
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80",
  ],
  sunset: [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1490197415175-074fd86b1fcc?auto=format&fit=crop&w=1400&q=80",
  ],
  // ── Experiences & Tours ──────────────────────────────────────────────────
  cooking: [
    "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80",
  ],
  art: [
    "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1573648952759-0d5d7e7b9eb0?auto=format&fit=crop&w=1400&q=80",
  ],
  tea: [
    "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80",
  ],
  photography: [
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?auto=format&fit=crop&w=1400&q=80",
  ],
  walk: [
    "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1400&q=80",
  ],
  tour: [
    "https://images.unsplash.com/photo-1576610616656-d3aa5d1f4534?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1400&q=80",
  ],
};

/**
 * Analyzes a text string and returns the best matching context key
 * from CONTEXT_IMAGE_MAP, or null if no match found.
 */
export const guessCategoryFromText = (text = "") => {
  const t = text.toLowerCase();
  // Order matters — more specific terms first
  if (t.match(/hammam|bain|bath/)) return "hammam";
  if (t.match(/spa|massage|wellness|relax/)) return "spa";
  if (t.match(/riad|ryad/)) return "riad";
  if (t.match(/hotel|resort|lodge|hostel/)) return "hotel";
  if (t.match(/villa/)) return "villa";
  if (t.match(/camel|dromadaire/)) return "camel";
  if (t.match(/sahara|dune|erg/)) return "sahara";
  if (t.match(/desert|bivouac|camp/)) return "desert";
  if (t.match(/surf|kitesur|windsurf/)) return "surf";
  if (t.match(/beach|plage/)) return "beach";
  if (t.match(/ocean|sea|mer|atlantic/)) return "ocean";
  if (t.match(/port|harbor/)) return "port";
  if (t.match(/waterfall|cascade|chute/)) return "waterfall";
  if (t.match(/hiking|trek|trail|randonnee|climb/)) return "hiking";
  if (t.match(/mountain|atlas|toubkal|jebel/)) return "mountain";
  if (t.match(/nature|forest|park|reserve/)) return "nature";
  if (t.match(/souk|souk|bazaar|artisan|craft|shop/)) return "souk";
  if (t.match(/market|medina/)) return "market";
  if (t.match(/mosque|medersa|minaret|islamic/)) return "mosque";
  if (t.match(/museum|musée|galerie|gallery/)) return "museum";
  if (t.match(/palace|palais|kasbah|ksar/)) return "palace";
  if (t.match(/garden|jardin|botanical/)) return "garden";
  if (t.match(/music|gnawa|concert|festival/)) return "music";
  if (t.match(/nightlife|bar|club|evening|night/)) return "nightlife";
  if (t.match(/sunset|sundown|coucher/)) return "sunset";
  if (t.match(/rooftop|terrace/)) return "rooftop";
  if (t.match(/dinner|diner|soir/)) return "dinner";
  if (t.match(/lunch|déjeuner|midday|noon/)) return "lunch";
  if (t.match(/cafe|café|coffee|tea|mint/)) return "cafe";
  if (t.match(/tagine|couscous|pastilla|moroccan food|cuisine/)) return "tagine";
  if (t.match(/restaurant|bistro|brasserie|dining|eat|food|repas/)) return "restaurant";
  if (t.match(/cooking|class|workshop|atelier/)) return "cooking";
  if (t.match(/art|painting|ceramic|zellige/)) return "art";
  if (t.match(/photo|photography|picture/)) return "photography";
  if (t.match(/walk|promenade|stroll|wander/)) return "walk";
  if (t.match(/tour|visit|excursion|guided/)) return "tour";
  return null;
};

export const DEFAULT_MOROCCO_IMAGE =
  "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=80";

export const getMoroccoImageByText = (text, contextText = "") => {
  // 1. Try context-aware image first (from activity/description)
  const combinedContext = `${text || ""} ${contextText || ""}`;
  const contextCategory = guessCategoryFromText(combinedContext);
  if (contextCategory && CONTEXT_IMAGE_MAP[contextCategory]) {
    return CONTEXT_IMAGE_MAP[contextCategory][0];
  }
  // 2. Fall back to city image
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
export const getImageFallbackChain = (text, contextText = "") => {
  const combinedContext = `${text || ""} ${contextText || ""}`;
  const contextCategory = guessCategoryFromText(combinedContext);
  // 1. Context images (most specific)
  const contextUrls = contextCategory ? (CONTEXT_IMAGE_MAP[contextCategory] || []) : [];
  // 2. City images
  const lowerText = (text || "").toLowerCase();
  const city = MOROCCO_CITIES.find((item) =>
    lowerText.includes(item.toLowerCase())
  );
  const primary = city ? CITY_IMAGE_MAP[city] : null;
  const secondary = city ? CITY_IMAGE_FALLBACK[city] : null;
  // Build the chain: context → city primary → city secondary → default
  return [
    ...contextUrls,
    primary,
    secondary,
    DEFAULT_MOROCCO_IMAGE,
  ].filter((url, i, arr) => Boolean(url) && arr.indexOf(url) === i); // deduplicate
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
        name: `Riad ${city} Médina`,
        address: `Old Medina, ${city}, Morocco`,
        price: budget === "Luxury" ? "1200 MAD / night" : "650 MAD / night",
        image_url: getMoroccoImageByText(city, "riad"),
        geo_coordinates: "31.6295,-7.9811",
        rating: "4.7",
        description: "A stunning traditional riad with a central courtyard, mosaic tiles, and rooftop terrace with city views.",
      },
      {
        name: `${city} Luxury Hotel`,
        address: `Hivernage District, ${city}, Morocco`,
        price: budget === "Cheap" ? "400 MAD / night" : "950 MAD / night",
        image_url: getMoroccoImageByText(city, "hotel luxury interior"),
        geo_coordinates: "31.6295,-7.9811",
        rating: "4.5",
        description: "Modern 5-star hotel with a heated pool, spa, and panoramic rooftop restaurant.",
      },
    ],
    itinerary: Array.from({ length: days }, (_, index) => ({
      day: `Day ${index + 1}`,
      plan: [
        {
          time: "Morning",
          place: `${city} Medina Walk`,
          details: "Explore the labyrinthine medina streets, visiting artisan workshops and admiring intricate architecture.",
          image_url: getMoroccoImageByText(city, "souk medina walk"),
          geo_coordinates: "31.6295,-7.9811",
          ticket_pricing: "Free",
          rating: "4.7",
        },
        {
          time: "Lunch",
          place: `Le Jardin Café, ${city}`,
          details: "A charming café hidden inside a lush garden courtyard. Enjoy traditional Moroccan salads, pastilla, and fresh mint tea.",
          image_url: getMoroccoImageByText(city, "cafe restaurant lunch garden"),
          geo_coordinates: "31.6295,-7.9811",
          ticket_pricing: "120–200 MAD",
          rating: "4.6",
        },
        {
          time: "Afternoon",
          place: `${index % 2 === 0 ? `${city} Hammam & Spa` : `${city} Cultural Museum`}`,
          details: index % 2 === 0
            ? "Unwind with a traditional hammam ritual: black soap scrub, argan oil massage, and herbal steam bath."
            : "Discover Moroccan heritage, ancient artifacts, and regional history through immersive exhibits.",
          image_url: getMoroccoImageByText(city, index % 2 === 0 ? "hammam spa wellness" : "museum art culture"),
          geo_coordinates: "31.6295,-7.9811",
          ticket_pricing: index % 2 === 0 ? "250 MAD" : "60 MAD",
          rating: "4.8",
        },
        {
          time: "Dinner",
          place: `${city} Rooftop Restaurant`,
          details: "Dine under the stars on a panoramic rooftop. Enjoy a 3-course Moroccan dinner with tangia, b'stilla, and rose-harissa lamb.",
          image_url: getMoroccoImageByText(city, "rooftop dinner restaurant moroccan"),
          geo_coordinates: "31.6295,-7.9811",
          ticket_pricing: "300–500 MAD",
          rating: "4.9",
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
