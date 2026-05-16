import { memo } from "react";
import { motion } from "framer-motion";
import PlaceCardItem from "./PlaceCardItem";
import { CalendarDays, MapPin } from "lucide-react";

function PlacesToVisit({ trip }) {
  const itinerary = trip?.tripData?.itinerary || [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
      className="mt-8"
    >
      <div className="flex items-center gap-2.5 mb-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <CalendarDays className="h-4 w-4 text-cyan-400" />
        </div>
        <div>
          <h2 className="font-bold text-lg">Day-by-Day Itinerary</h2>
          <p className="text-xs text-muted-foreground">{itinerary.length} days planned</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative space-y-8 pl-6 timeline-line">
        {itinerary.map((dayItem, dayIndex) => (
          <motion.div
            key={`${dayItem?.day || "day"}-${dayIndex}`}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: (dayIndex % 3) * 0.08, duration: 0.45 }}
            className="relative"
          >
            {/* Timeline dot */}
            <div className="absolute -left-[30px] top-1 timeline-dot" />

            {/* Day header */}
            <div className="mb-4 flex items-center gap-3">
              <div className="glass-panel flex items-center gap-2 rounded-2xl px-3.5 py-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  {dayItem?.day || `Day ${dayIndex + 1}`}
                </span>
                {dayItem?.theme && (
                  <>
                    <span className="text-muted-foreground/40">·</span>
                    <span className="text-xs text-muted-foreground">{dayItem.theme}</span>
                  </>
                )}
              </div>
              {dayItem?.best_time && (
                <span className="text-[11px] text-muted-foreground hidden md:block">
                  Best: {dayItem.best_time}
                </span>
              )}
            </div>

            {/* Places grid */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {(dayItem?.plan || []).map((place, placeIndex) => (
                <div key={`${place?.place || "place"}-${placeIndex}`}>
                  {place?.time && (
                    <div className="mb-1.5 flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold text-cyan-400/80 uppercase tracking-wider">
                        {place.time}
                      </span>
                    </div>
                  )}
                  <PlaceCardItem place={place} index={dayIndex * 4 + placeIndex} />
                </div>
              ))}
            </div>
          </motion.div>
        ))}

        {itinerary.length === 0 && (
          <div className="glass-panel p-8 text-center text-sm text-muted-foreground rounded-2xl">
            No itinerary data found for this trip.
          </div>
        )}
      </div>
    </motion.section>
  );
}

export default memo(PlacesToVisit);