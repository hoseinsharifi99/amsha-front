import { useState, useEffect } from "react";
import { Form, Input, Button, Card, message, Breadcrumb } from "antd";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../contexts/AuthContext";
import PageLayout from "../../components/Layout/PageLayout";

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone,
      });
    }
  }, [user, form]);

  const onFinish = async (values) => {
    setLoading(true);
    const result = await updateProfile(values);
    setLoading(false);

    if (result.success) {
      message.success(t("messages.success.updated"));
    } else {
      message.error(result.error || t("messages.error.somethingWentWrong"));
    }
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6">
        <Breadcrumb
          style={{ marginBottom: 16 }}
          items={[
            {
              title: (
                <span
                  onClick={() => navigate("/dashboard")}
                  style={{ cursor: "pointer", color: "#1890ff" }}
                >
                  {t("breadcrumb.dashboard")}
                </span>
              ),
            },
            {
              title: t("breadcrumb.settings"),
            },
          ]}
        />
        <Card title={t("dashboard.settings")}>
          <Form
            form={form}
            name="settings"
            onFinish={onFinish}
            layout="vertical"
          >
            <Form.Item
              label={t("auth.firstName")}
              name="first_name"
              rules={[
                { required: true, message: t("auth.pleaseInputFirstName") },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label={t("auth.lastName")}
              name="last_name"
              rules={[
                { required: true, message: t("auth.pleaseInputLastName") },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item label={t("auth.phone")} name="phone">
              <Input />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading}>
                {t("common.update")} {t("dashboard.settings")}
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </PageLayout>
  );
}
