import { useState } from "react";
import { Button, Card } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import ReplyContentItem from "./ReplyContentItem";
import ReplyContentForm from "./ReplyContentForm";
import EmptyState from "../UI/EmptyState";

/**
 * ReplyContentsList - List of reply contents with add/edit/delete functionality
 * Supports drag-and-drop reordering (basic implementation)
 */
export default function ReplyContentsList({ contents = [], replyId, onRefresh, onSubmit, onDelete }) {
  const { t } = useTranslation();
  const [formVisible, setFormVisible] = useState(false);
  const [editingContent, setEditingContent] = useState(null);

  // Sort contents by order
  const sortedContents = [...contents].sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleAdd = () => {
    setEditingContent(null);
    setFormVisible(true);
  };

  const handleEdit = (content) => {
    setEditingContent(content);
    setFormVisible(true);
  };

  const handleDelete = async (contentId) => {
    if (onDelete) {
      await onDelete(contentId);
    } else if (onRefresh) {
      onRefresh();
    }
  };

  const handleSubmit = async (formData, contentId) => {
    if (onSubmit) {
      await onSubmit(formData, contentId);
      setFormVisible(false);
      setEditingContent(null);
    } else if (onRefresh) {
      onRefresh();
    }
  };

  return (
    <Card
      title={t("contents.title")}
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="small"
        >
          {t("contents.addContent")}
        </Button>
      }
    >
      {sortedContents.length === 0 ? (
        <EmptyState
          message={t("contents.noContents")}
          description={t("contents.addContent") + " " + t("contents.noContents").toLowerCase()}
        >
          <Button type="primary" onClick={handleAdd}>
            {t("contents.addContent")}
          </Button>
        </EmptyState>
      ) : (
        <div className="space-y-2">
          {sortedContents.map((content) => (
            <ReplyContentItem
              key={content.id}
              content={content}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <ReplyContentForm
        visible={formVisible}
        onCancel={() => {
          setFormVisible(false);
          setEditingContent(null);
        }}
        onSubmit={handleSubmit}
        initialValues={editingContent}
        replyId={replyId}
        currentContents={contents}
      />
    </Card>
  );
}

