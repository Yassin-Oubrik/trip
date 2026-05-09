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
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import ThemeToggle from "./ThemeToggle";
import { getSession, logoutSession } from "@/service/sessionStorage";
import { useRef, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";

function Header() {
  const session = getSession();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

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
    `relative rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
      isActive
        ? "bg-white/10 text-foreground shadow-lg shadow-cyan-500/5 ring-1 ring-white/10"
        : "text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
    }`;

  const mobileNavClassName = ({ isActive }) =>
    `block w-full rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-white/10 text-foreground ring-1 ring-white/10"
        : "text-muted-foreground hover:bg-white/[0.06]"
    }`;

  const navItems = [
    { to: "/", label: "Home" },
    { to: "/create-trip", label: "Planner" },
    { to: "/my-trips", label: "My Trips" },
    { to: "/explore-map", label: "Map" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/learn-tifinagh", label: "Tifinagh" },
  ];

  const logoSrc = theme === "dark" ? "/assets/logo-dark.png" : "/assets/logo-light.png";

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-background/60 backdrop-blur-2xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08] transition-all duration-300 group-hover:border-white/[0.15] group-hover:shadow-lg group-hover:shadow-cyan-500/10">
            <img
              src={logoSrc}
              alt="AMUDUX"
              className="h-5 w-5 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.parentElement.innerHTML =
                  '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';
              }}
            />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold tracking-wide leading-tight">
              AMUDUX
            </p>
            <p className="text-[10px] text-muted-foreground leading-tight">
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
              New Trip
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
                {session ? session.name || "Profile" : "Sign in"}
              </span>
              {session && (
                <ChevronDown
                  className={`h-3 w-3 text-muted-foreground transition-transform duration-200 ${
                    profileOpen ? "rotate-180" : ""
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
                    Profile
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/settings");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition-colors hover:bg-white/[0.06]"
                  >
                    <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                    Settings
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
                      Sign out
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
                {session ? "Profile" : "Sign in"}
              </NavLink>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Header;