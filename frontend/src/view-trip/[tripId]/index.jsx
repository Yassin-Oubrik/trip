import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import InfoSection from "../components/InfoSection";
import Hotels from "../components/Hotels";
import WeatherTimeline from "../components/WeatherTimeline";
import PlacesToVisit from "../components/PlacesToVisit";
import Footer from "../components/Footer";
import {
  deleteTripById,
  duplicateTripById,
  getTripById,
} from "@/services/tripStorage";
import { isFavorite, toggleFavoriteTrip } from "@/services/favoritesStorage";
import { Button } from "@/components/ui/button";
import { Copy, FileDown, Heart, Loader2, Pencil, PlaneTakeoff, Trash2 } from "lucide-react";
import { exportTripToPdf } from "@/services/tripExport";
import TripInsights from "../components/TripInsights";
import { motion } from "framer-motion";

function Viewtrip() {
  const { tripId } = useParams();
  const [trip, setTrip] = useState(undefined); // undefined = loading, null = not found
  const [favorite, setFavorite] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!tripId) {
      setTrip(null);
      return;
    }
    // Small delay to show loading state
    const timer = setTimeout(() => {
      try {
        const tripData = getTripById(tripId);
        if (tripData) {
          setTrip(tripData);
          setFavorite(isFavorite(tripId));
        } else {
          setTrip(null);
          toast("No trip found");
        }
      } catch (error) {
        console.error("[ViewTrip] Error loading trip:", error);
        setTrip(null);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [tripId]);

  // Loading state
  if (trip === undefined) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
          <p className="mt-4 text-sm text-muted-foreground">
            Loading your trip...
          </p>
        </div>
      </div>
    );
  }

  // Not found state
  if (trip === null) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel max-w-md space-y-4 p-8 text-center"
        >
          <div className="text-4xl">🏜️</div>
          <h2 className="text-xl font-semibold">Trip not found</h2>
          <p className="text-sm text-muted-foreground">
            This trip may have been deleted or the link is invalid.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/create-trip">
              <Button>
                <PlaneTakeoff className="mr-2 h-4 w-4" />
                Create a new trip
              </Button>
            </Link>
            <Link to="/my-trips">
              <Button variant="outline">View my trips</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-10 md:px-20 lg:px-44 xl:px-56">
      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => navigate(`/create-trip?edit=${trip.id}`)}
        >
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            try {
              const duplicated = duplicateTripById(trip.id);
              if (duplicated) {
                toast("Trip duplicated");
                navigate(`/view-trip/${duplicated.id}`);
              }
            } catch {
              toast("Could not duplicate trip");
            }
          }}
        >
          <Copy className="mr-2 h-4 w-4" />
          Duplicate
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            try {
              const next = toggleFavoriteTrip(trip.id);
              setFavorite(next);
              toast(
                next
                  ? "Trip added to favorites"
                  : "Trip removed from favorites"
              );
            } catch {
              toast("Could not update favorites");
            }
          }}
        >
          <Heart
            className={`mr-2 h-4 w-4 ${favorite ? "fill-current" : ""}`}
          />
          Favorite
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            try {
              exportTripToPdf(trip);
            } catch {
              toast("Could not export PDF");
            }
          }}
        >
          <FileDown className="mr-2 h-4 w-4" />
          Export PDF
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            try {
              deleteTripById(trip.id);
              toast("Trip deleted");
              navigate("/my-trips");
            } catch {
              toast("Could not delete trip");
            }
          }}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </div>
      {/* Information Section */}
      <InfoSection trip={trip} />

      {/* Recommended Hotels */}
      <Hotels trip={trip} />

      <WeatherTimeline trip={trip} />

      <TripInsights trip={trip} />

      {/* Daily Plan */}
      <PlacesToVisit trip={trip} />

      {/* Footer */}
      <Footer trip={trip} />
    </div>
  );
}

export default Viewtrip;
