import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, Button, Card, Switch, message, Breadcrumb } from "antd";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PageLayout from "../../components/Layout/PageLayout";
import client from "../../api/client";

export default function ReplyList() {
  const { accountId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: replies, isLoading } = useQuery({
    queryKey: ["replies", accountId],
    queryFn: async () => {
      const response = await client.get(`/replies/?account_id=${accountId}`);
      return response.data.results || response.data;
    },
  });

  // Mutation to update reply status
  const updateReplyStatus = useMutation({
    mutationFn: async ({ replyId, isActive }) => {
      const response = await client.patch(`/replies/${replyId}/`, {
        is_active: isActive,
      });
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch replies data
      queryClient.invalidateQueries({ queryKey: ["replies", accountId] });
      message.success(t("messages.success.accountStatusUpdated"));
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error ||
          error.response?.data?.message ||
          t("messages.error.failedToUpdateAccountStatus")
      );
    },
  });

  const handleStatusChange = (checked, record) => {
    updateReplyStatus.mutate({
      replyId: record.id,
      isActive: checked,
    });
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
              title: (
                <span
                  onClick={() => navigate("/accounts")}
                  style={{ cursor: "pointer", color: "#1890ff" }}
                >
                  {t("breadcrumb.accounts")}
                </span>
              ),
            },
            {
              title: t("breadcrumb.replies"),
            },
          ]}
        />
        <Card
          title={t("replies.title")}
          extra={
            <Button
              type="primary"
              onClick={() => navigate(`/accounts/${accountId}/replies/new`)}
            >
              {t("replies.createReply")}
            </Button>
          }
        >
          <Table
            dataSource={replies}
            loading={isLoading}
            rowKey="id"
            columns={[
              { title: t("common.name"), dataIndex: "name", key: "name" },
              {
                title: t("common.status"),
                dataIndex: "is_active",
                key: "is_active",
                render: (val, record) => (
                  <Switch
                    checked={val !== false}
                    onChange={(checked) => handleStatusChange(checked, record)}
                    loading={updateReplyStatus.isPending}
                    checkedChildren={t("common.active")}
                    unCheckedChildren={t("common.inactive")}
                  />
                ),
              },
              {
                title: t("common.actions"),
                key: "actions",
                render: (_, record) => (
                  <Button
                    onClick={() =>
                      navigate(`/accounts/${accountId}/replies/${record.id}`)
                    }
                  >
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
