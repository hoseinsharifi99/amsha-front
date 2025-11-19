import { useState, useEffect, useRef } from "react";
import {
  Form,
  Input,
  Button,
  Modal,
  Upload,
  InputNumber,
  message,
  Select,
} from "antd";
import {
  UploadOutlined,
  PlusOutlined,
  DeleteOutlined,
  FileTextOutlined,
  PictureOutlined,
  VideoCameraOutlined,
  SoundOutlined,
  MessageOutlined,
  AudioOutlined,
  StopOutlined,
  LinkOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";

const { TextArea } = Input;

// Helper function to convert hex to rgba
const hexToRgba = (hex, alpha = 0.1) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// Helper function to lighten a hex color
const lightenColor = (hex, percent = 30) => {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, ((num >> 16) & 0xff) + percent);
  const g = Math.min(255, ((num >> 8) & 0xff) + percent);
  const b = Math.min(255, (num & 0xff) + percent);
  return `rgb(${r}, ${g}, ${b})`;
};

/**
 * ReplyContentForm - Form for adding/editing reply contents
 */
export default function ReplyContentForm({
  visible,
  onCancel,
  onSubmit,
  initialValues,
  replyId,
  currentContents = [], // For determining next order
  hasQuickReply = false,
  quickReplyContent = null,
}) {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [contentType, setContentType] = useState("text");
  const [fileList, setFileList] = useState([]);
  const [quickReplies, setQuickReplies] = useState([]);
  const [buttons, setButtons] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (visible) {
      if (initialValues) {
        form.setFieldsValue({
          content_type: initialValues.content_type || "text",
          text: initialValues.text,
        });
        setContentType(initialValues.content_type || "text");

        // Handle quick_replies
        if (initialValues.quick_replies) {
          const qr = Array.isArray(initialValues.quick_replies)
            ? initialValues.quick_replies
            : typeof initialValues.quick_replies === "string"
            ? JSON.parse(initialValues.quick_replies)
            : [];
          setQuickReplies(qr);
        } else {
          setQuickReplies([]);
        }

        // Handle buttons
        if (initialValues.buttons) {
          const btn = Array.isArray(initialValues.buttons)
            ? initialValues.buttons
            : typeof initialValues.buttons === "string"
            ? JSON.parse(initialValues.buttons)
            : [];
          // Set showUrlInput based on button type
          const buttonsWithState = btn.map((button) => ({
            ...button,
            showUrlInput: button.type === "web_url",
            // Ensure payload is set for postback buttons
            payload:
              button.type === "postback"
                ? button.payload || button.title || ""
                : button.payload || "",
          }));
          setButtons(buttonsWithState);
        } else {
          setButtons([]);
        }

        // Handle file
        if (initialValues.file_url) {
          setFileList([
            {
              uid: "-1",
              name: "current-file",
              status: "done",
              url: initialValues.file_url,
            },
          ]);
        } else {
          setFileList([]);
        }
      } else {
        form.resetFields();
        setContentType("text");
        setFileList([]);
        setQuickReplies([]);
        setButtons([]);
        setRecordedAudio(null);
        setIsRecording(false);
        setRecordingTime(0);
      }
    }
  }, [visible, initialValues, form]);

  // Cleanup on unmount or when modal closes
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);
    // Clear recorded audio when a file is uploaded
    if (newFileList.length > 0) {
      setRecordedAudio(null);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });

        // Convert to MP3 format
        convertToMP3(audioBlob);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      message.error(t("contents.microphoneAccessDenied"));
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const convertToMP3 = async (audioBlob) => {
    try {
      // For now, we'll use the webm blob directly
      // The backend accepts webm files and can convert them to MP3 if needed
      // Create a File object with .webm extension (backend accepts both mp3 and webm)
      const audioFile = new File([audioBlob], `recording-${Date.now()}.webm`, {
        type: "audio/webm",
        lastModified: Date.now(),
      });

      // Create a preview URL
      const audioUrl = URL.createObjectURL(audioFile);
      setRecordedAudio({ file: audioFile, url: audioUrl });

      // Add to file list
      setFileList([
        {
          uid: "-1",
          name: audioFile.name,
          status: "done",
          originFileObj: audioFile,
        },
      ]);

      message.success(t("contents.recordingCompleted"));
    } catch (error) {
      console.error("Error processing audio:", error);
      message.error(t("contents.recordingConversionError"));
    }
  };

  const deleteRecording = () => {
    if (recordedAudio?.url) {
      URL.revokeObjectURL(recordedAudio.url);
    }
    setRecordedAudio(null);
    setFileList([]);
    setRecordingTime(0);
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      // Ensure replyId is a valid number
      const replyIdNum =
        typeof replyId === "number" ? replyId : parseInt(replyId, 10);
      if (isNaN(replyIdNum) || replyIdNum <= 0) {
        throw new Error("Invalid reply ID. Please save the reply first.");
      }

      const formData = new FormData();
      formData.append("content_type", values.content_type);
      formData.append("reply", String(replyIdNum));

      // Handle content based on type
      if (values.content_type === "text") {
        formData.append("text", values.text || "");
        // Format and validate buttons for text content
        if (buttons.length > 0) {
          const formattedButtons = buttons
            .map((btn) => {
              const formatted = {
                title: btn.title?.trim(),
                type: btn.type || "postback",
              };
              if (btn.type === "web_url") {
                formatted.url = btn.url?.trim();
              } else if (btn.type === "postback") {
                // For postback, payload should match title
                formatted.payload = btn.payload?.trim() || btn.title?.trim();
              }
              return formatted;
            })
            .filter((btn) => {
              // Validate: title is required, and either url (for web_url) or payload (for postback)
              if (!btn.title) return false;
              if (btn.type === "web_url") {
                return !!btn.url;
              } else {
                return !!btn.payload;
              }
            });
          if (formattedButtons.length > 0) {
            formData.append("buttons", JSON.stringify(formattedButtons));
          }
        }
      } else if (["image", "video", "audio"].includes(values.content_type)) {
        // Only append file if it's a new file upload
        if (fileList.length > 0 && fileList[0].originFileObj) {
          formData.append("file", fileList[0].originFileObj);
        }
        // For updates without new file, backend should keep existing file
      } else if (values.content_type === "quick_reply") {
        // Convert quick replies to proper format
        const formattedQuickReplies = quickReplies
          .map((qr) => (typeof qr === "string" ? { title: qr } : qr))
          .filter((qr) => qr.title && qr.title.trim());
        if (formattedQuickReplies.length > 0) {
          formData.append(
            "quick_replies",
            JSON.stringify(formattedQuickReplies)
          );
        }
      }

      // Buttons are now handled in the text content section above

      // Set order - use existing order for updates, or next available order for new content
      let order;
      if (initialValues?.id) {
        // For updates, keep existing order
        order = initialValues.order !== undefined ? initialValues.order : 0;
        formData.append("order", order);
      } else {
        // For new content, set order to next available
        const maxOrder =
          currentContents.length > 0
            ? Math.max(...currentContents.map((c) => c.order || 0))
            : -1;
        order = maxOrder + 1;
        formData.append("order", order);
      }

      // Handle delay_seconds: use existing value for updates, or calculate from order for new content
      let delaySeconds;
      if (initialValues?.id) {
        // For updates, preserve existing delay_seconds if it exists, otherwise use order
        delaySeconds =
          initialValues.delay_seconds !== undefined
            ? initialValues.delay_seconds
            : order;
      } else {
        // For new content, calculate delay_seconds based on order: order 0 = 0 delay, order 1 = 1 second, etc.
        delaySeconds = order;
      }
      formData.append("delay_seconds", delaySeconds);

      await onSubmit(formData, initialValues?.id);
      form.resetFields();
      setFileList([]);
      setQuickReplies([]);
      setButtons([]);
      onCancel();
    } catch (error) {
      // Error handling is done in parent component
      console.error("Error submitting content:", error);
    } finally {
      setLoading(false);
    }
  };

  const addQuickReply = () => {
    setQuickReplies([...quickReplies, ""]);
  };

  const removeQuickReply = (index) => {
    setQuickReplies(quickReplies.filter((_, i) => i !== index));
  };

  const updateQuickReply = (index, field, value) => {
    const updated = [...quickReplies];
    updated[index] = { ...updated[index], [field]: value };
    setQuickReplies(updated);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Button management functions
  const addButton = () => {
    const textValue = form.getFieldValue("text") || "";
    setButtons([
      ...buttons,
      {
        title: textValue.trim(),
        type: "postback",
        payload: textValue.trim(), // Hidden - uses title value
        url: "",
        showUrlInput: false, // Track if URL input is visible
      },
    ]);
  };

  const removeButton = (index) => {
    setButtons(buttons.filter((_, i) => i !== index));
  };

  const updateButton = (index, updates) => {
    const updated = [...buttons];
    updated[index] = { ...updated[index], ...updates };
    setButtons(updated);
  };

  const toggleLinkButton = (index) => {
    const button = buttons[index];
    if (button.showUrlInput) {
      // Hide URL input - convert back to postback
      updateButton(index, {
        showUrlInput: false,
        type: "postback",
        url: "",
        payload: button.title || "",
      });
    } else {
      // Show URL input - convert to web_url
      updateButton(index, {
        showUrlInput: true,
        type: "web_url",
        payload: "",
      });
    }
  };

  return (
    <Modal
      title={
        initialValues ? t("contents.editContent") : t("contents.addContent")
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={700}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          content_type: "text",
        }}
      >
        <Form.Item
          name="content_type"
          label={t("contents.contentType")}
          rules={[
            { required: true, message: t("contents.pleaseSelectContentType") },
          ]}
        >
          <div className="flex gap-3 flex-wrap">
            {[
              {
                value: "text",
                label: t("contents.text"),
                icon: FileTextOutlined,
                color: "#1890ff",
              },
              {
                value: "image",
                label: t("contents.image"),
                icon: PictureOutlined,
                color: "#52c41a",
              },
              {
                value: "video",
                label: t("contents.video"),
                icon: VideoCameraOutlined,
                color: "#722ed1",
              },
              {
                value: "audio",
                label: t("contents.audio"),
                icon: SoundOutlined,
                color: "#fa8c16",
              },
              {
                value: "quick_reply",
                label: t("contents.quickReply"),
                icon: MessageOutlined,
                color: "#13c2c2",
              },
            ].map((type) => {
              const Icon = type.icon;
              const isSelected = contentType === type.value;
              // Disable quick_reply option if one already exists (unless editing the existing one)
              const isQuickReplyDisabled =
                type.value === "quick_reply" &&
                hasQuickReply &&
                initialValues?.id !== quickReplyContent?.id;
              const isDisabled = isQuickReplyDisabled;

              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => {
                    if (isDisabled) {
                      message.warning(t("contents.quickReplyAlreadyExists"));
                      return;
                    }
                    setContentType(type.value);
                    form.setFieldValue("content_type", type.value);
                  }}
                  disabled={isDisabled}
                  className={`
                    flex flex-col items-center justify-center
                    p-4 min-w-[110px] flex-1 max-w-[140px]
                    rounded-lg border-2 transition-all duration-200
                    ${
                      isDisabled
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer"
                    }
                    ${
                      isSelected
                        ? "shadow-md"
                        : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                    }
                  `}
                  style={{
                    borderColor: isSelected
                      ? lightenColor(type.color, 40)
                      : undefined,
                    backgroundColor: isSelected
                      ? hexToRgba(type.color, 0.08)
                      : isDisabled
                      ? "#f5f5f5"
                      : undefined,
                  }}
                  title={
                    isQuickReplyDisabled
                      ? t("contents.quickReplyAlreadyExists")
                      : ""
                  }
                >
                  <Icon
                    className="mb-2"
                    style={{
                      fontSize: "28px",
                      color: isSelected ? lightenColor(type.color, 20) : "#999",
                      transition: "color 0.2s",
                    }}
                  />
                  <span
                    className={`text-sm font-medium text-center ${
                      isSelected ? "text-gray-700" : "text-gray-500"
                    }`}
                    style={{
                      transition: "color 0.2s",
                    }}
                  >
                    {type.label}
                  </span>
                </button>
              );
            })}
          </div>
        </Form.Item>

        {contentType === "text" && (
          <>
            <Form.Item
              name="text"
              label={t("contents.textContent")}
              rules={[
                {
                  required: true,
                  message: t("contents.pleaseEnterTextContent"),
                },
              ]}
            >
              <TextArea rows={4} placeholder={t("contents.textContent")} />
            </Form.Item>

            {/* Buttons Section */}
            <Form.Item
              label={t("contents.buttons")}
              tooltip={t("contents.buttonsTooltip")}
            >
              <div className="space-y-3">
                {buttons.map((button, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      {/* Button Title Input */}
                      <Input
                        placeholder={t("contents.buttonTitlePlaceholder")}
                        value={button.title || ""}
                        onChange={(e) => {
                          const newTitle = e.target.value;
                          // For postback buttons, update payload to match title
                          if (button.type === "postback") {
                            updateButton(index, {
                              title: newTitle,
                              payload: newTitle,
                            });
                          } else {
                            updateButton(index, { title: newTitle });
                          }
                        }}
                        className="flex-1"
                      />
                      {/* Link Icon */}
                      <Button
                        type="text"
                        icon={<LinkOutlined />}
                        onClick={() => toggleLinkButton(index)}
                        size="small"
                        className={button.showUrlInput ? "text-blue-500" : ""}
                      />
                      {/* Delete Icon */}
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => removeButton(index)}
                        size="small"
                      />
                    </div>

                    {/* URL Input (shown when link icon is clicked) */}
                    {button.showUrlInput && (
                      <div className="mt-2 flex items-center gap-2">
                        <Input
                          type="url"
                          placeholder={t("contents.linkPlaceholder")}
                          value={button.url || ""}
                          onChange={(e) =>
                            updateButton(index, { url: e.target.value })
                          }
                          className="flex-1"
                        />
                        <Button
                          type="text"
                          icon={<CloseOutlined />}
                          onClick={() => toggleLinkButton(index)}
                          size="small"
                          title={t("common.cancel")}
                        />
                      </div>
                    )}
                  </div>
                ))}

                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={addButton}
                  block
                >
                  {t("contents.addButton")}
                </Button>
              </div>
            </Form.Item>
          </>
        )}

        {["image", "video", "audio"].includes(contentType) && (
          <Form.Item
            label={t("contents.file")}
            rules={[
              {
                required: !initialValues,
                message: t("contents.pleaseUploadFile"),
              },
            ]}
          >
            {contentType === "audio" ? (
              <div className="space-y-3">
                {/* Recording Controls */}
                <div className="flex items-center gap-2">
                  {!isRecording ? (
                    <Button
                      type="primary"
                      danger
                      icon={<AudioOutlined />}
                      onClick={startRecording}
                      disabled={!!recordedAudio || fileList.length > 0}
                    >
                      {t("contents.recordVoice")}
                    </Button>
                  ) : (
                    <Button
                      type="primary"
                      danger
                      icon={<StopOutlined />}
                      onClick={stopRecording}
                    >
                      {t("contents.stopRecording")} ({formatTime(recordingTime)}
                      )
                    </Button>
                  )}
                  {recordedAudio && (
                    <Button
                      icon={<DeleteOutlined />}
                      onClick={deleteRecording}
                      danger
                    >
                      {t("common.delete")}
                    </Button>
                  )}
                </div>

                {/* Audio Preview */}
                {recordedAudio && (
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <audio
                      src={recordedAudio.url}
                      controls
                      className="w-full"
                    />
                  </div>
                )}

                {/* File Upload */}
                <Upload
                  fileList={fileList}
                  onChange={handleFileChange}
                  beforeUpload={() => false}
                  accept="audio/mp3,.mp3"
                  maxCount={1}
                  disabled={!!recordedAudio || isRecording}
                >
                  <Button
                    icon={<UploadOutlined />}
                    disabled={!!recordedAudio || isRecording}
                  >
                    {t("common.upload")} MP3
                  </Button>
                </Upload>
                <div className="text-xs text-gray-500">
                  {t("contents.recordVoiceOrUpload")}
                </div>
              </div>
            ) : (
              <Upload
                fileList={fileList}
                onChange={handleFileChange}
                beforeUpload={() => false}
                accept={
                  contentType === "image"
                    ? "image/*"
                    : contentType === "video"
                    ? "video/*"
                    : "audio/mp3,.mp3"
                }
                maxCount={1}
              >
                <Button icon={<UploadOutlined />}>{t("common.upload")}</Button>
              </Upload>
            )}
          </Form.Item>
        )}

        {contentType === "quick_reply" && (
          <Form.Item
            label={t("contents.quickReplies")}
            rules={[
              {
                validator: () => {
                  if (quickReplies.length === 0) {
                    return Promise.reject(
                      new Error(t("contents.quickRepliesRequired"))
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <div className="space-y-2">
              {quickReplies.map((reply, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder={t("contents.quickReplies") + " " + (index + 1)}
                    value={reply.title || reply}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (typeof reply === "string") {
                        const updated = [...quickReplies];
                        updated[index] = value;
                        setQuickReplies(updated);
                      } else {
                        updateQuickReply(index, "title", value);
                      }
                    }}
                    className="flex-1"
                  />
                  <Button
                    icon={<DeleteOutlined />}
                    onClick={() => removeQuickReply(index)}
                    danger
                  />
                </div>
              ))}
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={addQuickReply}
                block
              >
                {t("rules.addRule")} {t("contents.quickReply")}
              </Button>
            </div>
          </Form.Item>
        )}

        <Form.Item className="mb-0">
          <div className="flex justify-end gap-2">
            <Button onClick={onCancel}>{t("common.cancel")}</Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              {t("common.save")}
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
}
