import { useMemo, useState } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { motion } from "framer-motion";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MOROCCO_DESTINATIONS, getMoroccoImageByText } from "@/service/moroccoData";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

const icon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function FlyToCity({ city }) {
  const map = useMap();
  if (city && typeof city.lat === "number" && typeof city.lng === "number") {
    try {
      map.flyTo([city.lat, city.lng], 8, { duration: 1.6 });
    } catch {
      // Silently fail if map is not ready
    }
  }
  return null;
}

function ExploreMap() {
  const navigate = useNavigate();
  const [selectedCity, setSelectedCity] = useState(
    MOROCCO_DESTINATIONS?.[0] || null
  );
  const [mapReady, setMapReady] = useState(false);

  const routePoints = useMemo(
    () =>
      (MOROCCO_DESTINATIONS || [])
        .slice(0, 6)
        .filter((item) => typeof item?.lat === "number" && typeof item?.lng === "number")
        .map((item) => [item.lat, item.lng]),
    []
  );

  const safeDestinations = Array.isArray(MOROCCO_DESTINATIONS)
    ? MOROCCO_DESTINATIONS
    : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-8">
      <div className="glass-panel cinematic-gradient rounded-3xl p-6">
        <h1 className="text-3xl font-semibold">Explore Morocco Map</h1>
        <p className="mt-2 text-muted-foreground">
          Fly between iconic destinations and discover routes for cinematic
          Morocco journeys.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="glass-panel max-h-[560px] space-y-3 overflow-y-auto p-4">
          {safeDestinations.map((city) => (
            <motion.button
              whileHover={{ x: 3 }}
              key={city.name}
              onClick={() => setSelectedCity(city)}
              className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                selectedCity?.name === city.name
                  ? "border-primary bg-primary/10"
                  : "border-white/10"
              }`}
            >
              <p className="font-medium">{city.name}</p>
              <p className="text-xs text-muted-foreground">{city.type}</p>
            </motion.button>
          ))}
        </div>

        <div className="glass-panel md:col-span-2 relative">
          {!mapReady && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-background/60 backdrop-blur-sm">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}
          <MapContainer
            center={[31.7, -7.09]}
            zoom={6}
            className="h-[560px] w-full rounded-2xl"
            whenReady={() => setMapReady(true)}
          >
            <FlyToCity city={selectedCity} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {safeDestinations
              .filter((city) => typeof city?.lat === "number" && typeof city?.lng === "number")
              .map((city) => (
                <Marker
                  key={city.name}
                  position={[city.lat, city.lng]}
                  icon={icon}
                >
                  <Popup>
                    <div className="space-y-2">
                      <p className="font-semibold">{city.name}</p>
                      <p className="text-xs">{city.type}</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            {routePoints.length > 1 && (
              <Polyline
                positions={routePoints}
                color="#06b6d4"
                weight={4}
                opacity={0.75}
              />
            )}
          </MapContainer>
        </div>
      </div>

      {selectedCity && (
        <div className="glass-panel grid grid-cols-1 gap-4 p-4 md:grid-cols-3">
          <img
            src={getMoroccoImageByText(selectedCity.name)}
            alt={selectedCity.name}
            className="h-48 w-full rounded-2xl object-cover"
            onError={(e) => {
              e.currentTarget.src = "/placeholder.jpg";
            }}
          />
          <div className="md:col-span-2">
            <h2 className="text-2xl font-semibold">{selectedCity.name}</h2>
            <p className="mt-2 text-muted-foreground">
              Destination type: {selectedCity.type}. Use this as a start or stop
              in your generated AI route.
            </p>
            <Button
              className="mt-4"
              onClick={() => navigate("/create-trip")}
            >
              Build AI itinerary for {selectedCity.name}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExploreMap;
