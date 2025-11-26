import InstagramDMMockup from "./InstagramDMMockup";
import StepItem from "./StepItem";
import { useRTL } from "../hooks/useRTL";
import { useTranslation } from "react-i18next";

const steps = [
  {
    number: 1,
    title: "Connect Your Instagram Account",
    description:
      "Securely link your Instagram business account with just a few clicks. We use official Instagram APIs for maximum security.",
    gradientFrom: "from-purple-600",
    gradientTo: "to-blue-600",
    shadowColor: "shadow-purple-500/30",
    hoverTextColor: "group-hover:text-purple-600",
    connectorFrom: "from-purple-200",
    connectorTo: "to-blue-200",
  },
  {
    number: 2,
    title: "Create Auto-Reply Rules",
    description:
      "Set up intelligent rules for when to send automatic responses. Use keywords, exact matches, or custom patterns.",
    gradientFrom: "from-blue-600",
    gradientTo: "to-indigo-600",
    shadowColor: "shadow-blue-500/30",
    hoverTextColor: "group-hover:text-blue-600",
    connectorFrom: "from-blue-200",
    connectorTo: "to-indigo-200",
  },
  {
    number: 3,
    title: "Design Your Messages",
    description:
      "Create beautiful message content with text, images, videos, and interactive buttons. Preview exactly how they'll look.",
    gradientFrom: "from-indigo-600",
    gradientTo: "to-purple-600",
    shadowColor: "shadow-indigo-500/30",
    hoverTextColor: "group-hover:text-indigo-600",
    connectorFrom: "from-indigo-200",
    connectorTo: "to-purple-200",
  },
  {
    number: 4,
    title: "Go Live & Engage",
    description:
      "Activate your auto-replies and start engaging with your customers 24/7. Monitor performance in real-time.",
    gradientFrom: "from-purple-600",
    gradientTo: "to-pink-600",
    shadowColor: "shadow-purple-500/30",
    hoverTextColor: "group-hover:text-purple-600",
    isLast: true,
  },
];

export default function HowItWorksSection() {
  const isRTL = useRTL();
  const { t } = useTranslation();

  return (
    <section className="py-24 px-6 md:px-12 lg:px-20 bg-gradient-to-b from-white to-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            How It{" "}
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Works
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get started in minutes with our simple, intuitive setup process
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Side - Numbered Steps */}
          <div className={`space-y-8 ${isRTL ? "md:order-2" : ""}`}>
            {steps.map((step, index) => (
              <StepItem
                key={step.number}
                {...step}
                isLast={index === steps.length - 1}
              />
            ))}
          </div>

          {/* Right Side - Instagram DM Preview */}
          <div
            className={`flex justify-center items-center ${
              isRTL ? "md:justify-start md:order-1" : "md:justify-end"
            }`}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-3xl blur-2xl opacity-20 transform -rotate-6"></div>
              <div className="relative transform hover:scale-105 transition-transform duration-300">
                <InstagramDMMockup
                  title="Instagram DM Preview"
                  messages={[
                    {
                      type: "sent",
                      text: "Hey! What are your store hours?",
                      timestamp: "10:30 AM",
                    },
                    {
                      type: "received",
                      text: "Hi there! 👋 We're open Monday-Friday 9AM-6PM and Saturday-Sunday 10AM-4PM. How can we help you today?",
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

