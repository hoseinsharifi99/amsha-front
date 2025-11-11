import { Button, Tag, Popconfirm, message } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

/**
 * ReplyRuleItem - Individual rule item component
 */
export default function ReplyRuleItem({ rule, onEdit, onDelete }) {
  const { t } = useTranslation();

  const ruleTypeLabels = {
    exact: t("rules.exactMatch"),
    contains: t("rules.contains"),
    starts_with: t("rules.startsWith"),
    ends_with: t("rules.endsWith"),
    regex: t("rules.regularExpression"),
  };

  const ruleTypeColors = {
    exact: "blue",
    contains: "green",
    starts_with: "orange",
    ends_with: "purple",
    regex: "red",
  };

  const handleDelete = async () => {
    if (onDelete) {
      await onDelete(rule.id);
    }
  };

  return (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <Tag color={ruleTypeColors[rule.type] || "default"}>
            {ruleTypeLabels[rule.type] || rule.type}
          </Tag>
          <span className="text-sm font-medium text-gray-900">{rule.value}</span>
        </div>
        {rule.created_at && (
          <div className="text-xs text-gray-500">
            {new Date(rule.created_at).toLocaleDateString()}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="text"
          icon={<EditOutlined />}
          onClick={() => onEdit(rule)}
          size="small"
        />
        <Popconfirm
          title={t("rules.confirmDeleteRule")}
          onConfirm={handleDelete}
          okText={t("common.yes")}
          cancelText={t("common.no")}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            size="small"
          />
        </Popconfirm>
      </div>
    </div>
  );
}

