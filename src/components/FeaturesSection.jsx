import FeatureCard from "./FeatureCard";

const features = [
  {
    icon: (
      <svg
        className="w-8 h-8 text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
        />
      </svg>
    ),
    title: "Smart Auto-Replies",
    description:
      "Set up intelligent rules to automatically respond to common inquiries. Support for exact matches, keywords, and custom patterns with AI-powered understanding.",
    gradientFrom: "from-purple-500",
    gradientTo: "to-purple-600",
    shadowColor: "shadow-purple-500/20",
    hoverBorderColor: "hover:border-purple-200",
    hoverShadowColor: "hover:shadow-purple-100",
    hoverBgFrom: "from-purple-50",
    hoverBgTo: "to-blue-50",
  },
  {
    icon: (
      <svg
        className="w-8 h-8 text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
    title: "Rich Message Content",
    description:
      "Create beautiful responses with text, images, videos, and interactive buttons. Preview exactly how they'll look in Instagram DMs before sending.",
    gradientFrom: "from-blue-500",
    gradientTo: "to-blue-600",
    shadowColor: "shadow-blue-500/20",
    hoverBorderColor: "hover:border-blue-200",
    hoverShadowColor: "hover:shadow-blue-100",
    hoverBgFrom: "from-blue-50",
    hoverBgTo: "to-indigo-50",
  },
  {
    icon: (
      <svg
        className="w-8 h-8 text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
        />
      </svg>
    ),
    title: "Multi-Account Management",
    description:
      "Seamlessly connect multiple Instagram accounts and manage all your profiles from one unified dashboard with advanced analytics.",
    gradientFrom: "from-indigo-500",
    gradientTo: "to-indigo-600",
    shadowColor: "shadow-indigo-500/20",
    hoverBorderColor: "hover:border-indigo-200",
    hoverShadowColor: "hover:shadow-indigo-100",
    hoverBgFrom: "from-indigo-50",
    hoverBgTo: "to-purple-50",
  },
];

export default function FeaturesSection() {
  return (
    <section className="py-24 px-6 md:px-12 lg:px-20 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Powerful Features for
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              {" "}
              Modern Businesses
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to automate and enhance your Instagram customer
            service
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
}

