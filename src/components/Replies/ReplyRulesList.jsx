import { useState } from "react";
import { Button, Card } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import ReplyRuleItem from "./ReplyRuleItem";
import ReplyRuleForm from "./ReplyRuleForm";
import EmptyState from "../UI/EmptyState";

/**
 * ReplyRulesList - List of reply rules with add/edit/delete functionality
 */
export default function ReplyRulesList({
  rules = [],
  replyId,
  onRefresh,
  onSubmit,
  onDelete,
}) {
  const { t } = useTranslation();
  const [formVisible, setFormVisible] = useState(false);
  const [editingRule, setEditingRule] = useState(null);

  const handleAdd = () => {
    setEditingRule(null);
    setFormVisible(true);
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setFormVisible(true);
  };

  const handleDelete = async (ruleId) => {
    if (onDelete) {
      await onDelete(ruleId);
    } else if (onRefresh) {
      onRefresh();
    }
  };

  const handleSubmit = async (values) => {
    if (onSubmit) {
      try {
        await onSubmit(values, editingRule);
        setFormVisible(false);
        setEditingRule(null);
      } catch (error) {
        // Error is handled by parent
        console.error("Error in handleSubmit:", error);
      }
    } else if (onRefresh) {
      onRefresh();
    }
  };

  // Determine title based on number of rules
  const rulesTitle =
    rules.length <= 1 ? t("rules.titleSingle") : t("rules.titleMultiple");

  return (
    <Card
      title={rulesTitle}
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="small"
        >
          {t("rules.addRule")}
        </Button>
      }
    >
      {rules.length === 0 ? (
        <EmptyState
          message={t("rules.noRules")}
          description={t("rules.description")}
        >
          <Button type="primary" onClick={handleAdd}>
            {t("rules.addRule")}
          </Button>
        </EmptyState>
      ) : (
        <div className="space-y-2">
          {rules.map((rule) => (
            <ReplyRuleItem
              key={rule.id}
              rule={rule}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <ReplyRuleForm
        visible={formVisible}
        onCancel={() => {
          setFormVisible(false);
          setEditingRule(null);
        }}
        onSubmit={handleSubmit}
        initialValues={editingRule}
        replyId={replyId}
      />
    </Card>
  );
}
