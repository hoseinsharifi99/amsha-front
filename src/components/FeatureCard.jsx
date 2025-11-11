/**
 * FeatureCard component for displaying individual features
 * @param {Object} props
 * @param {string} props.icon - SVG icon path
 * @param {string} props.title - Feature title
 * @param {string} props.description - Feature description
 * @param {string} props.gradientFrom - Tailwind gradient from color
 * @param {string} props.gradientTo - Tailwind gradient to color
 * @param {string} props.shadowColor - Tailwind shadow color
 * @param {string} props.hoverBorderColor - Tailwind hover border color
 * @param {string} props.hoverShadowColor - Tailwind hover shadow color
 */
export default function FeatureCard({
  icon,
  title,
  description,
  gradientFrom = "from-purple-500",
  gradientTo = "to-purple-600",
  shadowColor = "shadow-purple-500/20",
  hoverBorderColor = "hover:border-purple-200",
  hoverShadowColor = "hover:shadow-purple-100",
  hoverBgFrom = "from-purple-50",
  hoverBgTo = "to-blue-50",
}) {
  return (
    <div
      className={`group relative bg-white rounded-2xl p-8 border border-gray-100 ${hoverBorderColor} transition-all duration-300 hover:shadow-xl ${hoverShadowColor}`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${hoverBgFrom} ${hoverBgTo} opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300`}
      ></div>
      <div className="relative">
        <div
          className={`w-16 h-16 bg-gradient-to-br ${gradientFrom} ${gradientTo} rounded-xl flex items-center justify-center mb-6 shadow-lg ${shadowColor} group-hover:scale-110 transition-transform duration-300`}
        >
          {icon}
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">{title}</h3>
        <p className="text-gray-600 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

