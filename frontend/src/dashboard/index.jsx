import { useMemo } from "react";
import { motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarClock, Heart, Lightbulb, Wallet } from "lucide-react";
import { getAllTrips } from "@/services/tripStorage";
import { getFavoriteTripIds } from "@/services/favoritesStorage";
import FavoritesSection from "./components/FavoritesSection";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

function Dashboard() {
  const trips = getAllTrips();
  const favorites = getFavoriteTripIds();

  const chartData = useMemo(
    () =>
      MONTHS.map((month, index) => ({
        month,
        trips: Math.max(0, trips.length - (5 - index)),
        budget: 3000 + index * 700,
      })),
    [trips.length]
  );

  const summaryCards = [
    { title: "Trips planned", value: trips.length, icon: CalendarClock },
    { title: "Favorites saved", value: favorites.length, icon: Heart },
    { title: "AI suggestions", value: Math.max(8, trips.length * 2), icon: Lightbulb },
    { title: "Estimated budget MAD", value: `${(trips.length * 3200).toLocaleString()}`, icon: Wallet },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-8">
      <div className="glass-panel cinematic-gradient rounded-3xl p-6">
        <h1 className="text-3xl font-semibold md:text-4xl">Morocco AI Command Center</h1>
        <p className="mt-2 text-muted-foreground">
          Track trip generation, favorites, and budget insights in a premium dashboard experience.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {summaryCards.map((card) => (
          <motion.div key={card.title} whileHover={{ y: -5 }} className="glass-panel p-5">
            <card.icon className="h-5 w-5" />
            <p className="mt-4 text-sm text-muted-foreground">{card.title}</p>
            <p className="text-2xl font-semibold">{card.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="glass-panel h-[360px] p-4 md:p-6">
        <h2 className="mb-4 text-lg font-semibold">Budget & Trip Momentum</h2>
        <ResponsiveContainer width="100%" height="85%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorTrips" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="trips" stroke="#06b6d4" fillOpacity={1} fill="url(#colorTrips)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Interactive Favorites Hub */}
      <FavoritesSection />
    </div>
  );
}

export default Dashboard;
