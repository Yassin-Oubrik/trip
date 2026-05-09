import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import { Link } from "react-router-dom";

function Hero() {
  return (
    <section className="mx-auto mt-8 grid max-w-7xl grid-cols-1 gap-8 px-4 md:mt-14 md:grid-cols-2 md:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="space-y-6"
      >
        <span className="glass-panel inline-flex items-center gap-2 px-4 py-2 text-sm font-medium">
          <Sparkles className="h-4 w-4" />
          Cinematic Morocco AI Tourism Platform
        </span>
        <h1 className="text-4xl font-semibold leading-tight md:text-6xl">
          Plan premium Morocco journeys with an immersive AI concierge.
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          From riads and medinas to desert camps and coastal escapes, generate smart day-by-day
          itineraries with luxury-level UX and reliable fallback planning.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/create-trip">
            <Button size="lg" className="rounded-full">
              Launch AI Planner
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link to="/explore-map">
            <Button size="lg" variant="outline" className="rounded-full">
              Explore Morocco Map
            </Button>
          </Link>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7 }}
        className="glass-panel cinematic-gradient overflow-hidden rounded-3xl p-3"
      >
        <img src="/landing.png" alt="Morocco cinematic view" className="h-full w-full rounded-2xl object-cover" />
      </motion.div>
    </section>
  );
}

export default Hero;