import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Polyline, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { getWeatherFallback, getWeatherForCoords } from "@/services/weather";
import { Loader2 } from "lucide-react";

const icon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const parseCoords = (value) => {
  if (!value || typeof value !== "string") return null;
  const parts = value.split(",").map((v) => v.trim());
  if (parts.length < 2) return null;
  const lat = Number(parts[0]);
  const lng = Number(parts[1]);
  if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
  return null;
};

function TripRouteMap({ trip }) {
  const destination =
    trip?.userSelection?.location || trip?.destination || "Morocco";

  const points = useMemo(() => {
    try {
      const itinerary = trip?.tripData?.itinerary || [];
      const coords = [];
      itinerary.forEach((day) => {
        (day?.plan || []).forEach((item) => {
          const parsed = parseCoords(item?.geo_coordinates);
          if (parsed) coords.push([parsed.lat, parsed.lng]);
        });
      });
      return coords.slice(0, 10);
    } catch {
      return [];
    }
  }, [trip]);

  const defaultCenter = points[0] || [31.6295, -7.9811];
  const hasRoute = points.length > 1;
  const firstCoord =
    points[0] ? { lat: points[0][0], lng: points[0][1] } : null;

  const [weather, setWeather] = useState(() => getWeatherFallback(destination));
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!firstCoord) return;

    setWeatherLoading(true);
    getWeatherForCoords(firstCoord)
      .then((live) => {
        if (!cancelled && live) setWeather(live);
      })
      .catch(() => {
        // Keep fallback weather
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [firstCoord?.lat, firstCoord?.lng]);

  if (mapError) {
    return (
      <section className="glass-panel mt-8 rounded-3xl p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Map could not be loaded. Weather: {weather?.label || "N/A"} •{" "}
          {weather?.tempC || "--"}°C
        </p>
      </section>
    );
  }

  return (
    <section className="glass-panel mt-8 overflow-hidden rounded-3xl">
      <div className="flex flex-col gap-2 border-b border-white/10 p-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-lg font-semibold">Route preview</h3>
          <p className="text-sm text-muted-foreground">
            A lightweight route visualization. (If AI doesn't provide
            coordinates, we gracefully default.)
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm">
          {weatherLoading && (
            <Loader2 className="h-3 w-3 animate-spin" />
          )}
          Weather: {weather?.label || "N/A"} • {weather?.tempC ?? "--"}°C
          {weather?.windKmh ? ` • Wind ${weather.windKmh}km/h` : ""}
        </div>
      </div>

      <MapContainer
        center={defaultCenter}
        zoom={6}
        className="h-[360px] w-full"
        whenReady={() => {}}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          errorTileUrl=""
        />
        {points.map((pt, index) => (
          <Marker
            key={`${pt[0]}-${pt[1]}-${index}`}
            position={pt}
            icon={icon}
          />
        ))}
        {hasRoute && (
          <Polyline
            positions={points}
            color="#94a3b8"
            weight={4}
            opacity={0.85}
          />
        )}
      </MapContainer>
    </section>
  );
}

export default TripRouteMap;
