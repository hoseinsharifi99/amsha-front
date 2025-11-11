import { useQuery } from '@tanstack/react-query';
import { Table, Button, Card } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PageLayout from '../../components/Layout/PageLayout';
import client from '../../api/client';

export default function ReplyList() {
  const { accountId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { data: replies, isLoading } = useQuery({
    queryKey: ['replies', accountId],
    queryFn: async () => {
      const response = await client.get(`/replies/?account_id=${accountId}`);
      return response.data.results || response.data;
    },
  });

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6">
        <Card
          title={t("replies.title")}
          extra={
            <Button type="primary" onClick={() => navigate(`/accounts/${accountId}/replies/new`)}>
              {t("replies.createReply")}
            </Button>
          }
        >
          <Table
            dataSource={replies}
            loading={isLoading}
            rowKey="id"
            columns={[
              { title: t("common.name"), dataIndex: 'name', key: 'name' },
              { title: t("replies.source"), dataIndex: 'source', key: 'source' },
              { title: t("replies.rules"), dataIndex: 'rules_count', key: 'rules_count' },
              { title: t("replies.contents"), dataIndex: 'contents_count', key: 'contents_count' },
              {
                title: t("common.actions"),
                key: 'actions',
                render: (_, record) => (
                  <Button onClick={() => navigate(`/accounts/${accountId}/replies/${record.id}`)}>
                    {t("common.edit")}
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </PageLayout>
  );
}

