import { memo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, ExternalLink, MapPin, Ticket } from "lucide-react";
import SmartImage from "@/components/custom/SmartImage";
import FavoriteButton from "@/components/custom/FavoriteButton";
import { generateStableFavoriteId, guessFavoriteCategory } from "@/services/favoritesStorage";
import { getImageFallbackChain } from "@/services/moroccoData";

function PlaceCardItem({ place, index = 0 }) {
  if (!place) return null;

  // Context-aware: combine place name + details + time to resolve the best image
  const contextStr = `${place?.place || ""} ${place?.details || ""} ${place?.time || ""}`;
  const fallbackChain = getImageFallbackChain(place?.place, contextStr);
  const primarySrc = place?.image_url || fallbackChain[0] || null;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    place?.place || ""
  )}`;

  const category = guessFavoriteCategory(place?.place, place?.details);
  const placeItem = {
    id: generateStableFavoriteId(category, place?.place, place?.place),
    type: category,
    title: place?.place,
    location: place?.place || "",
    image: primarySrc,
    description: place?.details || "",
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: (index % 4) * 0.06, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -3, scale: 1.005 }}
      className="group"
    >
      <Link to={mapsUrl} target="_blank">
        <div className="glass-panel flex gap-4 overflow-hidden p-3 cursor-pointer transition-all duration-300 hover:border-white/[0.16] hover:shadow-xl hover:shadow-black/20 dark:hover:shadow-cyan-500/5">
          {/* Image with shimmer + fallback */}
          <SmartImage
            src={primarySrc}
            text={place?.place}
            alt={place?.place}
            className="h-[100px] w-[100px] flex-shrink-0 rounded-xl md:h-[120px] md:w-[120px]"
            zoom
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-transparent to-black/30 pointer-events-none" />
            
            {/* Favorite Button Overlay */}
            <FavoriteButton 
              item={placeItem} 
              className="absolute -top-1 -right-1 scale-75 shadow-lg shadow-black/50" 
            />
          </SmartImage>

          {/* Info */}
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <h3 className="font-semibold leading-snug text-sm md:text-base line-clamp-1 group-hover:text-foreground transition-colors">
              {place?.place}
            </h3>
            {place?.details && (
              <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                {place.details}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
              {place?.ticket_pricing && (
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Ticket className="h-3 w-3 flex-shrink-0 text-amber-400/70" />
                  {place.ticket_pricing}
                </span>
              )}
              {place?.time && (
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock className="h-3 w-3 flex-shrink-0 text-purple-400/70" />
                  {place.time}
                </span>
              )}
              <span className="flex items-center gap-1 text-[10px] text-cyan-400/80 group-hover:text-cyan-400 transition-colors">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                View on Maps
                <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default memo(PlaceCardItem);