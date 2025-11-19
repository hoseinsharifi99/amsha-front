import { useState } from "react";
import { Button, Card, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import ReplyContentItem from "./ReplyContentItem";
import ReplyContentForm from "./ReplyContentForm";
import EmptyState from "../UI/EmptyState";

/**
 * SortableContentItem - Wrapper component to make ReplyContentItem sortable
 */
function SortableContentItem({
  content,
  onEdit,
  onDelete,
  dragDisabled = false,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: content.id,
    disabled: dragDisabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1000 : 1,
    position: "relative",
  };

  return (
    <div ref={setNodeRef} style={style}>
      <ReplyContentItem
        content={content}
        onEdit={onEdit}
        onDelete={onDelete}
        isDragging={isDragging}
        dragHandleProps={dragDisabled ? null : { ...attributes, ...listeners }}
        dragDisabled={dragDisabled}
      />
    </div>
  );
}

/**
 * ReplyContentsList - List of reply contents with add/edit/delete functionality
 * Supports drag-and-drop reordering
 */
export default function ReplyContentsList({
  contents = [],
  replyId,
  onRefresh,
  onSubmit,
  onDelete,
  onReorder,
  disabled = false,
  hasQuickReply = false,
  quickReplyContent = null,
}) {
  const { t } = useTranslation();
  const [formVisible, setFormVisible] = useState(false);
  const [editingContent, setEditingContent] = useState(null);

  // Sort contents by order
  const sortedContents = [...contents].sort(
    (a, b) => (a.order || 0) - (b.order || 0)
  );

  // Configure sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleAdd = () => {
    if (disabled) return;
    // Content can be added even if quick reply exists, but it will be inserted before quick reply
    setEditingContent(null);
    setFormVisible(true);
  };

  const handleEdit = (content) => {
    if (disabled) return;
    setEditingContent(content);
    setFormVisible(true);
  };

  const handleDelete = async (contentId) => {
    if (disabled) return;
    if (onDelete) {
      await onDelete(contentId);
    } else if (onRefresh) {
      onRefresh();
    }
  };

  const handleSubmit = async (formData, contentId) => {
    if (disabled) return;
    if (onSubmit) {
      await onSubmit(formData, contentId);
      setFormVisible(false);
      setEditingContent(null);
    } else if (onRefresh) {
      onRefresh();
    }
  };

  const handleDragEnd = (event) => {
    if (disabled) return;
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sortedContents.findIndex(
        (item) => item.id === active.id
      );
      const newIndex = sortedContents.findIndex((item) => item.id === over.id);

      // Enforce quick reply must be last
      const activeContent = sortedContents[oldIndex];

      // Prevent moving quick reply from last position
      if (activeContent?.content_type === "quick_reply") {
        const lastIndex = sortedContents.length - 1;
        if (newIndex !== lastIndex) {
          message.warning(t("contents.quickReplyMustBeLast"));
          return;
        }
      }

      // Prevent moving other items after quick reply
      if (hasQuickReply && activeContent?.content_type !== "quick_reply") {
        const quickReplyIndex = sortedContents.findIndex(
          (c) => c.content_type === "quick_reply"
        );
        if (newIndex > quickReplyIndex) {
          message.warning(t("contents.cannotMoveAfterQuickReply"));
          return;
        }
      }

      const newOrder = arrayMove(sortedContents, oldIndex, newIndex);

      // Call onReorder callback with new order
      if (onReorder) {
        const contentIds = newOrder.map((content) => content.id);
        onReorder(contentIds);
      }
    }
  };

  // Determine title based on number of contents
  const contentsTitle =
    contents.length <= 1
      ? t("contents.titleSingle")
      : t("contents.titleMultiple");

  return (
    <Card
      title={
        <span className={disabled ? "text-gray-400" : ""}>{contentsTitle}</span>
      }
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="small"
          disabled={disabled}
        >
          {t("contents.addContent")}
        </Button>
      }
      style={
        disabled
          ? {
              opacity: 0.65,
              backgroundColor: "#fafafa",
              borderColor: "#e0e0e0",
              position: "relative",
            }
          : {}
      }
      className={disabled ? "cursor-not-allowed" : ""}
      headStyle={
        disabled
          ? {
              backgroundColor: "#f5f5f5",
              borderBottomColor: "#e0e0e0",
            }
          : {}
      }
      bodyStyle={
        disabled
          ? {
              backgroundColor: "#fafafa",
              color: "#999",
            }
          : {}
      }
    >
      {disabled ? (
        <div className="text-center py-8">
          <p className="text-gray-400 text-base">
            {t("contents.createReplyFirst")}
          </p>
        </div>
      ) : sortedContents.length === 0 ? (
        <EmptyState
          message={t("contents.noContents")}
          description={t("contents.description")}
        >
          <Button type="primary" onClick={handleAdd}>
            {t("contents.addContent")}
          </Button>
        </EmptyState>
      ) : (
        <DndContext
          sensors={disabled ? [] : sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortedContents.map((c) => c.id)}
            strategy={verticalListSortingStrategy}
          >
            <div
              className="space-y-2"
              style={disabled ? { pointerEvents: "none", opacity: 0.6 } : {}}
            >
              {sortedContents.map((content) => {
                const isQuickReply = content.content_type === "quick_reply";
                // Quick reply should never be draggable (must stay last)
                // Other items are draggable but will be prevented from moving after quick reply in handleDragEnd
                const dragDisabled = disabled || isQuickReply;

                return (
                  <SortableContentItem
                    key={content.id}
                    content={content}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    disabled={disabled}
                    dragDisabled={dragDisabled}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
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
        hasQuickReply={hasQuickReply}
        quickReplyContent={quickReplyContent}
      />
    </Card>
  );
}
