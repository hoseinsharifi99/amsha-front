import { useState } from 'react';
import { Form, Input, Button, Card, Alert, message } from 'antd';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import PageLayout from '../../components/Layout/PageLayout';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t } = useTranslation();

  const onFinish = async () => {
    setLoading(true);
    setErrorMessage('');
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      message.success(t("auth.loginSuccessful"));
      navigate('/dashboard');
    } else {
      setErrorMessage(result.error || t("auth.loginFailed"));
    }
  };

  return (
    <PageLayout showFooter={false}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 80px)' }}>
        <Card style={{ width: 400 }}>
          <h2 style={{ textAlign: 'center', marginBottom: 24 }}>{t("auth.login")}</h2>
          <Form
            name="login"
            layout="vertical"
            autoComplete="off"
            onFinish={onFinish}
          >
            <Form.Item
              label={t("auth.email")}
              name="email"
              rules={[
                { required: true, message: t("auth.pleaseInputEmail") },
                { type: 'email', message: t("auth.pleaseEnterValidEmail") },
              ]}
            >
              <Input onChange={(event) => setEmail(event.target.value)} />
            </Form.Item>

            <Form.Item
              label={t("auth.password")}
              name="password"
              rules={[{ required: true, message: t("auth.pleaseInputPassword") }]}
            >
              <Input.Password onChange={(event) => setPassword(event.target.value)} />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block loading={loading}>
                {t("auth.login")}
              </Button>
            </Form.Item>

            {errorMessage && (
              <Alert
                type="error"
                message={errorMessage}
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}

            <div style={{ textAlign: 'center' }}>
              {t("auth.dontHaveAccount")} <Link to="/signup">{t("auth.signUpLink")}</Link>
            </div>
          </Form>
        </Card>
      </div>
    </PageLayout>
  );
}

