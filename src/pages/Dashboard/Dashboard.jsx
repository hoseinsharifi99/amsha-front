import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  Statistic,
  Row,
  Col,
  Table,
  Button,
  Switch,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../contexts/AuthContext";
import PageLayout from "../../components/Layout/PageLayout";
import client from "../../api/client";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data: accountsData, isLoading: accountsLoading } = useQuery({
    queryKey: ["accounts"],
    queryFn: async () => {
      const response = await client.get("/accounts/");
      return response.data;
    },
  });

  const { data: repliesData, isLoading: repliesLoading } = useQuery({
    queryKey: ["replies"],
    queryFn: async () => {
      const response = await client.get("/replies/");
      return response.data;
    },
  });

  // Mutation to update account status
  const updateAccountStatus = useMutation({
    mutationFn: async ({ accountId, isActive }) => {
      const response = await client.patch(`/accounts/${accountId}/`, {
        is_active: isActive,
      });
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch accounts data
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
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

  // Handle paginated response - accountsData.results is the array
  const accounts = Array.isArray(accountsData)
    ? accountsData
    : accountsData?.results || [];
  const replies = Array.isArray(repliesData)
    ? repliesData
    : repliesData?.results || [];

  const activeAccounts = accounts.filter((acc) => acc.is_active);
  const totalReplies = replies.length;

  const handleStatusChange = (checked, record) => {
    updateAccountStatus.mutate({
      accountId: record.id,
      isActive: checked,
    });
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6">
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t("dashboard.totalAccounts")}
                value={accounts.length}
                loading={accountsLoading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t("dashboard.activeAccounts")}
                value={activeAccounts.length}
                loading={accountsLoading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t("dashboard.totalReplies")}
                value={totalReplies}
                loading={repliesLoading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title={t("dashboard.subscription")}
                value={
                  user?.active_subscription?.package_name || t("common.none")
                }
              />
            </Card>
          </Col>
        </Row>

        <Card
          title={t("dashboard.recentAccounts")}
          style={{ marginBottom: 24 }}
        >
          <Table
            dataSource={accounts.slice(0, 5)}
            loading={accountsLoading}
            columns={[
              {
                title: t("dashboard.username"),
                dataIndex: "username",
                key: "username",
              },
              {
                title: t("common.status"),
                dataIndex: "is_active",
                key: "is_active",
                render: (val, record) => (
                  <Switch
                    checked={val}
                    onChange={(checked) => handleStatusChange(checked, record)}
                    loading={updateAccountStatus.isPending}
                    checkedChildren={t("common.active")}
                    unCheckedChildren={t("common.inactive")}
                  />
                ),
              },
              {
                title: t("common.actions"),
                key: "action",
                render: (_, record) => (
                  <Button
                    onClick={() => navigate(`/accounts/${record.id}/replies`)}
                  >
                    {t("dashboard.viewReplies")}
                  </Button>
                ),
              },
            ]}
            pagination={false}
          />
        </Card>
      </div>
    </PageLayout>
  );
}
