import { Car, CalendarClock, ChefHat, Lightbulb, Wallet } from "lucide-react";

function TripInsights({ trip }) {
  const data = trip?.tripData || {};
  const restaurants = data?.restaurants || [];
  const experiences = data?.local_experiences || [];
  const transportation = data?.transportation || [];

  return (
    <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="glass-panel p-4">
        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <Wallet className="h-4 w-4" />
          Budget and season
        </h3>
        <p className="text-sm text-muted-foreground">Estimated budget: {data?.budget_estimate || "N/A"}</p>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarClock className="h-4 w-4" />
          Best travel time: {data?.best_travel_time || "Year-round with seasonal variation"}
        </p>
      </div>

      <div className="glass-panel p-4">
        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <ChefHat className="h-4 w-4" />
          Restaurants and riad dining
        </h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {restaurants.length > 0 ? restaurants.map((item, index) => (
            <li key={`${item.name}-${index}`}>{item.name} - {item.cuisine} ({item.price_range})</li>
          )) : <li>No restaurant suggestions yet.</li>}
        </ul>
      </div>

      <div className="glass-panel p-4">
        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <Lightbulb className="h-4 w-4" />
          Local experiences
        </h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {experiences.length > 0 ? experiences.map((item, index) => <li key={`${item}-${index}`}>{item}</li>) : <li>No experiences yet.</li>}
        </ul>
      </div>

      <div className="glass-panel p-4">
        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <Car className="h-4 w-4" />
          Transportation suggestions
        </h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {transportation.length > 0 ? transportation.map((item, index) => <li key={`${item}-${index}`}>{item}</li>) : <li>No transport suggestions yet.</li>}
        </ul>
      </div>
    </section>
  );
}

export default TripInsights;
