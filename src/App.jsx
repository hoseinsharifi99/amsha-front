import { useEffect, useRef } from "react";
import { RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "antd";
import { useTranslation } from "react-i18next";
import { AuthProvider } from "./contexts/AuthContext";
import { queryClient } from "./api/queryClient";
import { router } from "./routes";
import "./i18n/config";
import "./App.css";

const DEV_LANG_OVERRIDE_KEY = "dev_lang_override";

function App() {
  const isDev = import.meta.env.DEV;
  const hasLoggedInstructions = useRef(false);
  const { i18n } = useTranslation();

  // Initialize language on mount
  useEffect(() => {
    const hostname = window.location.hostname;
    let lang = "en";
    let detectedDomain = "socialconverse.com";

    // Check for dev override
    if (isDev) {
      const override = localStorage.getItem(DEV_LANG_OVERRIDE_KEY);
      if (override) {
        lang = override;
      } else {
        // Domain-based detection - prioritize hostname over localStorage
        if (hostname.includes("replio.ir")) {
          lang = "fa";
          detectedDomain = "replio.ir";
        } else if (hostname.includes("socialconverse.com")) {
          lang = "en";
          detectedDomain = "socialconverse.com";
        } else {
          // For localhost, check localStorage or default to Persian (fa)
          const storedDomain = localStorage.getItem("domain");
          if (storedDomain === "replio.ir") {
            lang = "fa";
            detectedDomain = "replio.ir";
          } else {
            lang =
              hostname === "localhost" || hostname === "127.0.0.1"
                ? "fa"
                : "en";
            detectedDomain = lang === "fa" ? "replio.ir" : "socialconverse.com";
          }
        }
      }
    } else {
      // Domain-based detection for production - prioritize hostname
      if (hostname.includes("replio.ir")) {
        lang = "fa";
        detectedDomain = "replio.ir";
        // Ensure localStorage matches hostname
        localStorage.setItem("domain", "replio.ir");
      } else if (hostname.includes("socialconverse.com")) {
        lang = "en";
        detectedDomain = "socialconverse.com";
        // Ensure localStorage matches hostname
        localStorage.setItem("domain", "socialconverse.com");
      } else {
        // Fallback to localStorage or default to English
        const storedDomain = localStorage.getItem("domain");
        if (storedDomain === "replio.ir") {
          lang = "fa";
          detectedDomain = "replio.ir";
        } else {
          lang = "en";
          detectedDomain = "socialconverse.com";
        }
      }
    }

    if (i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isRTL = i18n.language === "fa";

  // Listen for keyboard shortcut in dev mode (Ctrl/Cmd + Shift + D)
  useEffect(() => {
    if (!isDev) return;

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "D") {
        e.preventDefault();
        const newLang = i18n.language === "fa" ? "en" : "fa";
        i18n.changeLanguage(newLang);
        localStorage.setItem(DEV_LANG_OVERRIDE_KEY, newLang);
        console.log(
          `🔄 Language: ${newLang.toUpperCase()} (RTL: ${
            newLang === "fa" ? "ON" : "OFF"
          }) (Press Ctrl/Cmd + Shift + D to toggle)`
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [i18n, isDev]);

  // Log dev mode instructions on mount (once)
  useEffect(() => {
    if (isDev && !hasLoggedInstructions.current) {
      console.log(
        `%c🔧 Development Mode - Language Toggle`,
        "color: #1890ff; font-weight: bold; font-size: 14px;"
      );
      console.log(
        `%cPress Ctrl/Cmd + Shift + D to toggle language (EN/FA)`,
        "color: #666; font-size: 12px;"
      );
      console.log(
        `Current language: ${i18n.language.toUpperCase()} (RTL: ${
          isRTL ? "ON" : "OFF"
        })`
      );
      hasLoggedInstructions.current = true;
    }
  }, [isDev, i18n.language, isRTL]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ConfigProvider
          direction={isRTL ? "rtl" : "ltr"}
          theme={{
            token: {
              // Customize theme colors per domain
              colorPrimary: isRTL ? "#1890ff" : "#1890ff",
              // Apply Estedad font to all Ant Design components
              fontFamily:
                "'Estedad', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
            },
          }}
        >
          {isDev && (
            <div
              style={{
                position: "fixed",
                bottom: "20px",
                right: "20px", // Always on visual right (direction: ltr ensures this)
                direction: "ltr", // Override parent direction so it's always on the right
                backgroundColor: isRTL ? "#1890ff" : "#52c41a",
                color: "white",
                padding: "8px 12px",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "bold",
                zIndex: 9999,
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                userSelect: "none",
                fontFamily: "monospace",
                transition: "background-color 0.2s ease",
              }}
              onClick={() => {
                const newLang = i18n.language === "fa" ? "en" : "fa";
                i18n.changeLanguage(newLang);
                localStorage.setItem(DEV_LANG_OVERRIDE_KEY, newLang);
                console.log(
                  `🔄 Language: ${newLang.toUpperCase()} (RTL: ${
                    newLang === "fa" ? "ON" : "OFF"
                  })`
                );
              }}
              title="Click to toggle language (EN/FA) (or press Ctrl/Cmd + Shift + D)"
            >
              {i18n.language.toUpperCase()}
            </div>
          )}
          <RouterProvider router={router} />
        </ConfigProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
