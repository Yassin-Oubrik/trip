import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from "react-router-dom";
// ─── Shell / always-needed (eager) ───────────────────────────────────────────
import Header from "./components/custom/Header.jsx";
import { Toaster } from "./components/ui/sonner.jsx";
import { ThemeProvider } from "./components/providers/theme-provider.jsx";
import ProtectedRoute from "./components/custom/ProtectedRoute.jsx";
import FloatingAiAssistant from "./components/custom/FloatingAiAssistant.jsx";
import GlobalErrorBoundary from "./components/custom/GlobalErrorBoundary.jsx";
import { LanguageProvider } from "./components/providers/language-provider.jsx";
import CustomCursor from "./components/custom/CustomCursor.jsx";
import GlobalSupportModal from "./components/custom/GlobalSupportModal.jsx";
import FloatingSupportButton from "./components/custom/FloatingSupportButton.jsx";

// ─── Page routes (lazy — only loaded when visited) ───────────────────────────
const App          = lazy(() => import("./App.jsx"));
const CreateTrip   = lazy(() => import("./create-trip/index.jsx"));
const Viewtrip     = lazy(() => import("./view-trip/[tripId]/index.jsx"));
const MyTrips      = lazy(() => import("./my-trips/index.jsx"));
const ExploreMap   = lazy(() => import("./explore-map/index.jsx"));
const Dashboard    = lazy(() => import("./dashboard/index.jsx"));
const Login        = lazy(() => import("./auth/Login.jsx"));
const Register     = lazy(() => import("./auth/Register.jsx"));
const ForgotPassword = lazy(() => import("./auth/ForgotPassword.jsx"));
const Profile      = lazy(() => import("./profile/index.jsx"));
const LearnTifinagh = lazy(() => import("./tifinagh/index.jsx"));
const Favorites    = lazy(() => import("./favorites/index.jsx"));
const Settings     = lazy(() => import("./settings/index.jsx"));

// ─── Minimal inline page-loading fallback (no extra dep) ─────────────────────
function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-white/10 border-t-cyan-400 animate-spin" />
    </div>
  );
}

function RootLayout() {
  return (
    <>
      <CustomCursor />
      <Header />
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
      <Toaster />
      <FloatingAiAssistant />
      <FloatingSupportButton />
      <GlobalSupportModal />
    </>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <App /> },
      { path: "create-trip", element: <CreateTrip /> },
      { path: "view-trip/:tripId", element: <Viewtrip /> },
      {
        path: "my-trips",
        element: (
          <ProtectedRoute>
            <MyTrips />
          </ProtectedRoute>
        ),
      },
      { path: "explore-map", element: <ExploreMap /> },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      { path: "profile", element: <Profile /> },
      { path: "learn-tifinagh", element: <LearnTifinagh /> },
      {
        path: "favorites",
        element: (
          <ProtectedRoute>
            <Favorites />
          </ProtectedRoute>
        ),
      },
      { path: "settings", element: <Settings /> },
      { path: "auth/login", element: <Login /> },
      { path: "auth/register", element: <Register /> },
      { path: "auth/forgot-password", element: <ForgotPassword /> },
      // Catch-all — redirect unknown paths to home
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <LanguageProvider>
        <ThemeProvider>
          <RouterProvider router={router} />
        </ThemeProvider>
      </LanguageProvider>
    </GlobalErrorBoundary>
  </React.StrictMode>
);
