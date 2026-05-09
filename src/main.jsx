import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from "react-router-dom";
import App from "./App.jsx";
import CreateTrip from "./create-trip/index.jsx";
import Header from "./components/custom/Header.jsx";
import { Toaster } from "./components/ui/sonner.jsx";
import Viewtrip from "./view-trip/[tripId]/index.jsx";
import MyTrips from "./my-trips/index.jsx";
import { ThemeProvider } from "./components/providers/theme-provider.jsx";
import ExploreMap from "./explore-map/index.jsx";
import Dashboard from "./dashboard/index.jsx";
import Login from "./auth/Login.jsx";
import Register from "./auth/Register.jsx";
import ForgotPassword from "./auth/ForgotPassword.jsx";
import Profile from "./profile/index.jsx";
import ProtectedRoute from "./components/custom/ProtectedRoute.jsx";
import FloatingAiAssistant from "./components/custom/FloatingAiAssistant.jsx";
import GlobalErrorBoundary from "./components/custom/GlobalErrorBoundary.jsx";
import LearnTifinagh from "./tifinagh/index.jsx";
import Favorites from "./favorites/index.jsx";
import Settings from "./settings/index.jsx";
import { LanguageProvider } from "./components/providers/language-provider.jsx";
import CustomCursor from "./components/custom/CustomCursor.jsx";
import GlobalSupportModal from "./components/custom/GlobalSupportModal.jsx";
import FloatingSupportButton from "./components/custom/FloatingSupportButton.jsx";

function RootLayout() {
  return (
    <>
      <CustomCursor />
      <Header />
      <Outlet />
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
      { path: "my-trips", element: <MyTrips /> },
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
      { path: "favorites", element: <Favorites /> },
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
