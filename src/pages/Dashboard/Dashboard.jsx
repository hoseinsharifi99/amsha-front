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
  Space,
  Modal,
} from "antd";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../contexts/AuthContext";
import PageLayout from "../../components/Layout/PageLayout";
import client from "../../api/client";
import { useState } from "react";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, domain } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isConnecting, setIsConnecting] = useState(false);
  const [limitModalVisible, setLimitModalVisible] = useState(false);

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

  const handleConnectInstagram = async () => {
    try {
      setIsConnecting(true);

      // Check if user can add account
      const canAdd = user?.can_add_account;
      if (!canAdd) {
        setIsConnecting(false);
        setLimitModalVisible(true);
        return;
      }

      // For replio.ir, redirect to socialconverse.com for OAuth
      if (domain === "replio.ir") {
        const response = await client.post("/auth/token/", {
          target_domain: "socialconverse.com",
        });
        // Redirect to English site with auth token
        window.location.href = response.data.redirect_url;
      } else {
        // Direct OAuth flow on English site
        const response = await client.get("/instagram/connect/");
        if (response.data.authorization_url) {
          // Redirect to Instagram OAuth
          window.location.href = response.data.authorization_url;
        } else if (response.data.redirect_url) {
          // If backend returns redirect_url (for cross-domain), use it
          window.location.href = response.data.redirect_url;
        } else {
          throw new Error(t("accounts.noAuthorizationUrl"));
        }
      }
    } catch (error) {
      setIsConnecting(false);
      message.error(
        error.response?.data?.error ||
          error.message ||
          t("accounts.failedToConnectAccount")
      );
    }
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6">
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card
              hoverable
              onClick={() => navigate("/accounts")}
              style={{ cursor: "pointer" }}
            >
              <Statistic
                title={t("dashboard.totalAccounts")}
                value={accounts.length}
                loading={accountsLoading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card
              hoverable
              onClick={() => navigate("/accounts")}
              style={{ cursor: "pointer" }}
            >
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
            <Card
              hoverable
              onClick={() => navigate("/subscription")}
              style={{ cursor: "pointer" }}
            >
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
          extra={
            <Space>
              <Button
                type="primary"
                onClick={handleConnectInstagram}
                loading={isConnecting}
                disabled={isConnecting}
              >
                {t("accounts.connectInstagramAccount")}
              </Button>
              <Button onClick={() => navigate("/accounts")}>
                {t("dashboard.viewAllAccounts")}
              </Button>
            </Space>
          }
        >
          {accounts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px" }}>
              <p style={{ marginBottom: "16px", color: "#666" }}>
                {t("dashboard.noAccounts")}
              </p>
              <Button
                type="primary"
                onClick={handleConnectInstagram}
                loading={isConnecting}
                disabled={isConnecting}
              >
                {t("accounts.connectInstagramAccount")}
              </Button>
            </div>
          ) : (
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
                      onChange={(checked) =>
                        handleStatusChange(checked, record)
                      }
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
          )}
        </Card>
      </div>

      <Modal
        title={t("accounts.cannotAddAccount")}
        open={limitModalVisible}
        onCancel={() => setLimitModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setLimitModalVisible(false)}>
            {t("common.close")}
          </Button>,
          <Button
            key="pricing"
            type="primary"
            onClick={() => {
              setLimitModalVisible(false);
              navigate("/pricing");
            }}
          >
            {t("accounts.viewPricing")}
          </Button>,
        ]}
      >
        <p>
          {user?.can_add_account_reason || t("accounts.reachedAccountLimit")}
        </p>
      </Modal>
    </PageLayout>
  );
}
