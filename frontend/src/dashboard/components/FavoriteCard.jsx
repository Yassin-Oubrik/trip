import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ExternalLink, Heart, Lightbulb, MapPin, Share2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import SmartImage from "@/components/custom/SmartImage";
import { toast } from "sonner";
import { removeFavorite } from "@/services/favoritesStorage";
import { getMoroccoImageByText } from "@/services/moroccoData";

function FavoriteCard({ favorite }) {
  if (!favorite) return null;

  // Resolve contextual image: prefer stored image, then context-aware fallback
  const contextStr = `${favorite.type || ""} ${favorite.title || ""} ${favorite.description || ""}`;
  const resolvedImage = favorite.image || getMoroccoImageByText(favorite.location || "", contextStr);

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/view-trip/${favorite.id}`);
    toast("Link copied to clipboard");
  };

  const handleAIRecommend = () => {
    window.dispatchEvent(
      new CustomEvent("amudux:ai:recommend", {
        detail: { favorite },
      })
    );
  };

  const handleRemove = () => {
    removeFavorite(favorite.id);
    toast("Removed from favorites");
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]"
    >
      {/* Cinematic Image */}
      <div className="relative h-48 w-full overflow-hidden">
        {favorite.type === "trip" ? (
          <Link to={`/view-trip/${favorite.id}`}>
            <SmartImage
              src={resolvedImage}
              alt={favorite.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </Link>
        ) : (
          <SmartImage
            src={resolvedImage}
            alt={favorite.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        
        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="rounded-full bg-black/60 px-2 py-1 text-xs font-medium text-white backdrop-blur-md">
            {favorite.type.charAt(0).toUpperCase() + favorite.type.slice(1)}
          </span>
          {favorite.rating && (
            <span className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs font-medium text-amber-400 backdrop-blur-md">
              <Star className="h-3 w-3 fill-current" />
              {favorite.rating}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-lg font-semibold text-white">
          {favorite.title}
        </h3>
        <p className="mt-1 flex items-center text-sm text-muted-foreground">
          <MapPin className="mr-1 h-3 w-3" />
          {favorite.location}
        </p>
        <p className="mt-3 line-clamp-2 text-sm text-gray-400">
          {favorite.description}
        </p>

        <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2">
          <Button
            size="sm"
            className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white"
            onClick={handleAIRecommend}
          >
            <Lightbulb className="mr-1.5 h-4 w-4" />
            AI Ideas
          </Button>
          
          <div className="flex items-center gap-1">
            {favorite.type === "trip" && (
              <Button size="icon" variant="ghost" asChild>
                <Link to={`/view-trip/${favorite.id}`}>
                  <ExternalLink className="h-4 w-4 text-gray-400 hover:text-white" />
                </Link>
              </Button>
            )}
            <Button size="icon" variant="ghost" onClick={handleShare}>
              <Share2 className="h-4 w-4 text-gray-400 hover:text-white" />
            </Button>
            <Button size="icon" variant="ghost" onClick={handleRemove}>
              <Heart className="h-4 w-4 fill-cyan-500 text-cyan-500 hover:fill-gray-400 hover:text-gray-400" />
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default FavoriteCard;
