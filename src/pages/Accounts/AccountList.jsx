import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  Button,
  Card,
  message,
  Popconfirm,
  Badge,
  Spin,
  Breadcrumb,
  Modal,
} from "antd";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import PageLayout from "../../components/Layout/PageLayout";
import client from "../../api/client";

export default function AccountList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, domain } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [isConnecting, setIsConnecting] = useState(false);
  const [limitModalVisible, setLimitModalVisible] = useState(false);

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

  // Handle Instagram OAuth callback when returning from Instagram
  useEffect(() => {
    const handleCallback = async () => {
      const success = searchParams.get("success");
      const token = searchParams.get("token");
      const accountId = searchParams.get("account_id");
      const code = searchParams.get("code");
      const error = searchParams.get("error");

      // If there's an error from Instagram
      if (error) {
        message.error(
          t("accounts.instagramAuthorizationFailed", {
            error: searchParams.get("error_reason") || error,
          })
        );
        // Clean up URL params
        setSearchParams({});
        return;
      }

      // If this is a success redirect from English site (after OAuth completion)
      if (success === "1" && token && accountId) {
        try {
          setIsConnecting(true);
          // Store the token
          localStorage.setItem("access_token", token);

          // Refresh accounts list (auth context will update on next check)
          await queryClient.invalidateQueries(["accounts"]);

          message.success(t("accounts.accountConnectedSuccessfully"));

          // Clean up URL params
          setSearchParams({});
        } catch (err) {
          message.error(
            err.response?.data?.error || t("accounts.failedToProcessConnection")
          );
        } finally {
          setIsConnecting(false);
        }
        return;
      }

      // If this is a direct callback from Instagram (with code)
      // This should only happen on English site
      if (code && domain === "socialconverse.com") {
        try {
          setIsConnecting(true);
          // The backend will handle this and redirect if needed
          const response = await client.get(
            `/instagram/callback/?code=${code}&state=${
              searchParams.get("state") || ""
            }`
          );

          // If there's a redirect_url, it means we need to go back to Persian site
          if (response.data.redirect_url) {
            window.location.href = response.data.redirect_url;
            return;
          }

          // Otherwise, store tokens and refresh
          if (response.data.tokens?.access) {
            localStorage.setItem("access_token", response.data.tokens.access);
          }
          if (response.data.tokens?.refresh) {
            localStorage.setItem("refresh_token", response.data.tokens.refresh);
          }

          await queryClient.invalidateQueries(["accounts"]);
          message.success(t("accounts.accountConnectedSuccessfully"));

          // Clean up URL params
          setSearchParams({});
        } catch (err) {
          message.error(
            err.response?.data?.error || t("accounts.failedToConnectAccount")
          );
        } finally {
          setIsConnecting(false);
        }
      }
    };

    handleCallback();
  }, [searchParams, domain, queryClient, t, setSearchParams]);

  const handleConnect = async () => {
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
              title: t("breadcrumb.accounts"),
            },
          ]}
        />
        <Card
          title={t("accounts.title")}
          extra={
            <Button
              type="primary"
              onClick={handleConnect}
              loading={isConnecting}
              disabled={isConnecting}
            >
              {t("accounts.connectInstagramAccount")}
            </Button>
          }
        >
          {isConnecting && (
            <div style={{ textAlign: "center", padding: "20px" }}>
              <Spin size="large" />
              <p style={{ marginTop: "16px" }}>
                {t("accounts.connectingToInstagram")}
              </p>
            </div>
          )}
          <Table
            dataSource={accounts}
            loading={isLoading || isConnecting}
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
