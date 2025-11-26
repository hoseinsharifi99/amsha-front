import { useState } from "react";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../contexts/AuthContext";
import { useRTL } from "../hooks/useRTL";

export default function Header() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const isRTL = useRTL();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavigate = (path) => {
    navigate(path);
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
    setMenuOpen(false);
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 px-6 md:px-12 lg:px-20 py-4">
      <div className="max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between w-full gap-4">
        <div
            className={`flex items-center gap-3 cursor-pointer flex-shrink-0 ${
              isRTL ? "flex-row-reverse" : ""
            }`}
            dir="ltr"
            onClick={() => handleNavigate("/")}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              {t("common.appName")}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button
                type="primary"
                onClick={() => handleNavigate("/dashboard")}
                className="bg-gradient-to-r from-purple-600 to-blue-600 border-none shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all whitespace-nowrap"
              >
                {t("header.dashboard")}
              </Button>
            ) : (
              <Button
                onClick={() => handleNavigate("/login")}
                className="border border-gray-200 text-gray-700 hover:text-gray-900 hover:border-gray-300 transition-all whitespace-nowrap"
              >
                {t("header.login")}
              </Button>
            )}
            <button
              className={`inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 text-gray-700 ${
                isAuthenticated ? "" : "md:hidden"
              }`}
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle navigation"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {menuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
        <div
          className={`mt-4 transition-all duration-300 ${
            menuOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
          } ${
            !isAuthenticated ? "md:mt-0 md:max-h-none md:opacity-100" : ""
          } overflow-hidden`}
        >
          <div
            className={`flex flex-col md:flex-row flex-wrap items-center gap-3 sm:gap-4 w-full md:w-auto ${
              isRTL
                ? "md:flex-row-reverse md:justify-end"
                : "md:justify-end"
            }`}
          >
          {isRTL ? (
            <>
              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => handleNavigate("/settings")}
                    className="w-full sm:w-auto text-gray-700 hover:text-gray-900 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-gray-100 flex items-center gap-2 justify-center"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    {t("header.profile")}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full sm:w-auto text-gray-700 hover:text-red-600 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-gray-100 flex items-center gap-2 justify-center"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    {t("header.logout")}
                  </button>
                  <button
                    onClick={() => handleNavigate("/pricing")}
                    className="w-full sm:w-auto text-gray-700 hover:text-gray-900 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-gray-100"
                  >
                    {t("header.pricing")}
                  </button>
                </>
              ) : (
                <>
                  <Button
                    type="primary"
                    onClick={() => handleNavigate("/signup")}
                    className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-blue-600 border-none shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all"
                  >
                    {t("header.getStarted")}
                  </Button>
                  <button
                    onClick={() => handleNavigate("/pricing")}
                    className="w-full sm:w-auto text-gray-700 hover:text-gray-900 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-gray-100"
                  >
                    {t("header.pricing")}
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <button
                onClick={() => handleNavigate("/pricing")}
                className="w-full sm:w-auto text-gray-700 hover:text-gray-900 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-gray-100"
              >
                {t("header.pricing")}
              </button>
              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => handleNavigate("/settings")}
                    className="w-full sm:w-auto text-gray-700 hover:text-gray-900 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-gray-100 flex items-center gap-2 justify-center"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    {t("header.profile")}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full sm:w-auto text-gray-700 hover:text-red-600 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-gray-100 flex items-center gap-2 justify-center"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    {t("header.logout")}
                  </button>
                </>
              ) : (
                <>
                  <Button
                    type="primary"
                    onClick={() => handleNavigate("/signup")}
                    className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-blue-600 border-none shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all"
                  >
                    {t("header.getStarted")}
                  </Button>
                </>
              )}
            </>
          )}
          </div>
        </div>
      </div>
    </header>
  );
}
