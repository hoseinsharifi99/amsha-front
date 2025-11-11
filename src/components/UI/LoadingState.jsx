import { Spin } from "antd";

/**
 * LoadingState component - Display loading spinner
 * @param {Object} props
 * @param {string} props.tip - Loading text
 * @param {string} props.size - Size of spinner (small, default, large)
 * @param {boolean} props.spinning - Whether to show spinner
 */
export default function LoadingState({ 
  tip, 
  size = "large", 
  spinning = true 
}) {
  return (
    <div className="flex justify-center items-center py-12">
      <Spin size={size} tip={tip} spinning={spinning} />
    </div>
  );
}

