import { useRTL } from "../hooks/useRTL";

/**
 * StepItem component for displaying individual steps in How It Works section
 * @param {Object} props
 * @param {number} props.number - Step number
 * @param {string} props.title - Step title
 * @param {string} props.description - Step description
 * @param {boolean} props.isLast - Whether this is the last step
 * @param {string} props.gradientFrom - Tailwind gradient from color
 * @param {string} props.gradientTo - Tailwind gradient to color
 * @param {string} props.shadowColor - Tailwind shadow color
 * @param {string} props.hoverTextColor - Tailwind hover text color
 * @param {string} props.connectorFrom - Tailwind connector gradient from color
 * @param {string} props.connectorTo - Tailwind connector gradient to color
 */
export default function StepItem({
  number,
  title,
  description,
  isLast = false,
  gradientFrom = "from-purple-600",
  gradientTo = "to-blue-600",
  shadowColor = "shadow-purple-500/30",
  hoverTextColor = "group-hover:text-purple-600",
  connectorFrom = "from-purple-200",
  connectorTo = "to-blue-200",
}) {
  const isRTL = useRTL();

  return (
    <div className={`flex gap-6 group ${isRTL ? "flex-row-reverse" : ""}`}>
      <div className="flex-shrink-0 relative">
        <div
          className={`w-14 h-14 bg-gradient-to-br ${gradientFrom} ${gradientTo} rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg ${shadowColor} group-hover:scale-110 transition-transform duration-300`}
        >
          {number}
        </div>
        {!isLast && (
          <>
            {!isRTL && (
              <div
                className={`absolute left-1/2 top-full w-0.5 h-8 bg-gradient-to-b ${connectorFrom} ${connectorTo} transform -translate-x-1/2`}
              ></div>
            )}
            {isRTL && (
              <div
                className={`absolute right-1/2 top-full w-0.5 h-8 bg-gradient-to-b ${connectorFrom} ${connectorTo} transform translate-x-1/2`}
              ></div>
            )}
          </>
        )}
      </div>
      <div className="flex-1">
        <h3
          className={`text-2xl font-bold text-gray-900 mb-2 ${hoverTextColor} transition-colors`}
        >
          {title}
        </h3>
        <p className="text-gray-600 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

