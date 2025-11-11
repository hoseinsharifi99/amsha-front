import { Alert } from "antd";
import { useTranslation } from "react-i18next";

/**
 * ErrorMessage component - Display error message
 * @param {Object} props
 * @param {string} props.message - Error message
 * @param {string} props.description - Error description
 * @param {boolean} props.showIcon - Whether to show icon
 * @param {string} props.type - Alert type (error, warning, info, success)
 */
export default function ErrorMessage({ 
  message, 
  description, 
  showIcon = true,
  type = "error" 
}) {
  const { t } = useTranslation();
  
  return (
    <Alert
      message={message || t("messages.error.somethingWentWrong")}
      description={description}
      type={type}
      showIcon={showIcon}
      closable
      className="mb-4"
    />
  );
}

