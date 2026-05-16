import React, { useMemo, useState } from "react";
import UserTripCardItem from "./components/UserTripCardItem";
import {
  deleteTripById,
  duplicateTripById,
  getAllTrips,
} from "@/services/tripStorage";
import { getFavoriteTripIds, toggleFavoriteTrip } from "@/services/favoritesStorage";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { exportTripToPdf } from "@/services/tripExport";
import { List, LayoutGrid, Search } from "lucide-react";
import { toast } from "sonner";

function MyTrips() {
    const [userTrips, setUserTrips] = useState(getAllTrips());
    const [favorites, setFavorites] = useState(getFavoriteTripIds());
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState("recent");
    const [view, setView] = useState("grid");

    const filteredTrips = useMemo(() => {
        const base = [...userTrips].filter((trip) =>
            (trip?.destination || "").toLowerCase().includes(query.toLowerCase())
        );
        if (sort === "days") {
            return base.sort((a, b) => Number(a?.userSelection?.noOfDays || 0) - Number(b?.userSelection?.noOfDays || 0));
        }
        if (sort === "favorites") {
            return base.sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)));
        }
        return base.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }, [favorites, query, sort, userTrips]);

    const refreshTrips = () => setUserTrips(getAllTrips());

    const handleDelete = (tripId) => {
        deleteTripById(tripId);
        refreshTrips();
        toast("Trip deleted");
    };

    const handleDuplicate = (tripId) => {
        duplicateTripById(tripId);
        refreshTrips();
        toast("Trip duplicated");
    };

    const handleFavorite = (tripId) => {
        toggleFavoriteTrip(tripId);
        setFavorites(getFavoriteTripIds());
    };

    return (
        <div className='mx-auto max-w-7xl px-4 py-8 md:px-8'>
            <div className="glass-panel cinematic-gradient rounded-3xl p-6">
                <h2 className='text-3xl font-semibold'>My Morocco Trips</h2>
                <p className="mt-2 text-muted-foreground">Search, filter, favorite, duplicate, export, and manage your itinerary history.</p>
            </div>

            <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:max-w-sm">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input className="pl-9" placeholder="Search destination..." value={query} onChange={(e) => setQuery(e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                    <select className="rounded-md border bg-background px-3 py-2 text-sm" value={sort} onChange={(e) => setSort(e.target.value)}>
                        <option value="recent">Most recent</option>
                        <option value="days">Shortest trip</option>
                        <option value="favorites">Favorites first</option>
                    </select>
                    <Button variant={view === "grid" ? "default" : "outline"} size="icon" onClick={() => setView("grid")}>
                        <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button variant={view === "list" ? "default" : "outline"} size="icon" onClick={() => setView("list")}>
                        <List className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className={`mt-6 ${view === "grid" ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5" : "space-y-4"}`}>
                {filteredTrips.length > 0 ? filteredTrips.map((trip) => (
                    <UserTripCardItem
                        key={trip?.id}
                        trip={trip}
                        listMode={view}
                        favorite={favorites.includes(trip.id)}
                        onDelete={handleDelete}
                        onDuplicate={handleDuplicate}
                        onFavorite={handleFavorite}
                        onExport={exportTripToPdf}
                    />
                )) : (
                    <div className='glass-panel col-span-full p-8 text-center text-gray-500'>No trips yet. Create your first Morocco trip.</div>
                )}
            </div>
        </div>
    );
}

export default MyTrips
