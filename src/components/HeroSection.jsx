import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import InstagramDMMockup from "./InstagramDMMockup";
import { useRTL } from "../hooks/useRTL";

export default function HeroSection() {
  const navigate = useNavigate();
  const isRTL = useRTL();
  const { t } = useTranslation();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 py-20 md:py-28 px-6 md:px-12 lg:px-20">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Side - Product Introduction */}
          <div className={`text-gray-900 ${isRTL ? "md:order-2" : ""}`}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full border border-purple-100 mb-6">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-sm font-medium text-gray-700">
                {t("home.aiPoweredAutomation")}
              </span>
            </div>

            <h1
              className={`text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight ${
                isRTL ? "md:text-right" : "md:text-left"
              }`}
            >
              <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                {t("home.automateYour")}
              </span>
              <br />
              <span className="text-gray-900">{t("home.instagramDMs")}</span>
            </h1>

            <p
              className={`text-xl md:text-2xl text-gray-600 mb-10 leading-relaxed ${
                isRTL ? "md:text-right" : "md:text-left"
              }`}
            >
              {t("home.intelligentAutoReplies")}
            </p>

            <div
              className={`flex flex-col sm:flex-row gap-4 mb-12 ${
                isRTL ? "md:justify-end" : "md:justify-start"
              }`}
            >
              <Button
                size="large"
                className={`bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-none rounded-xl shadow-xl shadow-purple-500/30 h-14 px-8 font-semibold text-lg flex items-center justify-center gap-2 transition-all hover:scale-105 ${
                  isRTL ? "flex-row-reverse" : ""
                }`}
                onClick={() => navigate("/signup")}
              >
                {t("home.startFreeTrial")}
                <svg
                  className={`w-5 h-5 ${isRTL ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </Button>
              <Button
                size="large"
                className={`bg-white text-gray-900 border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 rounded-xl shadow-lg h-14 px-8 font-semibold text-lg flex items-center justify-center gap-2 transition-all ${
                  isRTL ? "flex-row-reverse" : ""
                }`}
                onClick={() => navigate("/login")}
              >
                {t("home.watchDemo")}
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
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </Button>
            </div>

            {/* Stats */}
            <div
              className={`flex flex-wrap gap-8 ${
                isRTL ? "md:justify-end" : "md:justify-start"
              }`}
            >
              <div>
                <div className="text-3xl font-bold text-gray-900">24/7</div>
                <div className="text-sm text-gray-600">
                  {t("home.alwaysAvailable")}
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900">99.9%</div>
                <div className="text-sm text-gray-600">{t("home.uptime")}</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900">1M+</div>
                <div className="text-sm text-gray-600">
                  {t("home.messagesSent")}
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Instagram DM Mockup */}
          <div
            className={`flex justify-center items-center ${
              isRTL ? "md:justify-start md:order-1" : "md:justify-end"
            }`}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-blue-400 rounded-3xl blur-2xl opacity-20 transform rotate-6"></div>
              <div className="relative transform hover:scale-105 transition-transform duration-300">
                <InstagramDMMockup
                  title="Instagram DM"
                  messages={[
                    {
                      type: "sent",
                      text: "Hey! What are your store hours?",
                      timestamp: "10:30 AM",
                    },
                    {
                      type: "received",
                      text: "Hi! We're open Mon-Fri 9-6 and Sat-Sun 10-4. How can we help?",
                      timestamp: "10:31 AM",
                    },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
