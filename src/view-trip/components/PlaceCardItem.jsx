import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { getMoroccoImageByText } from "@/service/moroccoData";
import { Clock, ExternalLink, MapPin, Ticket } from "lucide-react";

function PlaceCardItem({ place, index = 0 }) {
  if (!place) return null;

  const photoUrl = place?.image_url || getMoroccoImageByText(place?.place);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place?.place || "")}`;

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      whileHover={{ y: -2 }}
    >
      <Link to={mapsUrl} target="_blank">
        <div className="glass-panel flex gap-4 overflow-hidden p-3 cursor-pointer transition-all duration-300 hover:border-white/[0.14]">
          {/* Image */}
          <div className="relative h-[100px] w-[100px] flex-shrink-0 overflow-hidden rounded-xl md:h-[120px] md:w-[120px]">
            <img
              src={photoUrl}
              alt={place?.place}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
              onError={(e) => { e.currentTarget.style.opacity = "0.3"; }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/30" />
          </div>

          {/* Info */}
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <h3 className="font-semibold leading-snug text-sm md:text-base line-clamp-1">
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
                  <Ticket className="h-3 w-3 flex-shrink-0" />
                  {place.ticket_pricing}
                </span>
              )}
              {place?.time && (
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock className="h-3 w-3 flex-shrink-0" />
                  {place.time}
                </span>
              )}
              <span className="flex items-center gap-1 text-[10px] text-cyan-400/80">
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

export default PlaceCardItem;