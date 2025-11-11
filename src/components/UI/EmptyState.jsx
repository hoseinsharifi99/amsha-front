import { Empty } from "antd";

/**
 * EmptyState component - Display empty state with message and optional action
 * @param {Object} props
 * @param {string} props.message - Message to display
 * @param {string} props.description - Description text
 * @param {React.ReactNode} props.image - Custom image (optional)
 * @param {React.ReactNode} props.children - Additional content (e.g., action buttons)
 */
export default function EmptyState({ 
  message, 
  description, 
  image, 
  children 
}) {
  return (
    <Empty
      image={image || Empty.PRESENTED_IMAGE_SIMPLE}
      description={
        <div>
          {message && <div className="text-lg font-semibold mb-2">{message}</div>}
          {description && <div className="text-gray-500">{description}</div>}
        </div>
      }
    >
      {children}
    </Empty>
  );
}

