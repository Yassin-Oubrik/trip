import { motion } from "framer-motion";
import { ArrowRight, MapPin, Sparkles, Star } from "lucide-react";
import { Button } from "../ui/button";
import { Link } from "react-router-dom";
import SmartImage from "./SmartImage";

const DESTINATIONS = [
  { name: "Marrakech", tag: "Imperial City", color: "from-orange-500/15 to-rose-500/8" },
  { name: "Chefchaouen", tag: "Blue Pearl", color: "from-blue-500/15 to-cyan-500/8" },
  { name: "Merzouga", tag: "Sahara Gateway", color: "from-amber-500/15 to-yellow-500/8" },
  { name: "Essaouira", tag: "Atlantic Coast", color: "from-teal-500/15 to-emerald-500/8" },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
};

function Hero() {
  return (
    <section className="mx-auto mt-6 max-w-7xl px-4 md:mt-10 md:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14 items-center">

        {/* Left — Text */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          <motion.div variants={item}>
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/5 px-4 py-1.5 text-xs font-medium text-cyan-400/80 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Cinematic Morocco AI Tourism Platform
            </span>
          </motion.div>

          <motion.h1
            variants={item}
            className="text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl xl:text-6xl"
          >
            Plan premium
            <br />
            <span className="text-gradient">Morocco journeys</span>
            <br />
            with immersive AI.
          </motion.h1>

          <motion.p
            variants={item}
            className="max-w-md text-base text-muted-foreground leading-relaxed"
          >
            From riads and medinas to desert camps and coastal escapes —
            generate smart day-by-day itineraries with luxury-level UX and
            reliable fallback planning.
          </motion.p>

          <motion.div variants={item} className="flex flex-wrap items-center gap-3">
            <Link to="/create-trip">
              <Button
                size="lg"
                className="group rounded-full h-12 px-6 font-semibold gap-2 bg-gradient-to-r from-cyan-500 to-purple-500 border-0 text-white shadow-xl shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all duration-300 hover:scale-[1.03]"
              >
                <Sparkles className="h-4 w-4" />
                Launch AI Planner
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/explore-map">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full h-12 px-6 font-semibold border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/[0.2] transition-all duration-300"
              >
                <MapPin className="mr-2 h-4 w-4" />
                Explore Morocco
              </Button>
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div variants={item} className="flex items-center gap-6 pt-2">
            {[
              { value: "28+", label: "Destinations" },
              { value: "AI", label: "Powered" },
              { value: "Free", label: "To start" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-lg font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
            <div className="ml-4 flex -space-x-2">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-7 w-7 rounded-full border-2 border-background bg-gradient-to-br from-cyan-400/40 to-purple-400/40"
                />
              ))}
              <div className="flex h-7 items-center rounded-full border-2 border-background bg-white/10 px-2 text-[10px] font-medium">
                +2k
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right — Hero visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="relative"
        >
          {/* Main hero image card */}
          <div className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.03] shadow-2xl shadow-black/20">
            <div className="absolute inset-0 cinematic-gradient opacity-60 z-10" />
            <SmartImage
              src="/landing.png"
              text="Marrakech"
              alt="Morocco cinematic view"
              className="h-[380px] md:h-[440px]"
              zoom
            >
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent z-10" />
            </SmartImage>

            {/* Floating badge */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between rounded-2xl border border-white/[0.12] bg-background/75 p-3 backdrop-blur-xl shadow-lg"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold">AI Generated Itinerary</p>
                  <p className="text-[10px] text-muted-foreground">Marrakech · 5 days · Luxury</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="h-3 w-3 fill-current" />
                <span className="text-xs font-semibold">4.9</span>
              </div>
            </motion.div>
          </div>

          {/* Destination chips with SmartImage */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {DESTINATIONS.map((dest, i) => (
              <motion.div
                key={dest.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.08, duration: 0.4 }}
                whileHover={{ y: -3, scale: 1.02 }}
                className="group"
              >
                <Link to="/create-trip">
                  <div className={`glass-panel overflow-hidden cursor-pointer transition-all duration-300 hover:border-white/[0.18] bg-gradient-to-br ${dest.color}`}>
                    <SmartImage
                      src={null}
                      text={dest.name}
                      alt={dest.name}
                      className="h-16 w-full"
                      zoom
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
                    </SmartImage>
                    <div className="p-2.5 -mt-1">
                      <p className="text-xs font-bold leading-tight">{dest.name}</p>
                      <p className="text-[9px] text-muted-foreground">{dest.tag}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Ambient glow */}
          <div className="pointer-events-none absolute -inset-20 -z-10 bg-gradient-to-r from-cyan-500/5 via-transparent to-purple-500/5 blur-3xl" />
        </motion.div>
      </div>

      {/* Features row */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        {[
          { emoji: "🛡️", title: "AI Planner Reliability", text: "Automatic fallback, retries, and smart validation." },
          { emoji: "🤖", title: "Ask Morocco AI", text: "Concierge conversation with prompt shortcuts." },
          { emoji: "🗺️", title: "Cinematic Mapping", text: "Interactive destination map with route storytelling." },
          { emoji: "✨", title: "Luxury UX", text: "Premium cards, dark mode, micro-interactions." },
        ].map((feat) => (
          <motion.div
            key={feat.title}
            variants={item}
            whileHover={{ y: -5, scale: 1.01 }}
            className="glass-panel p-4 transition-all duration-300 hover:border-white/[0.14] dark:hover:shadow-lg dark:hover:shadow-cyan-500/5"
          >
            <div className="text-xl mb-3">{feat.emoji}</div>
            <p className="text-sm font-semibold leading-snug">{feat.title}</p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{feat.text}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

export default Hero;