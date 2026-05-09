import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { getMoroccoImageByText } from "@/service/moroccoData";
import { ExternalLink, MapPin, Star, DollarSign } from "lucide-react";

function HotelCardItem({ hotel, index = 0 }) {
  if (!hotel) return null;

  const photoUrl = hotel?.image_url || getMoroccoImageByText(hotel?.name);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((hotel?.name || "") + "," + (hotel?.address || ""))}`;

  const rating = parseFloat(hotel?.rating) || 0;
  const stars = Math.round(Math.min(Math.max(rating, 0), 5));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      whileHover={{ y: -4 }}
    >
      <Link to={mapsUrl} target="_blank">
        <div className="glass-panel overflow-hidden cursor-pointer transition-all duration-300 hover:border-white/[0.14] hover:shadow-lg hover:shadow-black/20">
          {/* Image */}
          <div className="relative h-[180px] overflow-hidden">
            <img
              src={photoUrl}
              alt={hotel?.name}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              onError={(e) => { e.currentTarget.style.opacity = "0.4"; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/70 to-transparent" />
            <div className="absolute top-2.5 right-2.5">
              <span className="rounded-full border border-white/[0.1] bg-background/70 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
                {hotel?.price || "See rates"}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="p-3.5">
            <h3 className="font-semibold text-sm leading-snug">{hotel?.name}</h3>
            {hotel?.address && (
              <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">{hotel.address}</span>
              </p>
            )}
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${i < stars ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
                  />
                ))}
                {rating > 0 && (
                  <span className="ml-1 text-[10px] text-muted-foreground">{hotel.rating}</span>
                )}
              </div>
              <ExternalLink className="h-3 w-3 text-muted-foreground opacity-60" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default HotelCardItem;