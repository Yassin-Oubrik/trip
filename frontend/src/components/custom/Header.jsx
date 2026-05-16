import {
  Brain,
  ChevronDown,
  Compass,
  LogOut,
  MapPinned,
  Menu,
  PlaneTakeoff,
  Settings,
  User,
  UserCircle,
  X,
  LifeBuoy
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import ThemeToggle from "./ThemeToggle";
import { getSession, logoutSession } from "@/services/sessionStorage";
import { useRef, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useLanguage } from "../providers/language-provider";

function Header() {
  const [session, setSession] = useState(() => getSession());
  const navigate = useNavigate();
  const { theme, resolvedTheme } = useTheme();
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Sync session when login/logout/update fires
  useEffect(() => {
    const refreshSession = () => setSession(getSession());
    window.addEventListener("amudux:session:changed", refreshSession);
    return () => window.removeEventListener("amudux:session:changed", refreshSession);
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const navClassName = ({ isActive }) =>
    `relative rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${isActive
      ? "bg-white/10 text-foreground shadow-lg shadow-cyan-500/5 ring-1 ring-white/10"
      : "text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
    }`;

  const mobileNavClassName = ({ isActive }) =>
    `block w-full rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200 ${isActive
      ? "bg-white/10 text-foreground ring-1 ring-white/10"
      : "text-muted-foreground hover:bg-white/[0.06]"
    }`;

  const navItems = [
    { to: "/", label: t("nav.home") },
    { to: "/create-trip", label: t("nav.planner") },
    { to: "/my-trips", label: t("nav.mytrips") },
    { to: "/explore-map", label: t("nav.map") },
    { to: "/dashboard", label: t("nav.dashboard") },
    { to: "/learn-tifinagh", label: t("nav.tifinagh") },
  ];

  const currentTheme = resolvedTheme || theme;
  const logoSrc = currentTheme === "dark" ? "/logo-light.png" : "/logo-dark.png";

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-background/60 backdrop-blur-2xl backdrop-saturate-150 transition-all duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3.5 group">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-muted/30 border border-border/50 dark:bg-white/[0.04] dark:border-white/[0.08] shadow-sm transition-all duration-500 group-hover:border-cyan-500/30 group-hover:bg-cyan-500/5 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <img
              src={logoSrc}
              alt="AMUDUX"
              className="h-18 w-auto object-contain relative z-10 transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </motion.div>
          <div className="hidden sm:flex flex-col justify-center">
            <p className="text-[16px] font-bold tracking-wide leading-none text-foreground transition-colors duration-300 group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
              AMUDUX
            </p>
            <p className="text-[10px] font-medium text-muted-foreground/80 leading-tight mt-1 tracking-[0.2em] uppercase">
              Morocco AI Tourism
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              className={navClassName}
              to={item.to}
              end={item.to === "/"}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Link to="/create-trip" className="hidden sm:block">
            <Button className="rounded-full h-9 px-4 text-xs font-semibold gap-1.5 bg-gradient-to-r from-cyan-500/90 to-purple-500/90 hover:from-cyan-500 hover:to-purple-500 border-0 text-white shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:shadow-cyan-500/30 hover:scale-[1.02]">
              <PlaneTakeoff className="h-3.5 w-3.5" />
              {t("nav.newtrip")}
            </Button>
          </Link>

          {/* Profile Dropdown */}
          <div className="relative hidden md:block" ref={profileRef}>
            <button
              onClick={() =>
                session
                  ? setProfileOpen((p) => !p)
                  : navigate("/auth/login")
              }
              className="flex items-center gap-2 rounded-full h-9 px-3 border border-white/[0.08] bg-white/[0.04] text-sm transition-all duration-300 hover:bg-white/[0.08] hover:border-white/[0.14]"
            >
              {session?.profileImage ? (
                <img
                  src={session.profileImage}
                  alt=""
                  className="h-5 w-5 rounded-full object-cover ring-1 ring-white/10"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <UserCircle className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="max-w-[80px] truncate text-xs font-medium">
                {session ? session.name || t("nav.profile") : t("nav.signin")}
              </span>
              {session && (
                <ChevronDown
                  className={`h-3 w-3 text-muted-foreground transition-transform duration-200 ${profileOpen ? "rotate-180" : ""
                    }`}
                />
              )}
            </button>

            <AnimatePresence>
              {profileOpen && session && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-white/[0.08] bg-background/90 p-1.5 shadow-2xl backdrop-blur-2xl"
                >
                  <div className="px-3 py-2.5 border-b border-white/[0.06] mb-1">
                    <p className="text-xs font-semibold truncate">
                      {session.name || "Traveler"}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {session.email || "Local session"}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/profile");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition-colors hover:bg-white/[0.06]"
                  >
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    {t("nav.profile")}
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/settings");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition-colors hover:bg-white/[0.06]"
                  >
                    <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                    {t("nav.settings")}
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      window.dispatchEvent(new CustomEvent("amudux:support:open"));
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition-colors hover:bg-white/[0.06]"
                  >
                    <LifeBuoy className="h-3.5 w-3.5 text-muted-foreground" />
                    Contact Support
                  </button>
                  <div className="border-t border-white/[0.06] mt-1 pt-1">
                    <button
                      onClick={() => {
                        logoutSession();
                        setProfileOpen(false);
                        navigate("/");
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {t("nav.signout")}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-9 w-9"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/[0.06] lg:hidden"
          >
            <nav className="space-y-1 p-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  className={mobileNavClassName}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                className={mobileNavClassName}
                to={session ? "/profile" : "/auth/login"}
                onClick={() => setMobileOpen(false)}
              >
                {session ? t("nav.profile") : t("nav.signin")}
              </NavLink>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Header;
