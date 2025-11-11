import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, Button, Card, message, Popconfirm, Badge } from "antd";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../contexts/AuthContext";
import PageLayout from "../../components/Layout/PageLayout";
import client from "../../api/client";

export default function AccountList() {
  const navigate = useNavigate();
  const { user, domain } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const { data: accountsData, isLoading } = useQuery({
    queryKey: ["accounts"],
    queryFn: async () => {
      const response = await client.get("/accounts/");
      return response.data;
    },
  });

  // Handle paginated response - accountsData.results is the array
  const accounts = Array.isArray(accountsData)
    ? accountsData
    : accountsData?.results || [];

  const deleteMutation = useMutation({
    mutationFn: async (accountId) => {
      await client.delete(`/accounts/${accountId}/`);
    },
    onSuccess: () => {
      message.success(t("accounts.accountDeletedSuccessfully"));
      queryClient.invalidateQueries(["accounts"]);
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error || t("accounts.failedToDeleteAccount")
      );
    },
  });

  const handleConnect = async () => {
    try {
      // Check if user can add account
      const canAdd = user?.can_add_account;
      if (!canAdd) {
        message.error(t("accounts.reachedAccountLimit"));
        navigate("/pricing");
        return;
      }

      // For replio.ir, redirect to socialconverse.com for OAuth
      if (domain === "replio.ir") {
        const response = await client.post("/auth/cross-domain/", {
          target_domain: "socialconverse.com",
        });
        window.location.href = response.data.redirect_url;
      } else {
        // Direct OAuth flow
        const response = await client.get("/instagram/connect/");
        if (response.data.authorization_url) {
          window.location.href = response.data.authorization_url;
        }
      }
    } catch (error) {
      message.error(
        error.response?.data?.error || t("accounts.failedToConnectAccount")
      );
    }
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6">
        <Card
          title={t("accounts.title")}
          extra={
            <Button type="primary" onClick={handleConnect}>
              {t("accounts.connectInstagramAccount")}
            </Button>
          }
        >
          <Table
            dataSource={accounts}
            loading={isLoading}
            rowKey="id"
            columns={[
              {
                title: t("accounts.username"),
                dataIndex: "username",
                key: "username",
              },
              {
                title: t("accounts.displayName"),
                dataIndex: "platform_display_name",
                key: "platform_display_name",
              },
              {
                title: t("accounts.followers"),
                dataIndex: "follower_count",
                key: "follower_count",
                render: (count) => (count ? count.toLocaleString() : "-"),
              },
              {
                title: t("common.status"),
                dataIndex: "is_active",
                key: "is_active",
                render: (val) => (
                  <Badge
                    status={val ? "success" : "default"}
                    text={val ? t("common.active") : t("common.inactive")}
                  />
                ),
              },
              {
                title: t("common.actions"),
                key: "actions",
                render: (_, record) => (
                  <div>
                    <Button
                      type="link"
                      onClick={() => navigate(`/accounts/${record.id}/replies`)}
                    >
                      {t("accounts.viewReplies")}
                    </Button>
                    <Popconfirm
                      title={t("accounts.confirmDeleteAccount")}
                      onConfirm={() => deleteMutation.mutate(record.id)}
                      okText={t("common.yes")}
                      cancelText={t("common.no")}
                    >
                      <Button type="link" danger>
                        {t("accounts.deleteAccount")}
                      </Button>
                    </Popconfirm>
                  </div>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </PageLayout>
  );
}
