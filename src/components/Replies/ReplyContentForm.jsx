import { useState, useEffect } from "react";
import { Form, Input, Select, Button, Modal, Upload, InputNumber } from "antd";
import {
  UploadOutlined,
  PlusOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";

const { Option } = Select;
const { TextArea } = Input;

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
}) {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [contentType, setContentType] = useState("text");
  const [fileList, setFileList] = useState([]);
  const [quickReplies, setQuickReplies] = useState([]);
  const [buttons, setButtons] = useState([]);

  useEffect(() => {
    if (visible) {
      if (initialValues) {
        form.setFieldsValue({
          content_type: initialValues.content_type || "text",
          text: initialValues.text,
          delay_seconds: initialValues.delay_seconds || 0,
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
          setButtons(btn);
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
      }
    }
  }, [visible, initialValues, form]);

  const handleFileChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("content_type", values.content_type);
      formData.append("reply", String(replyId));

      // Handle content based on type
      if (values.content_type === "text") {
        formData.append("text", values.text || "");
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

      // Always append delay_seconds (default to 0)
      formData.append("delay_seconds", values.delay_seconds || 0);

      if (buttons.length > 0) {
        formData.append("buttons", JSON.stringify(buttons));
      }

      // Set order - use existing order for updates, or next available order for new content
      if (initialValues?.id) {
        // For updates, keep existing order
        if (initialValues.order !== undefined) {
          formData.append("order", initialValues.order);
        }
      } else {
        // For new content, set order to next available
        const maxOrder =
          currentContents.length > 0
            ? Math.max(...currentContents.map((c) => c.order || 0))
            : -1;
        formData.append("order", maxOrder + 1);
      }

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

  // Button management functions (for future use)
  // const addButton = () => {
  //   setButtons([...buttons, { title: "", type: "postback", payload: "" }]);
  // };

  // const removeButton = (index) => {
  //   setButtons(buttons.filter((_, i) => i !== index));
  // };

  // const updateButton = (index, field, value) => {
  //   const updated = [...buttons];
  //   updated[index] = { ...updated[index], [field]: value };
  //   setButtons(updated);
  // };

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
          delay_seconds: 0,
        }}
      >
        <Form.Item
          name="content_type"
          label={t("contents.contentType")}
          rules={[
            { required: true, message: t("contents.pleaseSelectContentType") },
          ]}
        >
          <Select onChange={(value) => setContentType(value)}>
            <Option value="text">{t("contents.text")}</Option>
            <Option value="image">{t("contents.image")}</Option>
            <Option value="video">{t("contents.video")}</Option>
            <Option value="audio">{t("contents.audio")}</Option>
            <Option value="quick_reply">{t("contents.quickReply")}</Option>
          </Select>
        </Form.Item>

        {contentType === "text" && (
          <Form.Item
            name="text"
            label={t("contents.textContent")}
            rules={[
              { required: true, message: t("contents.pleaseEnterTextContent") },
            ]}
          >
            <TextArea rows={4} placeholder={t("contents.textContent")} />
          </Form.Item>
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
            <Upload
              fileList={fileList}
              onChange={handleFileChange}
              beforeUpload={() => false}
              accept={
                contentType === "image"
                  ? "image/*"
                  : contentType === "video"
                  ? "video/*"
                  : "audio/*"
              }
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>{t("common.upload")}</Button>
            </Upload>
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

        <Form.Item name="delay_seconds" label={t("contents.delaySeconds")}>
          <InputNumber min={0} max={3600} className="w-full" />
        </Form.Item>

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
