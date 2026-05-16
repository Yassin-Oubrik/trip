import { useCallback, useRef, useState } from "react";
import { Camera, LogOut, Pencil, Save, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getSession,
  logoutSession,
  updateSession,
} from "@/services/sessionStorage";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";

function Profile() {
  const [session, setSession] = useState(getSession);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(session?.name || "");
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleImageUpload = useCallback(
    (e) => {
      const file = e?.target?.files?.[0];
      if (!file) return;

      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast("Please select an image file");
        return;
      }

      // Validate file size (max 500KB for localStorage)
      if (file.size > 500 * 1024) {
        toast("Image too large. Please choose an image under 500KB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const base64 = event.target?.result;
          if (typeof base64 === "string") {
            const updated = updateSession({ profileImage: base64 });
            if (updated) {
              setSession(updated);
              toast("Profile image updated ✨");
            } else {
              toast("Could not save image — try a smaller file.");
            }
          }
        } catch {
          toast("Could not process image. Please try again.");
        }
      };
      reader.onerror = () => {
        toast("Could not read image file.");
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const handleSaveName = useCallback(() => {
    const trimmed = (nameValue || "").trim();
    if (!trimmed) {
      toast("Name cannot be empty");
      return;
    }
    const updated = updateSession({ name: trimmed });
    if (updated) {
      setSession(updated);
      toast("Name updated");
    }
    setEditingName(false);
  }, [nameValue]);

  const handleLogout = useCallback(() => {
    logoutSession();
    setSession(null);
    toast("Signed out");
    navigate("/");
  }, [navigate]);

  return (
    <div className="mx-auto mt-10 max-w-2xl px-4 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel space-y-6 p-6"
      >
        {/* Avatar */}
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative">
            <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-white/20 bg-white/10">
              {session?.profileImage ? (
                <img
                  src={session.profileImage}
                  alt="Profile"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <UserCircle className="h-10 w-10 text-muted-foreground" />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 rounded-full border border-white/20 bg-background p-1.5 shadow-lg transition hover:bg-white/10"
              aria-label="Upload profile image"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-semibold">Traveler profile</h1>
            <p className="text-sm text-muted-foreground">
              {session ? "Manage your AMUDUX account" : "Sign in to personalize"}
            </p>
          </div>
        </div>

        {/* Info */}
        <div className="space-y-4">
          <div className="glass-panel p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">Name</p>
                {editingName ? (
                  <div className="mt-1 flex gap-2">
                    <Input
                      value={nameValue}
                      onChange={(e) => setNameValue(e.target.value)}
                      placeholder="Your name"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveName();
                        if (e.key === "Escape") setEditingName(false);
                      }}
                      autoFocus
                    />
                    <Button size="sm" onClick={handleSaveName}>
                      <Save className="mr-1 h-3 w-3" />
                      Save
                    </Button>
                  </div>
                ) : (
                  <p className="mt-1 font-medium">{session?.name || "Guest"}</p>
                )}
              </div>
              {!editingName && session && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setNameValue(session?.name || "");
                    setEditingName(true);
                  }}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>

          <div className="glass-panel p-4">
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="mt-1 font-medium">
              {session?.email || "Not signed in"}
            </p>
          </div>

          {session?.createdAt && (
            <div className="glass-panel p-4">
              <p className="text-xs text-muted-foreground">Member since</p>
              <p className="mt-1 font-medium">
                {new Date(session.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-2">
          {!session && (
            <Button onClick={() => navigate("/auth/login")} className="flex-1">
              Sign in
            </Button>
          )}
          {session && (
            <Button variant="destructive" onClick={handleLogout} className="flex-1">
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default Profile;
