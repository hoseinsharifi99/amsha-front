import { useQuery } from '@tanstack/react-query';
import { Card, Row, Col, Button, Badge, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import PageLayout from '../../components/Layout/PageLayout';
import client from '../../api/client';

const { Title, Paragraph } = Typography;

export default function Pricing() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();

  const { data: packages, isLoading } = useQuery({
    queryKey: ['packages'],
    queryFn: async () => {
      const response = await client.get('/packages/');
      return response.data.results || response.data;
    },
  });

  const handlePurchase = async (packageId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const response = await client.post('/subscriptions/purchase/', {
        package_id: packageId,
      });

      if (response.data.payment_url) {
        // Redirect to payment gateway
        window.location.href = response.data.payment_url;
      } else {
        // Free package - redirect to subscription page
        navigate('/subscription');
      }
    } catch (error) {
      console.error('Purchase error:', error);
    }
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <Title level={1}>{t("pricing.chooseYourPlan")}</Title>
          <Paragraph style={{ fontSize: 18 }}>
            {t("pricing.selectPerfectPlan")}
          </Paragraph>
        </div>

        <Row gutter={[24, 24]} justify="center">
          {packages?.map((pkg) => (
            <Col key={pkg.id} xs={24} sm={12} md={8}>
              <Card
                style={{
                  height: '100%',
                  textAlign: 'center',
                  position: 'relative',
                }}
                extra={pkg.is_featured && <Badge.Ribbon text={t("pricing.popular")} color="red" />}
              >
                <Title level={3}>{pkg.name}</Title>
                <div style={{ fontSize: 32, fontWeight: 'bold', margin: '16px 0' }}>
                  {pkg.display_price}
                </div>
                <Paragraph>{pkg.description}</Paragraph>
                <div style={{ margin: '24px 0', textAlign: 'left' }}>
                  <div>{t("pricing.maxAccounts")}: {pkg.max_accounts === 0 ? t("common.unlimited") : pkg.max_accounts}</div>
                  <div>{t("pricing.maxFollowers")}: {pkg.max_followers_per_account === 0 ? t("common.unlimited") : pkg.max_followers_per_account.toLocaleString()}</div>
                  <div>{t("pricing.smartReplies")}: {pkg.max_smart_replies_per_month === 0 ? t("common.unlimited") : pkg.max_smart_replies_per_month.toLocaleString()}</div>
                </div>
                <Button
                  type={pkg.is_featured ? 'primary' : 'default'}
                  size="large"
                  block
                  onClick={() => handlePurchase(pkg.id)}
                  loading={isLoading}
                >
                  {t("pricing.purchase")}
                </Button>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </PageLayout>
  );
}

