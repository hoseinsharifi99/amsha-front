import { useState, useEffect } from "react";
import { Form, Input, Select, Button, Modal } from "antd";
import { useTranslation } from "react-i18next";

const { Option } = Select;

/**
 * ReplyRuleForm - Form for adding/editing reply rules
 */
export default function ReplyRuleForm({
  visible,
  onCancel,
  onSubmit,
  initialValues,
  replyId,
}) {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if (initialValues) {
        form.setFieldsValue(initialValues);
      } else {
        form.resetFields();
      }
    }
  }, [visible, initialValues, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const data = {
        type: values.type,
        value: values.value,
        reply: parseInt(replyId, 10),
      };
      await onSubmit(data);
      form.resetFields();
      onCancel();
    } catch (error) {
      // Error handling is done in parent component
      console.error("Error submitting rule:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={initialValues ? t("rules.editRule") : t("rules.addRule")}
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          type: "contains",
        }}
      >
        <Form.Item
          name="type"
          label={t("rules.ruleType")}
          rules={[{ required: true, message: t("rules.pleaseSelectRuleType") }]}
        >
          <Select>
            <Option value="exact">{t("rules.exactMatch")}</Option>
            <Option value="contains">{t("rules.contains")}</Option>
            <Option value="starts_with">{t("rules.startsWith")}</Option>
            <Option value="ends_with">{t("rules.endsWith")}</Option>
            <Option value="regex">{t("rules.regularExpression")}</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="value"
          label={t("rules.ruleValue")}
          rules={[{ required: true, message: t("rules.pleaseEnterRuleValue") }]}
        >
          <Input placeholder={t("rules.ruleValue")} />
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
