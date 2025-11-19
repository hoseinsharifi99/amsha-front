import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enTranslations from "../locales/en/translations.json";
import faTranslations from "../locales/fa/translations.json";

// Determine language based on domain (same logic as App.jsx)
const getInitialLanguage = () => {
  const hostname = window.location.hostname;
  const domain = localStorage.getItem("domain");

  // Check for dev override
  if (import.meta.env.DEV) {
    const override = localStorage.getItem("dev_lang_override");
    if (override) {
      return override;
    }
  }

  // Domain-based detection
  if (hostname.includes("replio.ir")) {
    return "fa";
  }

  if (domain) {
    return domain === "replio.ir" ? "fa" : "en";
  }

  // For localhost, default to Persian (fa)
  return hostname === "localhost" || hostname === "127.0.0.1" ? "fa" : "en";
};

const initialLanguage = getInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: enTranslations,
    },
    fa: {
      translation: faTranslations,
    },
  },
  lng: initialLanguage,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false, // React already escapes values
  },
  react: {
    useSuspense: false,
  },
});

// Set document direction on initial load
document.documentElement.lang = initialLanguage;
document.documentElement.dir = initialLanguage === "fa" ? "rtl" : "ltr";

// Listen for language changes and update document direction
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  document.documentElement.dir = lng === "fa" ? "rtl" : "ltr";
});

export default i18n;
