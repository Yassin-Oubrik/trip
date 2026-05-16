import { useMemo, useState, useEffect, useRef, useCallback, memo } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap, CircleMarker } from "react-leaflet";
import { motion, AnimatePresence } from "framer-motion";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MOROCCO_DESTINATIONS, getMoroccoImageByText, getImageFallbackChain } from "@/services/moroccoData";
import { useNavigate } from "react-router-dom";
import {
  Sparkles, MapPin, Clock, DollarSign, Compass, Route,
  ChevronRight, Search, Filter, Zap, Globe, Star, ArrowRight,
  Mountain, Waves, Building2, Trees, Landmark, Droplets, X,
} from "lucide-react";
import SmartImage from "@/components/custom/SmartImage";
import FavoriteButton from "@/components/custom/FavoriteButton";
import { generateStableFavoriteId } from "@/services/favoritesStorage";

/* ── Type metadata ── */
const TYPE_META = {
  City:     { icon: Building2, color: "#06b6d4", glow: "rgba(6,182,212,0.5)" },
  Coastal:  { icon: Waves,     color: "#0ea5e9", glow: "rgba(14,165,233,0.5)" },
  Desert:   { icon: Compass,   color: "#f59e0b", glow: "rgba(245,158,11,0.5)" },
  Mountain: { icon: Mountain,  color: "#a855f7", glow: "rgba(168,85,247,0.5)" },
  Nature:   { icon: Trees,     color: "#22c55e", glow: "rgba(34,197,94,0.5)"  },
  Historic: { icon: Landmark,  color: "#f97316", glow: "rgba(249,115,22,0.5)" },
  Lake:     { icon: Droplets,  color: "#3b82f6", glow: "rgba(59,130,246,0.5)" },
};

const TYPE_TAGS = ["All", "City", "Coastal", "Desert", "Mountain", "Nature", "Historic", "Lake"];

/* ── Estimated travel info per city ── */
const CITY_INFO = {
  Marrakech:  { budget: "900–2000 MAD/day", weather: "25°C · Sunny",   rating: 4.9, time: "3–7 days" },
  Fes:        { budget: "700–1600 MAD/day", weather: "22°C · Mild",    rating: 4.8, time: "2–5 days" },
  Chefchaouen:{ budget: "600–1200 MAD/day", weather: "20°C · Breezy",  rating: 4.9, time: "1–3 days" },
  Merzouga:   { budget: "800–1800 MAD/day", weather: "32°C · Hot",     rating: 4.8, time: "2–4 days" },
  Essaouira:  { budget: "700–1400 MAD/day", weather: "21°C · Windy",   rating: 4.7, time: "2–4 days" },
  Casablanca: { budget: "1000–2200 MAD/day",weather: "24°C · Cloudy",  rating: 4.5, time: "1–3 days" },
  Rabat:      { budget: "800–1800 MAD/day", weather: "23°C · Sunny",   rating: 4.6, time: "1–2 days" },
  Agadir:     { budget: "900–2000 MAD/day", weather: "28°C · Sunny",   rating: 4.6, time: "3–6 days" },
  Tangier:    { budget: "700–1500 MAD/day", weather: "22°C · Breezy",  rating: 4.5, time: "1–3 days" },
  Ouarzazate: { budget: "700–1600 MAD/day", weather: "30°C · Dry",     rating: 4.7, time: "2–4 days" },
};

/* ── AI Route suggestions ── */
const AI_ROUTES = [
  { label: "Imperial Cities",  cities: ["Casablanca","Rabat","Meknes","Fes","Marrakech"], color: "#06b6d4" },
  { label: "Desert & Sahara",  cities: ["Marrakech","Ouarzazate","Ait Ben Haddou","Merzouga","Zagora"], color: "#f59e0b" },
  { label: "Northern Coast",   cities: ["Tangier","Asilah","Chefchaouen","Tetouan","Al Hoceima"], color: "#a855f7" },
  { label: "Atlantic Escape",  cities: ["Casablanca","El Jadida","Essaouira","Agadir","Legzira"], color: "#22c55e" },
];

/* ── Custom glowing SVG marker ── */
function makeGlowIcon(color, glow, isSelected) {
  const size = isSelected ? 20 : 14;
  const ring = isSelected ? 32 : 24;
  const svg = `
    <svg width="${ring}" height="${ring}" viewBox="0 0 ${ring} ${ring}" xmlns="http://www.w3.org/2000/svg">
      ${isSelected ? `<circle cx="${ring/2}" cy="${ring/2}" r="${ring/2-1}" fill="${color}22" stroke="${color}" stroke-width="1.5"/>` : ""}
      <circle cx="${ring/2}" cy="${ring/2}" r="${size/2}" fill="${color}" opacity="0.9"/>
      <circle cx="${ring/2}" cy="${ring/2}" r="${size/2-2}" fill="white" opacity="0.4"/>
    </svg>`;
  return L.divIcon({
    html: `<div style="filter:drop-shadow(0 0 ${isSelected?8:4}px ${glow})">${svg}</div>`,
    className: "",
    iconSize: [ring, ring],
    iconAnchor: [ring/2, ring/2],
  });
}

/* ── Fly to city helper ── */
function FlyTo({ city }) {
  const map = useMap();
  const prevRef = useRef(null);
  useEffect(() => {
    if (!city || prevRef.current === city.name) return;
    prevRef.current = city.name;
    try { map.flyTo([city.lat, city.lng], 9, { duration: 1.8 }); } catch {}
  }, [city, map]);
  return null;
}

/* ── Map tile switcher ── */
function TileSwitch({ dark }) {
  const map = useMap();
  useEffect(() => {
    map.eachLayer(l => { if (l instanceof L.TileLayer) map.removeLayer(l); });
    const url = dark
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
    L.tileLayer(url, { attribution: "© OpenStreetMap © CARTO", maxZoom: 19 }).addTo(map);
  }, [dark, map]);
  return null;
}

/* ── Loading overlay ── */
function MapLoadingOverlay() {
  const [step, setStep] = useState(0);
  const steps = ["Connecting to Morocco AI", "Loading destinations", "Rendering routes", "Map ready"];
  useEffect(() => {
    const t = setInterval(() => setStep(s => Math.min(s + 1, steps.length - 1)), 600);
    return () => clearInterval(t);
  }, []);
  return (
    <motion.div
      initial={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="absolute inset-0 z-[9999] flex flex-col items-center justify-center rounded-2xl"
      style={{ background: "rgba(8,10,18,0.92)", backdropFilter: "blur(16px)" }}
    >
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-500/20 to-purple-500/20"
      >
        <Globe className="h-6 w-6 text-cyan-400" />
      </motion.div>
      <AnimatePresence mode="wait">
        <motion.p key={step}
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
          className="text-sm font-medium text-white/80"
        >{steps[step]}</motion.p>
      </AnimatePresence>
      <div className="mt-4 h-1 w-32 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"
          animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </motion.div>
  );
}

/* ── Destination sidebar card ── */
const DestCard = memo(function DestCard({ city, selected, onClick }) {
  const meta = TYPE_META[city.type] || TYPE_META.City;
  const Icon = meta.icon;

  const destItem = {
    id: generateStableFavoriteId("destination", city.name, city.name),
    type: "destination",
    title: city.name,
    location: "Morocco",
    image: null,
    description: `A beautiful ${city.type.toLowerCase()} destination in Morocco.`,
  };

  return (
    <div className="relative group">
      <motion.button
      whileHover={{ x: 4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full text-left rounded-2xl border transition-all duration-250 overflow-hidden group ${
        selected
          ? "border-cyan-400/40 bg-cyan-500/8 shadow-lg shadow-cyan-500/10"
          : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.12] hover:bg-white/[0.04]"
      }`}
    >
      <div className="flex items-center gap-3 p-3">
        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl">
          <SmartImage src={null} text={city.name} alt={city.name} className="h-12 w-12 rounded-xl" zoom />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold truncate ${selected ? "text-cyan-300" : ""}`}>{city.name}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} />
            <p className="text-[10px] text-muted-foreground">{city.type}</p>
          </div>
        </div>
        {selected && <ChevronRight className="h-3.5 w-3.5 text-cyan-400 flex-shrink-0" />}
      </div>
    </motion.button>
    
    <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
      <FavoriteButton item={destItem} className="scale-75 shadow-md" />
    </div>
  </div>
  );
});

export default function ExploreMap() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(MOROCCO_DESTINATIONS[0]);
  const [mapReady, setMapReady] = useState(false);
  const [darkMap, setDarkMap] = useState(true);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [activeRoute, setActiveRoute] = useState(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const mapRef = useRef(null);

  // Filtered destinations
  const filtered = useMemo(() => {
    return MOROCCO_DESTINATIONS.filter(c => {
      const matchType = filter === "All" || c.type === filter;
      const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase());
      return matchType && matchSearch;
    });
  }, [filter, search]);

  // Route polyline points
  const routePositions = useMemo(() => {
    if (!activeRoute) return [];
    return activeRoute.cities
      .map(name => MOROCCO_DESTINATIONS.find(d => d.name === name))
      .filter(Boolean)
      .map(d => [d.lat, d.lng]);
  }, [activeRoute]);

  const cityInfo = CITY_INFO[selected?.name] || { budget: "800–1600 MAD/day", weather: "24°C", rating: 4.7, time: "2–4 days" };
  const selMeta = TYPE_META[selected?.type] || TYPE_META.City;

  // Memoize glow icons keyed by "cityName-isSelected" to avoid SVG re-creation on every render
  const glowIconCache = useMemo(() => {
    const cache = {};
    MOROCCO_DESTINATIONS.filter(c => typeof c.lat === "number").forEach(city => {
      const meta = TYPE_META[city.type] || TYPE_META.City;
      cache[`${city.name}-0`] = makeGlowIcon(meta.color, meta.glow, false);
      cache[`${city.name}-1`] = makeGlowIcon(meta.color, meta.glow, true);
    });
    return cache;
  }, []); // built once — markers never change

  const handleDestCardClick = useCallback((city) => {
    setSelected(city);
    setImgLoaded(false);
  }, []);

  const handleMarkerClick = useCallback((city) => {
    setSelected(city);
    setImgLoaded(false);
  }, []);

  const handleRouteToggle = useCallback((route) => {
    setActiveRoute(prev => prev?.label === route.label ? null : route);
  }, []);

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">

      {/* ── LEFT SIDEBAR ── */}
      <motion.div
        initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex w-72 flex-shrink-0 flex-col border-r border-white/[0.06] bg-background/80 backdrop-blur-xl xl:w-80"
      >
        {/* Header */}
        <div className="border-b border-white/[0.06] p-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/10">
              <Globe className="h-3.5 w-3.5 text-cyan-400" />
            </div>
            <h1 className="text-sm font-bold">Explore Morocco</h1>
          </div>
          <p className="text-[10px] text-muted-foreground pl-9">
            {MOROCCO_DESTINATIONS.length} destinations · AI route planner
          </p>

          {/* Search */}
          <div className="mt-3 relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search destinations…"
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] py-2 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-cyan-400/30 transition-colors"
            />
          </div>

          {/* Type filter chips */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {TYPE_TAGS.map(tag => (
              <button
                key={tag}
                onClick={() => setFilter(tag)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-medium border transition-all duration-200 ${
                  filter === tag
                    ? "border-cyan-400/40 bg-cyan-500/10 text-cyan-300"
                    : "border-white/[0.07] bg-transparent text-muted-foreground hover:border-white/[0.14]"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* AI Routes */}
        <div className="border-b border-white/[0.06] p-3">
          <p className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 px-1">
            <Zap className="inline h-2.5 w-2.5 mr-1 text-cyan-400" />AI Routes
          </p>
          <div className="space-y-1">
            {AI_ROUTES.map(route => (
              <button
                key={route.label}
                onClick={() => handleRouteToggle(route)}
                className={`w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs transition-all duration-200 text-left border ${
                  activeRoute?.label === route.label
                    ? "border-white/[0.12] bg-white/[0.06]"
                    : "border-transparent hover:bg-white/[0.04]"
                }`}
              >
                <div className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: route.color, boxShadow: `0 0 6px ${route.color}` }} />
                <span className="font-medium">{route.label}</span>
                <span className="ml-auto text-[10px] text-muted-foreground">{route.cities.length} stops</span>
              </button>
            ))}
          </div>
        </div>

        {/* Destinations list */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          <p className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 px-1">
            {filtered.length} Destinations
          </p>
          {filtered.map(city => (
            <DestCard
              key={city.name}
              city={city}
              selected={selected?.name === city.name}
              onClick={() => handleDestCardClick(city)}
            />
          ))}
        </div>
      </motion.div>

      {/* ── MAP AREA ── */}
      <div className="relative flex-1 flex flex-col">
        {/* Map toolbar */}
        <div className="absolute top-3 left-3 right-3 z-[1000] flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-2xl border border-white/[0.1] bg-background/85 backdrop-blur-xl px-3 py-2 shadow-lg">
            <MapPin className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-xs font-semibold">{selected?.name || "Morocco"}</span>
            {activeRoute && (
              <>
                <span className="text-muted-foreground mx-1">·</span>
                <Route className="h-3.5 w-3.5" style={{ color: activeRoute.color }} />
                <span className="text-xs" style={{ color: activeRoute.color }}>{activeRoute.label}</span>
                <button onClick={() => setActiveRoute(null)} className="ml-1 text-muted-foreground hover:text-foreground">
                  <X className="h-3 w-3" />
                </button>
              </>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setDarkMap(d => !d)}
              className="rounded-2xl border border-white/[0.1] bg-background/85 backdrop-blur-xl px-3 py-2 text-xs font-medium shadow-lg hover:bg-white/[0.08] transition-colors flex items-center gap-1.5"
            >
              {darkMap ? "🌙 Dark" : "☀️ Light"}
            </button>
            <button
              onClick={() => navigate("/create-trip")}
              className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 backdrop-blur-xl px-3 py-2 text-xs font-semibold text-cyan-300 shadow-lg hover:bg-cyan-500/20 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="h-3 w-3" />
              Plan AI Trip
            </button>
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <AnimatePresence>
            {!mapReady && <MapLoadingOverlay />}
          </AnimatePresence>
          <MapContainer
            center={[31.7, -7.09]} zoom={6}
            className="h-full w-full"
            whenReady={() => setMapReady(true)}
            ref={mapRef}
            zoomControl={false}
          >
            <TileSwitch dark={darkMap} />
            <FlyTo city={selected} />

            {/* Route polyline */}
            {routePositions.length > 1 && (
              <Polyline
                positions={routePositions}
                color={activeRoute?.color || "#06b6d4"}
                weight={3}
                opacity={0.85}
                dashArray="8 4"
              />
            )}

            {/* Markers */}
            {MOROCCO_DESTINATIONS.filter(c => typeof c.lat === "number").map(city => {
              const isSel = selected?.name === city.name;
              return (
                <Marker
                  key={city.name}
                  position={[city.lat, city.lng]}
                  icon={glowIconCache[`${city.name}-${isSel ? 1 : 0}`]}
                  eventHandlers={{ click: () => handleMarkerClick(city) }}
                >
                  <Popup className="premium-popup">
                    <div className="p-1 min-w-[140px]">
                      <p className="font-bold text-sm">{city.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{city.type}</p>
                      <button
                        onClick={() => navigate("/create-trip")}
                        className="mt-2 w-full rounded-lg bg-cyan-500 py-1.5 text-xs font-semibold text-white hover:bg-cyan-400 transition-colors"
                      >
                        Plan trip here
                      </button>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {/* ── DETAIL PANEL (bottom) ── */}
        <AnimatePresence mode="wait">
          {selected && (
            <motion.div
              key={selected.name}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="border-t border-white/[0.06] bg-background/90 backdrop-blur-2xl"
            >
              <div className="flex items-stretch gap-0 max-h-[200px]">
                {/* City image */}
                <div className="relative w-48 flex-shrink-0 overflow-hidden">
                  <SmartImage
                    src={null} text={selected.name} alt={selected.name}
                    className="h-full w-full" zoom
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/80" />
                  </SmartImage>
                </div>

                {/* Info */}
                <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="h-2 w-2 rounded-full" style={{ background: selMeta.color, boxShadow: `0 0 6px ${selMeta.color}` }} />
                          <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{selected.type}</span>
                        </div>
                        <h2 className="text-xl font-bold tracking-tight">{selected.name}</h2>
                      </div>
                      <div className="flex items-center gap-1 text-amber-400 flex-shrink-0">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        <span className="text-sm font-bold">{cityInfo.rating}</span>
                      </div>
                    </div>

                    {/* Stats row */}
                    <div className="mt-2 flex flex-wrap gap-3">
                      {[
                        { icon: DollarSign, label: cityInfo.budget },
                        { icon: Clock, label: cityInfo.time },
                        { icon: Compass, label: cityInfo.weather },
                      ].map(({ icon: Icon, label }) => (
                        <div key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Icon className="h-3 w-3 text-cyan-400/70" />
                          <span>{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="flex items-center gap-2 mt-3">
                    <motion.button
                      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => navigate("/create-trip")}
                      className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/35 transition-all"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Plan AI trip to {selected.name}
                      <ArrowRight className="h-3 w-3" />
                    </motion.button>
                    <button
                      onClick={() => {
                        const r = AI_ROUTES.find(rt => rt.cities.includes(selected.name));
                        if (r) setActiveRoute(r);
                      }}
                      className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs font-medium hover:bg-white/[0.08] transition-colors"
                    >
                      <Route className="h-3 w-3" />
                      Show route
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
