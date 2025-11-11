import { useQuery } from '@tanstack/react-query';
import { Card, Descriptions, Timeline, Badge, Button, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import PageLayout from '../../components/Layout/PageLayout';
import client from '../../api/client';

const { Title } = Typography;

export default function Subscription() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();

  const { data: subscriptions, isLoading } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: async () => {
      const response = await client.get('/subscriptions/');
      return response.data.results || response.data;
    },
  });

  const activeSubscription = subscriptions?.find(sub => sub.status === 'active');

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6">
        {activeSubscription ? (
          <Card title={t("dashboard.subscription")} style={{ marginBottom: 24 }}>
            <Descriptions bordered>
              <Descriptions.Item label={t("pricing.title")}>{activeSubscription.package?.name || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label={t("common.status")}>
                <Badge status="success" text={activeSubscription.status} />
              </Descriptions.Item>
              <Descriptions.Item label="Start Date">
                {new Date(activeSubscription.start_date).toLocaleDateString()}
              </Descriptions.Item>
              <Descriptions.Item label="End Date">
                {new Date(activeSubscription.end_date).toLocaleDateString()}
              </Descriptions.Item>
              <Descriptions.Item label={t("dashboard.totalAccounts")}>
                {activeSubscription.accounts_used || 0} / {activeSubscription.package?.max_accounts === 0 ? '∞' : activeSubscription.package?.max_accounts || 0}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        ) : (
          <Card>
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Title level={4}>{t("dashboard.subscription")}</Title>
              <p>{t("pricing.selectPerfectPlan")}</p>
              <Button type="primary" onClick={() => navigate('/pricing')}>
                {t("pricing.title")}
              </Button>
            </div>
          </Card>
        )}

        <Card title="Subscription History">
          <Timeline>
            {subscriptions?.map((sub) => (
              <Timeline.Item key={sub.id} color={sub.status === 'active' ? 'green' : 'gray'}>
                <div>
                  <strong>{sub.package?.name || 'N/A'}</strong> - {sub.status}
                  <div style={{ fontSize: 12, color: '#999' }}>
                    {new Date(sub.created_at).toLocaleDateString()}
                  </div>
                </div>
              </Timeline.Item>
            ))}
          </Timeline>
        </Card>
      </div>
    </PageLayout>
  );
}

