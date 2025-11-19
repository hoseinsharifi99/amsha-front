import { Button, Popconfirm } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

/**
 * ReplyRuleItem - Individual rule item component
 */
export default function ReplyRuleItem({ rule, onEdit, onDelete }) {
  const { t } = useTranslation();

  const handleDelete = async () => {
    if (onDelete) {
      await onDelete(rule.id);
    }
  };

  return (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium text-gray-900">
            {rule.value}
          </span>
        </div>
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
          <Button type="text" danger icon={<DeleteOutlined />} size="small" />
        </Popconfirm>
      </div>
    </div>
  );
}
