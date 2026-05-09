import { Brain, Compass, LayoutDashboard, MapPinned, Menu, PlaneTakeoff, UserCircle, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { Button } from "../ui/button";
import ThemeToggle from "./ThemeToggle";
import { getSession } from "@/service/sessionStorage";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

function Header() {
  const session = getSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navClassName = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm transition ${
      isActive
        ? "bg-primary text-primary-foreground shadow-lg"
        : "text-muted-foreground hover:bg-white/10 hover:text-foreground"
    }`;

  const mobileNavClassName = ({ isActive }) =>
    `block w-full rounded-2xl px-4 py-3 text-sm transition ${
      isActive
        ? "bg-primary/10 text-foreground ring-1 ring-ring/60"
        : "text-muted-foreground hover:bg-white/10"
    }`;

  const navItems = [
    { to: "/", label: "Home" },
    { to: "/create-trip", label: "Planner" },
    { to: "/my-trips", label: "My Trips" },
    { to: "/explore-map", label: "Explore Map" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/learn-tifinagh", label: "Tifinagh" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-background/70 backdrop-blur-2xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 md:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="glass-panel flex h-10 w-10 items-center justify-center rounded-xl">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide">Morocco AI</p>
            <p className="text-xs text-muted-foreground">
              Cinematic Tourism Planner
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} className={navClassName} to={item.to} end={item.to === "/"}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/create-trip" className="hidden sm:block">
            <Button className="rounded-full">
              <PlaneTakeoff className="mr-2 h-4 w-4" />
              New Trip
            </Button>
          </Link>

          {/* User avatar / sign in */}
          <Link
            to={session ? "/profile" : "/auth/login"}
            className="hidden md:block"
          >
            <Button variant="outline" className="rounded-full gap-2">
              {session?.profileImage ? (
                <img
                  src={session.profileImage}
                  alt="Profile"
                  className="h-5 w-5 rounded-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <UserCircle className="h-4 w-4" />
              )}
              {session ? (session.name || "Profile") : "Sign in"}
            </Button>
          </Link>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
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
            className="overflow-hidden border-t border-white/10 lg:hidden"
          >
            <nav className="space-y-1 p-4">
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