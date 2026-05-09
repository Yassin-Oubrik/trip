import { motion } from "framer-motion";
import { getMoroccoImageByText } from "@/service/moroccoData";
import { CalendarDays, MapPin, Sparkles, Users, Wallet } from "lucide-react";

function InfoSection({ trip }) {
  if (!trip) return null;

  const selection = trip?.userSelection || {};
  const destination = trip?.userSelection?.location || trip?.destination || "";
  const photoUrl = getMoroccoImageByText(destination);

  const badges = [
    { icon: CalendarDays, label: `${selection?.noOfDays || "–"} Days` },
    { icon: Wallet, label: `${selection?.budget || "–"} Budget` },
    { icon: Users, label: selection?.traveler || "–" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Hero image */}
      <div className="relative overflow-hidden rounded-3xl">
        <img
          src={photoUrl}
          alt={destination}
          className="h-[280px] w-full object-cover md:h-[360px]"
          onError={(e) => { e.currentTarget.style.opacity = "0.3"; }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

        {/* Bottom info overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-[11px] text-cyan-300 font-medium uppercase tracking-wider">
              AI Curated Journey
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{destination}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {badges.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.08] px-3 py-1 text-xs backdrop-blur-sm"
              >
                <Icon className="h-3 w-3 opacity-70" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Mock data notice */}
      {trip?.isMockData && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/8 px-4 py-2.5 text-xs text-amber-300"
        >
          <Sparkles className="h-3.5 w-3.5 flex-shrink-0" />
          This is a premium curated itinerary powered by AMUDUX smart fallback — real AI results may vary.
        </motion.div>
      )}
    </motion.div>
  );
}

export default InfoSection;