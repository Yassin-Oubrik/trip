import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getAllFavorites } from "@/services/favoritesStorage";
import FavoriteCard from "./FavoriteCard";

const FILTER_TABS = ["All", "Trips", "Destinations", "Hotels", "Dining", "Experiences"];

function FavoritesSection() {
  const [favorites, setFavorites] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");

  const loadFavorites = () => {
    setFavorites(getAllFavorites());
  };

  useEffect(() => {
    loadFavorites();
    const handleStorageChange = () => loadFavorites();
    
    window.addEventListener("amudux:favorites:changed", handleStorageChange);
    return () => window.removeEventListener("amudux:favorites:changed", handleStorageChange);
  }, []);

  const filteredFavorites = useMemo(() => {
    if (activeFilter === "All") return favorites;
    // Map UI filters to data types
    const typeMap = {
      Trips: "trip",
      Destinations: "destination",
      Hotels: "hotel",
      Dining: "restaurant",
      Experiences: "experience",
    };
    const targetType = typeMap[activeFilter];
    return favorites.filter((f) => f.type === targetType);
  }, [favorites, activeFilter]);

  return (
    <div className="glass-panel p-4 md:p-6 min-h-[400px]">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-xl font-semibold text-white">Your Saved Horizons</h2>
          <p className="text-sm text-muted-foreground">Manage your favorite trips, places, and stays.</p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 rounded-full bg-black/40 p-1 backdrop-blur-md border border-white/5">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeFilter === tab ? "text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              {activeFilter === tab && (
                <motion.div
                  layoutId="activeFavFilter"
                  className="absolute inset-0 rounded-full bg-cyan-600/80 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                />
              )}
              <span className="relative z-10">{tab}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {filteredFavorites.length > 0 ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredFavorites.map((fav) => (
              <FavoriteCard key={fav.id} favorite={fav} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/20 p-12 text-center"
          >
            <div className="mb-4 rounded-full bg-cyan-950/50 p-4 text-cyan-500">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white">No {activeFilter.toLowerCase()} found</h3>
            <p className="mt-2 text-sm text-gray-400">
              When you explore Morocco or plan trips, click the heart icon to save them here.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default FavoritesSection;
