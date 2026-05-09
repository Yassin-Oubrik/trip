import { motion } from "framer-motion";
import HotelCardItem from "./HotelCardItem";
import { Building2 } from "lucide-react";

function Hotels({ trip }) {
  const hotels = trip?.tripData?.hotel_options || [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="mt-8"
    >
      <div className="flex items-center gap-2.5 mb-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20">
          <Building2 className="h-4 w-4 text-amber-400" />
        </div>
        <div>
          <h2 className="font-bold text-lg">Hotels & Riads</h2>
          <p className="text-xs text-muted-foreground">
            {hotels.length} curated accommodation{hotels.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {hotels.length === 0 ? (
        <div className="glass-panel p-8 text-center text-sm text-muted-foreground rounded-2xl">
          No hotels found for this trip.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {hotels.map((hotel, index) => (
            <HotelCardItem
              key={`${hotel?.name || "hotel"}-${index}`}
              hotel={hotel}
              index={index}
            />
          ))}
        </div>
      )}
    </motion.section>
  );
}

export default Hotels;