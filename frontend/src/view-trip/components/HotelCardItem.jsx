import { memo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { getMoroccoImageByText } from "@/services/moroccoData";
import { ExternalLink, MapPin, Star, DollarSign } from "lucide-react";
import SmartImage from "@/components/custom/SmartImage";
import FavoriteButton from "@/components/custom/FavoriteButton";
import { generateStableFavoriteId } from "@/services/favoritesStorage";
import { getImageFallbackChain } from "@/services/moroccoData";

function HotelCardItem({ hotel, index = 0 }) {
  if (!hotel) return null;

  // Contextual image chain: try hotel-specific imagery first, then city imagery
  const contextStr = `${hotel?.name || ""} ${hotel?.description || ""} riad hotel`;
  const fallbackChain = getImageFallbackChain(hotel?.address, contextStr);
  const primarySrc = hotel?.image_url || fallbackChain[0] || null;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    (hotel?.name || "") + "," + (hotel?.address || "")
  )}`;

  const rating = parseFloat(hotel?.rating) || 0;
  const stars = Math.round(Math.min(Math.max(rating, 0), 5));

  const hotelItem = {
    id: generateStableFavoriteId("hotel", hotel?.name, hotel?.address),
    type: "hotel",
    title: hotel?.name,
    location: hotel?.address || "",
    image: primarySrc,
    description: `A ${stars}-star stay starting at ${hotel?.price || "standard rates"}.`,
    rating: hotel?.rating,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.08, duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -6, scale: 1.01 }}
      className="group"
    >
      <Link to={mapsUrl} target="_blank">
        <div className="glass-panel overflow-hidden cursor-pointer transition-all duration-400 hover:border-white/[0.18] hover:shadow-2xl hover:shadow-black/30 dark:hover:shadow-cyan-500/5">
          {/* Image with shimmer + cinematic zoom */}
          <SmartImage
            src={primarySrc}
            text={hotel?.name || hotel?.address}
            alt={hotel?.name}
            className="h-[190px]"
            zoom
          >
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent pointer-events-none" />
            {/* Price badge */}
            <div className="absolute top-2.5 right-2.5 z-10">
              <span className="rounded-full border border-white/[0.14] bg-background/75 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md shadow-sm">
                {hotel?.price || "See rates"}
              </span>
            </div>
            {/* Glow on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-t from-cyan-500/10 to-transparent pointer-events-none" />
            
            {/* Favorite Button */}
            <FavoriteButton 
              item={hotelItem} 
              className="absolute top-2.5 left-2.5" 
            />
          </SmartImage>

          {/* Info */}
          <div className="p-3.5">
            <h3 className="font-semibold text-sm leading-snug line-clamp-1 group-hover:text-foreground transition-colors">
              {hotel?.name}
            </h3>
            {hotel?.address && (
              <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                <MapPin className="h-3 w-3 flex-shrink-0 text-cyan-500/60" />
                <span className="truncate">{hotel.address}</span>
              </p>
            )}
            <div className="mt-2.5 flex items-center justify-between">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 transition-all ${
                      i < stars
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground/25"
                    }`}
                  />
                ))}
                {rating > 0 && (
                  <span className="ml-1.5 text-[10px] text-muted-foreground font-medium">
                    {hotel.rating}
                  </span>
                )}
              </div>
              <ExternalLink className="h-3 w-3 text-muted-foreground/50 group-hover:text-cyan-400 transition-colors duration-300" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default memo(HotelCardItem);
