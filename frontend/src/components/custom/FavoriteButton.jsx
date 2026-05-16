import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";
import { isFavorite, toggleFavorite } from "@/services/favoritesStorage";
import { toast } from "sonner";

/**
 * Reusable Favorite Button that safely intercepts clicks and interacts with the global favorite system.
 */
function FavoriteButton({ item, className = "" }) {
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    if (item && item.id) {
      setFavorite(isFavorite(item.id));
    }
  }, [item]);

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!item || !item.id) {
       toast.error("Cannot save this item yet");
       return;
    }

    const nextState = toggleFavorite(item);
    setFavorite(nextState);
    toast(nextState ? `Saved to ${item.type}s` : `Removed from ${item.type}s`);
  };

  if (!item) return null;

  return (
    <motion.button
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.9 }}
      onClick={handleToggle}
      className={`group flex h-8 w-8 items-center justify-center rounded-full bg-black/40 backdrop-blur-md border border-white/20 transition-all hover:bg-black/60 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] z-50 ${className}`}
      aria-label="Toggle Favorite"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={favorite ? "filled" : "empty"}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <Heart 
            className={`h-4 w-4 transition-colors duration-300 ${
              favorite 
                ? "fill-cyan-400 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" 
                : "text-white/80 group-hover:text-white"
            }`} 
          />
        </motion.div>
      </AnimatePresence>
    </motion.button>
  );
}

export default FavoriteButton;
