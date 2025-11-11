import { Button, Tag, Popconfirm, Image } from "antd";
import { EditOutlined, DeleteOutlined, DragOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

/**
 * ReplyContentItem - Individual content item component
 */
export default function ReplyContentItem({ content, onEdit, onDelete, isDragging = false }) {
  const { t } = useTranslation();

  const contentTypeLabels = {
    text: t("contents.text"),
    image: t("contents.image"),
    video: t("contents.video"),
    audio: t("contents.audio"),
    quick_reply: t("contents.quickReply"),
  };

  const contentTypeColors = {
    text: "blue",
    image: "green",
    video: "purple",
    audio: "orange",
    quick_reply: "cyan",
  };

  const handleDelete = async () => {
    try {
      await onDelete(content.id);
    } catch (error) {
      // Error handled by parent
    }
  };

  return (
    <div
      className={`flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-center justify-center w-8 h-8 text-gray-400 cursor-move">
        <DragOutlined />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <Tag color={contentTypeColors[content.content_type] || "default"}>
            {contentTypeLabels[content.content_type] || content.content_type}
          </Tag>
          {content.order !== undefined && (
            <span className="text-xs text-gray-500">#{content.order + 1}</span>
          )}
          {content.delay_seconds > 0 && (
            <span className="text-xs text-gray-500">
              {t("contents.delaySeconds")}: {content.delay_seconds}s
            </span>
          )}
        </div>

        {/* Text Content */}
        {content.content_type === "text" && content.text && (
          <div className="text-sm text-gray-700 mb-2 line-clamp-2">{content.text}</div>
        )}

        {/* Image Content */}
        {content.content_type === "image" && content.file_url && (
          <div className="mb-2">
            <Image
              src={content.file_url}
              alt="Content"
              width={100}
              height={100}
              className="rounded object-cover"
            />
          </div>
        )}

        {/* Video Content */}
        {content.content_type === "video" && content.file_url && (
          <div className="mb-2 text-xs text-gray-500">
            {t("contents.video")}: {content.file_url.split("/").pop()}
          </div>
        )}

        {/* Audio Content */}
        {content.content_type === "audio" && content.file_url && (
          <div className="mb-2 text-xs text-gray-500">
            {t("contents.audio")}: {content.file_url.split("/").pop()}
          </div>
        )}

        {/* Quick Replies */}
        {content.content_type === "quick_reply" && content.quick_replies && (
          <div className="flex flex-wrap gap-1 mb-2">
            {content.quick_replies.map((reply, idx) => (
              <Tag key={idx} size="small">
                {reply.title || reply}
              </Tag>
            ))}
          </div>
        )}

        {/* Buttons */}
        {content.buttons && content.buttons.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {content.buttons.map((button, idx) => (
              <Tag key={idx} size="small" color="blue">
                {button.title || button.text || `Button ${idx + 1}`}
              </Tag>
            ))}
          </div>
        )}

        {content.created_at && (
          <div className="text-xs text-gray-500 mt-2">
            {new Date(content.created_at).toLocaleDateString()}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <Button
          type="text"
          icon={<EditOutlined />}
          onClick={() => onEdit(content)}
          size="small"
        />
        <Popconfirm
          title={t("contents.confirmDeleteContent")}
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

