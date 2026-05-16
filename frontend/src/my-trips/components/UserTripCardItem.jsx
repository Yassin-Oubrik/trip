import { Copy, FileDown, Heart, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { getMoroccoImageByText } from "@/services/moroccoData";
import { Button } from "@/components/ui/button";

function UserTripCardItem({ trip, onDelete, onDuplicate, onFavorite, onExport, listMode = "grid", favorite }) {
  if (!trip || !trip.id) {
    return null;
  }

  const destination = trip?.userSelection?.location || trip?.destination || "";
  const photoUrl = getMoroccoImageByText(destination);

  return (
    <div className={`glass-panel p-3 ${listMode === "list" ? "flex gap-4" : ""}`}>
      <Link to={`/view-trip/${trip?.id}`} className={listMode === "list" ? "w-1/3" : "block"}>
        <img src={photoUrl} alt="" className={`object-cover rounded-xl ${listMode === "list" ? "h-[160px] w-full" : "h-[220px] w-full"}`} />
      </Link>
      <div className={listMode === "list" ? "w-2/3" : ""}>
        <div>
          <h2 className='font-bold text-lg'>{destination}</h2>
          <h2 className='text-sm text-gray-500'>{trip?.userSelection?.noOfDays} Days trip with {trip?.userSelection?.budget} budget.</h2>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => onFavorite?.(trip.id)}>
            <Heart className={`mr-1 h-3 w-3 ${favorite ? "fill-current" : ""}`} />
            Favorite
          </Button>
          <Button size="sm" variant="outline" onClick={() => onDuplicate?.(trip.id)}>
            <Copy className="mr-1 h-3 w-3" />
            Duplicate
          </Button>
          <Button size="sm" variant="outline" onClick={() => onExport?.(trip)}>
            <FileDown className="mr-1 h-3 w-3" />
            PDF
          </Button>
          <Button size="sm" variant="destructive" onClick={() => onDelete?.(trip.id)}>
            <Trash2 className="mr-1 h-3 w-3" />
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

export default UserTripCardItem
