import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getDailyWeatherForTrip } from "@/services/weather";
import { Cloud, CloudLightning, CloudRain, CloudSnow, Loader2, MapPin, Sun, Wind, Droplets } from "lucide-react";

const WeatherIcon = ({ icon, className }) => {
  switch (icon) {
    case "Clear":
      return <Sun className={`text-yellow-400 ${className}`} />;
    case "Rain":
      return <CloudRain className={`text-blue-400 ${className}`} />;
    case "Storm":
      return <CloudLightning className={`text-purple-400 ${className}`} />;
    case "Snow":
      return <CloudSnow className={`text-white ${className}`} />;
    case "Clouds":
    case "PartlyCloudy":
    default:
      return <Cloud className={`text-gray-400 ${className}`} />;
  }
};

export default function WeatherTimeline({ trip }) {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);

  const destination = trip?.userSelection?.location || trip?.destination;
  const noOfDays = trip?.userSelection?.noOfDays || trip?.itinerary?.length || 3;

  useEffect(() => {
    if (!destination) return;
    
    let isMounted = true;
    const fetchWeather = async () => {
      setLoading(true);
      const data = await getDailyWeatherForTrip(destination, noOfDays);
      if (isMounted) {
        setWeatherData(data);
        setLoading(false);
      }
    };
    
    fetchWeather();
    return () => { isMounted = false; };
  }, [destination, noOfDays]);

  if (!destination) return null;

  return (
    <div className="mt-12">
      <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
        <MapPin className="h-5 w-5 text-cyan-400" />
        Trip Forecast <span className="text-muted-foreground text-sm font-normal">({destination})</span>
      </h2>
      
      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar">
          {[1, 2, 3].map((i) => (
            <div key={i} className="min-w-[160px] h-32 rounded-2xl bg-white/[0.02] border border-white/[0.05] animate-pulse flex items-center justify-center">
              <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
          {weatherData?.map((dayInfo, idx) => (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ delay: idx * 0.07, duration: 0.4 }}
              key={idx}
              className="min-w-[160px] flex-shrink-0 relative overflow-hidden rounded-2xl bg-white/[0.02] border border-white/[0.08] p-4 backdrop-blur-md transition-all hover:bg-white/[0.04] hover:border-cyan-500/30 group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-3">
                  <p className="text-xs font-semibold text-muted-foreground">{dayInfo.day}</p>
                  <WeatherIcon icon={dayInfo.icon} className="h-5 w-5" />
                </div>
                
                <div className="mb-3">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold tracking-tight">{dayInfo.tempMax ?? dayInfo.tempC}</span>
                    <span className="text-sm text-muted-foreground">°C</span>
                  </div>
                  <p className="text-[11px] text-cyan-300 font-medium truncate mt-0.5">{dayInfo.label}</p>
                </div>
                
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground border-t border-white/[0.06] pt-3">
                  {dayInfo.windKmh !== undefined && (
                    <div className="flex items-center gap-1" title="Wind Speed">
                      <Wind className="h-3 w-3" />
                      {dayInfo.windKmh} km/h
                    </div>
                  )}
                  {dayInfo.precipProb !== undefined && dayInfo.precipProb > 0 && (
                    <div className="flex items-center gap-1" title="Precipitation Probability">
                      <Droplets className="h-3 w-3" />
                      {dayInfo.precipProb}%
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
