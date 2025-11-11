import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { ConfigProvider } from "antd";

/**
 * Custom hook to get RTL direction
 * Checks i18n language first, then falls back to Ant Design ConfigProvider
 * @returns {boolean} - True if RTL is enabled, false otherwise
 */
export function useRTL() {
  const { i18n } = useTranslation();
  const context = useContext(ConfigProvider.ConfigContext);

  // Primary check: i18n language
  if (i18n.language === "fa") {
    return true;
  }

  // Fallback: Ant Design ConfigProvider
  return context?.direction === "rtl";
}
