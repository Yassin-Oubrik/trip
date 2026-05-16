import React, { createContext, useContext, useEffect, useState } from "react";
import { safeGet, safeSet } from "@/services/safeStorage";

const LanguageContext = createContext({
  language: "en",
  setLanguage: () => {},
  t: () => "",
});

const translations = {
  en: {
    "nav.home": "Home",
    "nav.planner": "Planner",
    "nav.mytrips": "My Trips",
    "nav.map": "Map",
    "nav.dashboard": "Dashboard",
    "nav.tifinagh": "Tifinagh",
    "nav.profile": "Profile",
    "nav.signin": "Sign in",
    "nav.signout": "Sign out",
    "nav.settings": "Settings",
    "nav.newtrip": "New Trip",
    "settings.title": "Settings",
    "settings.desc": "Premium app settings (local-first). Safe defaults — no backend required.",
    "settings.language": "Language",
    "settings.language.desc": "Choose your preferred language for the AMUDUX experience.",
    "settings.localData": "Local data",
    "settings.localData.desc": "Clear local cached content if you want to reset the experience.",
  },
  fr: {
    "nav.home": "Accueil",
    "nav.planner": "Planificateur",
    "nav.mytrips": "Mes Voyages",
    "nav.map": "Carte",
    "nav.dashboard": "Tableau de bord",
    "nav.tifinagh": "Tifinagh",
    "nav.profile": "Profil",
    "nav.signin": "Se connecter",
    "nav.signout": "Déconnexion",
    "nav.settings": "Paramètres",
    "nav.newtrip": "Nouveau Voyage",
    "settings.title": "Paramètres",
    "settings.desc": "Paramètres de l'application premium (local). Valeurs par défaut sécurisées — aucun backend requis.",
    "settings.language": "Langue",
    "settings.language.desc": "Choisissez votre langue préférée pour l'expérience AMUDUX.",
    "settings.localData": "Données locales",
    "settings.localData.desc": "Effacez le contenu local en cache si vous souhaitez réinitialiser l'expérience.",
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    return safeGet("amudux_language") || "en";
  });

  const setLanguage = (lang) => {
    setLanguageState(lang);
    safeSet("amudux_language", lang);
  };

  const t = (key) => {
    return translations[language]?.[key] || translations["en"]?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
