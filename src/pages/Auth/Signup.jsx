import { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import PageLayout from '../../components/Layout/PageLayout';

export default function Signup() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();
  const { t } = useTranslation();

  const onFinish = async (values) => {
    if (values.password !== values.password_confirm) {
      message.error(t("auth.passwordsDoNotMatch"));
      return;
    }

    setLoading(true);
    const result = await register({
      email: values.email,
      first_name: values.first_name,
      last_name: values.last_name,
      phone: values.phone,
      password: values.password,
      password_confirm: values.password_confirm,
    });
    setLoading(false);

    if (result.success) {
      message.success(t("auth.registrationSuccessful"));
      navigate('/dashboard');
    } else {
      message.error(result.error || t("auth.registrationFailed"));
    }
  };

  return (
    <PageLayout showFooter={false}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 80px)', background: '#f0f2f5', padding: '20px' }}>
        <Card style={{ width: 400, maxWidth: '100%' }}>
          <h2 style={{ textAlign: 'center', marginBottom: 24 }}>{t("auth.signup")}</h2>
          <Form
            name="signup"
            onFinish={onFinish}
            layout="vertical"
            autoComplete="off"
          >
            <Form.Item
              label={t("auth.email")}
              name="email"
              rules={[
                { required: true, message: t("auth.pleaseInputEmail") },
                { type: 'email', message: t("auth.pleaseEnterValidEmail") },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label={t("auth.firstName")}
              name="first_name"
              rules={[{ required: true, message: t("auth.pleaseInputFirstName") }]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label={t("auth.lastName")}
              name="last_name"
              rules={[{ required: true, message: t("auth.pleaseInputLastName") }]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label={t("auth.phone") + " (" + t("common.optional") + ")"}
              name="phone"
            >
              <Input />
            </Form.Item>

            <Form.Item
              label={t("auth.password")}
              name="password"
              rules={[{ required: true, message: t("auth.pleaseInputPassword") }]}
            >
              <Input.Password />
            </Form.Item>

            <Form.Item
              label={t("auth.confirmPassword")}
              name="password_confirm"
              rules={[{ required: true, message: t("auth.pleaseConfirmPassword") }]}
            >
              <Input.Password />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block loading={loading}>
                {t("auth.signup")}
              </Button>
            </Form.Item>

            <div style={{ textAlign: 'center' }}>
              {t("auth.alreadyHaveAccount")} <Link to="/login">{t("auth.loginLink")}</Link>
            </div>
          </Form>
        </Card>
      </div>
    </PageLayout>
  );
}

