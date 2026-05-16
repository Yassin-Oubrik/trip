import { useMemo, useState } from "react";
import { getAllTrips } from "@/services/tripStorage";
import { getFavoriteTripIds, toggleFavoriteTrip } from "@/services/favoritesStorage";
import UserTripCardItem from "@/my-trips/components/UserTripCardItem";
import { toast } from "sonner";

function Favorites() {
  const [favorites, setFavorites] = useState(getFavoriteTripIds());
  const trips = getAllTrips();

  const favoriteTrips = useMemo(
    () => trips.filter((trip) => favorites.includes(trip.id)),
    [favorites, trips]
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="glass-panel cinematic-gradient rounded-3xl p-6">
        <h1 className="text-3xl font-semibold">Favorites</h1>
        <p className="mt-2 text-muted-foreground">Your saved AMUDUX trips and highlights.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {favoriteTrips.length > 0 ? (
          favoriteTrips.map((trip) => (
            <UserTripCardItem
              key={trip.id}
              trip={trip}
              favorite
              onFavorite={(id) => {
                toggleFavoriteTrip(id);
                setFavorites(getFavoriteTripIds());
                toast("Updated favorites");
              }}
            />
          ))
        ) : (
          <div className="glass-panel p-8 text-center text-muted-foreground">
            No favorites yet. Favorite a trip from “My Trips” or a trip page.
          </div>
        )}
      </div>
    </div>
  );
}

export default Favorites;

