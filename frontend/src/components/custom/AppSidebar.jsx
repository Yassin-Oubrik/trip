import { AnimatePresence, motion } from "framer-motion";
import {
  Brain,
  Compass,
  Grid3X3,
  Heart,
  MapPinned,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  UserCircle,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { BRAND } from "@/constants/brand";
import { getSession } from "@/services/sessionStorage";
import { useTheme } from "next-themes";
import ThemeToggle from "./ThemeToggle";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: Grid3X3 },
  { to: "/create-trip", label: "AI Planner", icon: Sparkles },
  { to: "/explore-map", label: "Explore Map", icon: MapPinned },
  { to: "/my-trips", label: "My Trips", icon: Compass },
  { to: "/favorites", label: "Favorites", icon: Heart },
  { to: "/learn-tifinagh", label: "Learn Tifinagh", icon: Brain },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/profile", label: "Profile", icon: UserCircle },
];

const navClassName = ({ isActive }) =>
  `group flex items-center gap-3 rounded-2xl px-3 py-2 text-sm transition ${
    isActive
      ? "bg-primary/10 text-foreground ring-1 ring-ring/60 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]"
      : "text-muted-foreground hover:bg-white/10 hover:text-foreground"
  }`;

function AppSidebar({ collapsed, setCollapsed }) {
  const session = getSession();
  const navigate = useNavigate();
  const { theme, resolvedTheme } = useTheme();
  const currentTheme = resolvedTheme || theme;
  const logoSrc =
    currentTheme === "dark"
      ? BRAND.logos.darkMode
      : currentTheme === "light"
        ? BRAND.logos.lightMode
        : BRAND.logos.fallback;

  const avatarSrc = session?.profileImage || null;

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 88 : 288 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="sticky top-0 hidden h-screen border-r border-white/10 bg-background/70 backdrop-blur-2xl md:block"
    >
      <div className="flex h-full flex-col p-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-white/10"
          >
            <div className="glass-panel flex h-10 w-10 items-center justify-center rounded-xl">
              <img
                src={logoSrc}
                onError={(e) => {
                  e.currentTarget.src = BRAND.logos.fallback;
                }}
                alt={`${BRAND.name} logo`}
                className="h-6 w-6 object-contain"
              />
            </div>
            {!collapsed && (
              <div className="leading-tight">
                <p className="text-sm font-semibold tracking-wide">{BRAND.name}</p>
                <p className="text-xs text-muted-foreground">App</p>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="rounded-2xl p-2 text-muted-foreground transition hover:bg-white/10 hover:text-foreground"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClassName}>
              <item.icon className="h-4 w-4 opacity-90" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="flex-1"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("amudux:assistant:open"))}
            className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-sm text-muted-foreground transition hover:bg-white/10 hover:text-foreground"
          >
            <Sparkles className="h-4 w-4 opacity-90" />
            {!collapsed && <span className="flex-1">Ask AMUDUX AI</span>}
          </button>
        </div>

        <div className="mt-auto space-y-3">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 overflow-hidden rounded-full border border-white/10 bg-white/10">
                {avatarSrc ? (
                  <img src={avatarSrc} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <UserCircle className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
              </div>
              {!collapsed && (
                <div className="leading-tight">
                  <p className="text-sm font-medium">{session?.name || "Guest"}</p>
                  <p className="text-xs text-muted-foreground">{session?.email || "Local session"}</p>
                </div>
              )}
            </div>
            {!collapsed && <ThemeToggle />}
          </div>
        </div>
      </div>
    </motion.aside>
  );
}

export default AppSidebar;

