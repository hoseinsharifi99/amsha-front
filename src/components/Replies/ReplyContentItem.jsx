import { useState, useRef } from "react";
import { Button, Tag, Popconfirm, Image, Modal } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import VoiceMessagePlayer from "./VoiceMessagePlayer";

/**
 * ReplyContentItem - Individual content item component
 */
export default function ReplyContentItem({
  content,
  onEdit,
  onDelete,
  isDragging = false,
  dragHandleProps = null,
  disabled = false,
  dragDisabled = false,
}) {
  const { t } = useTranslation();
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const videoRef = useRef(null);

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
    if (disabled) return;
    try {
      await onDelete(content.id);
    } catch {
      // Error handled by parent
    }
  };

  return (
    <div
      className={`flex items-start gap-3 p-4 border rounded-lg transition-all ${
        disabled
          ? "border-gray-200 bg-gray-50 opacity-60"
          : isDragging
          ? "border-blue-400 shadow-lg shadow-gray-400/50"
          : "border-gray-200 hover:bg-gray-50"
      }`}
    >
      <div
        className={`flex items-center justify-center w-8 h-8 text-gray-400 ${
          disabled || dragDisabled ? "cursor-not-allowed" : "cursor-move"
        }`}
        {...(disabled || dragDisabled ? {} : dragHandleProps)}
      >
        <svg
          width="12"
          height="16"
          viewBox="0 0 12 16"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="3" cy="3" r="1.5" fill="currentColor" />
          <circle cx="9" cy="3" r="1.5" fill="currentColor" />
          <circle cx="3" cy="8" r="1.5" fill="currentColor" />
          <circle cx="9" cy="8" r="1.5" fill="currentColor" />
          <circle cx="3" cy="13" r="1.5" fill="currentColor" />
          <circle cx="9" cy="13" r="1.5" fill="currentColor" />
        </svg>
      </div>

      <div className={`flex-1 min-w-0 ${disabled ? "text-gray-400" : ""}`}>
        <div className="flex items-center gap-2 mb-2">
          <Tag
            color={
              disabled
                ? "default"
                : contentTypeColors[content.content_type] || "default"
            }
          >
            {contentTypeLabels[content.content_type] || content.content_type}
          </Tag>
          {content.order !== undefined && (
            <span
              className={`text-xs ${
                disabled ? "text-gray-400" : "text-gray-500"
              }`}
            >
              #{content.order + 1}
            </span>
          )}
        </div>

        {/* Text Content */}
        {content.content_type === "text" && content.text && (
          <div
            className={`text-sm mb-2 line-clamp-2 ${
              disabled ? "text-gray-400" : "text-gray-700"
            }`}
          >
            {content.text}
          </div>
        )}

        {/* Image Content */}
        {content.content_type === "image" && content.file_url && (
          <div className={`mb-2 ${disabled ? "opacity-60" : ""}`}>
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
          <div className={`mb-2 relative ${disabled ? "opacity-60" : ""}`}>
            {content.thumbnail_url &&
            typeof content.thumbnail_url === "string" &&
            content.thumbnail_url.trim() !== "" ? (
              <Image
                src={content.thumbnail_url}
                alt="Video thumbnail"
                width={200}
                height={150}
                className="rounded object-cover cursor-pointer"
                preview={false}
                onClick={() => !disabled && setVideoModalVisible(true)}
              />
            ) : (
              <div
                className="rounded object-cover cursor-pointer bg-gray-200 flex items-center justify-center"
                style={{ width: "200px", height: "150px" }}
                onClick={() => !disabled && setVideoModalVisible(true)}
              >
                <span className="text-gray-500 text-sm">No thumbnail</span>
              </div>
            )}
            <Modal
              open={videoModalVisible}
              onCancel={() => {
                if (videoRef.current) {
                  videoRef.current.pause();
                  videoRef.current.currentTime = 0;
                }
                setVideoModalVisible(false);
              }}
              footer={null}
              width="auto"
              centered
              styles={{
                body: { padding: "24px" },
              }}
            >
              <video
                ref={videoRef}
                src={content.file_url}
                controls
                autoPlay
                style={{
                  maxWidth: "90vw",
                  maxHeight: "90vh",
                  display: "block",
                }}
              >
                Your browser does not support the video tag.
              </video>
            </Modal>
          </div>
        )}

        {/* Audio Content */}
        {content.content_type === "audio" && content.file_url && (
          <div className={`mb-2 ${disabled ? "opacity-60" : ""}`}>
            <VoiceMessagePlayer
              audioUrl={content.file_url}
              type="sent"
              compact={true}
            />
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
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button
          type="text"
          icon={<EditOutlined />}
          onClick={() => !disabled && onEdit(content)}
          size="small"
          disabled={disabled}
        />
        <Popconfirm
          title={t("contents.confirmDeleteContent")}
          onConfirm={handleDelete}
          okText={t("common.yes")}
          cancelText={t("common.no")}
          disabled={disabled}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            size="small"
            disabled={disabled}
          />
        </Popconfirm>
      </div>
    </div>
  );
}
