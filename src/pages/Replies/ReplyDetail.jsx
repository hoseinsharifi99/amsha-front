import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Form,
  Input,
  Button,
  Card,
  message,
  Row,
  Col,
  Typography,
  Switch,
  Breadcrumb,
} from "antd";
import { EditOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useRTL } from "../../hooks/useRTL";
import PageLayout from "../../components/Layout/PageLayout";
import ReplyRulesList from "../../components/Replies/ReplyRulesList";
import ReplyContentsList from "../../components/Replies/ReplyContentsList";
import InstagramDMMockup from "../../components/InstagramDMMockup";
import client from "../../api/client";

const { Title } = Typography;

export default function ReplyDetail() {
  const { accountId, replyId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const isRTL = useRTL();
  const [form] = Form.useForm();
  const [isEditingName, setIsEditingName] = useState(false);
  const isNew = replyId === "new";

  // Validate accountId
  const accountIdNum = accountId
    ? typeof accountId === "number"
      ? accountId
      : parseInt(accountId, 10)
    : null;
  const isValidAccount =
    accountIdNum && !isNaN(accountIdNum) && accountIdNum > 0;

  const { data: reply } = useQuery({
    queryKey: ["reply", replyId],
    queryFn: async () => {
      if (!replyId || replyId === "new" || isNaN(parseInt(replyId, 10))) {
        return null;
      }
      const response = await client.get(`/replies/${replyId}/`);
      return response.data;
    },
    enabled:
      !isNew && replyId && replyId !== "new" && !isNaN(parseInt(replyId, 10)),
  });

  const { data: rules = [], refetch: refetchRules } = useQuery({
    queryKey: ["rules", replyId],
    queryFn: async () => {
      if (!replyId || replyId === "new" || isNaN(parseInt(replyId, 10))) {
        return [];
      }
      const response = await client.get(`/replies/${replyId}/rules/`);
      return response.data;
    },
    enabled:
      !isNew && replyId && replyId !== "new" && !isNaN(parseInt(replyId, 10)),
  });

  const { data: contents = [], refetch: refetchContents } = useQuery({
    queryKey: ["contents", replyId],
    queryFn: async () => {
      if (!replyId || replyId === "new" || isNaN(parseInt(replyId, 10))) {
        return [];
      }
      const response = await client.get(`/replies/${replyId}/contents/`);
      return response.data;
    },
    enabled:
      !isNew && replyId && replyId !== "new" && !isNaN(parseInt(replyId, 10)),
  });

  // Helper functions for quick reply constraints
  const sortedContents = [...contents].sort(
    (a, b) => (a.order || 0) - (b.order || 0)
  );
  const quickReplyContent = sortedContents.find(
    (c) => c.content_type === "quick_reply"
  );
  const hasQuickReply = !!quickReplyContent;

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (isNew) {
        // Validate accountId
        if (!isValidAccount || !accountIdNum) {
          throw new Error("Invalid account ID");
        }
        // Use first rule value as name if name is not provided
        const name =
          data.name ||
          (rules.length > 0 ? rules[0]?.value : t("replies.addNewAutoReply"));
        const response = await client.post("/replies/", {
          name,
          source: "all", // Always set source to "all"
          account: accountIdNum,
        });
        return response.data;
      } else {
        // Validate replyId for updates
        const replyIdNum =
          typeof replyId === "number" ? replyId : parseInt(replyId, 10);
        if (isNaN(replyIdNum) || replyIdNum <= 0) {
          throw new Error("Invalid reply ID");
        }
        const response = await client.patch(`/replies/${replyIdNum}/`, {
          ...data,
          source: "all", // Always set source to "all"
        });
        return response.data;
      }
    },
    onSuccess: (data) => {
      message.success(t("replies.replySavedSuccessfully"));
      queryClient.invalidateQueries(["replies"]);
      setIsEditingName(false);
      if (isNew) {
        navigate(`/accounts/${accountId}/replies/${data.id}`);
      }
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error || t("replies.failedToSaveReply")
      );
    },
  });

  // Rule mutations
  const createRuleMutation = useMutation({
    mutationFn: async (data) => {
      // Validate accountId - use the validated one from component scope
      if (!isValidAccount || !accountIdNum) {
        throw new Error("Invalid account ID");
      }

      // If this is a new reply (no replyId or replyId is "new"), create the reply first
      if (isNew || !data.reply || data.reply === null) {
        // Create the reply first
        const replyResponse = await client.post("/replies/", {
          name: data.value,
          source: "all",
          account: accountIdNum,
        });
        const newReplyId = replyResponse.data.id;

        // Create the rule with the new reply ID
        const ruleResponse = await client.post("/rules/", {
          type: "exact",
          value: data.value,
          reply: newReplyId,
        });
        return { ...ruleResponse.data, ruleValue: data.value, newReplyId };
      } else {
        // For existing replies, ensure reply ID is valid
        const replyIdNum =
          typeof data.reply === "number"
            ? data.reply
            : parseInt(data.reply, 10);
        if (isNaN(replyIdNum) || replyIdNum <= 0) {
          throw new Error("Invalid reply ID");
        }
        const response = await client.post("/rules/", {
          type: "exact",
          value: data.value,
          reply: replyIdNum,
        });
        return { ...response.data, ruleValue: data.value };
      }
    },
    onSuccess: (result) => {
      // If we created a new reply, navigate to it and invalidate queries
      if (result.newReplyId) {
        queryClient.invalidateQueries(["replies"]);
        navigate(`/accounts/${accountId}/replies/${result.newReplyId}`, {
          replace: true,
        });
      } else {
        refetchRules();
      }
      message.success(t("rules.ruleCreated"));
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error || t("rules.failedToCreateRule")
      );
      throw error;
    },
  });

  const updateRuleMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await client.patch(`/rules/${id}/`, data);
      return response.data;
    },
    onSuccess: () => {
      refetchRules();
      message.success(t("rules.ruleUpdated"));
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error || t("rules.failedToUpdateRule")
      );
      throw error;
    },
  });

  const deleteRuleMutation = useMutation({
    mutationFn: async (id) => {
      await client.delete(`/rules/${id}/`);
    },
    onSuccess: () => {
      refetchRules();
      message.success(t("rules.ruleDeleted"));
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error || t("rules.failedToDeleteRule")
      );
      throw error;
    },
  });

  // Reply status mutation
  const updateReplyStatusMutation = useMutation({
    mutationFn: async ({ replyId, isActive }) => {
      const response = await client.patch(`/replies/${replyId}/`, {
        is_active: isActive,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["reply", replyId]);
      message.success(t("replies.replySavedSuccessfully"));
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error || t("replies.failedToSaveReply")
      );
    },
  });

  // Content mutations
  const createContentMutation = useMutation({
    mutationFn: async (formData) => {
      // Don't set Content-Type header - let browser set it with boundary
      const response = await client.post("/contents/", formData);
      return response.data;
    },
    onSuccess: () => {
      refetchContents();
      message.success(t("contents.contentCreated"));
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error || t("contents.failedToCreateContent")
      );
      throw error;
    },
  });

  const updateContentMutation = useMutation({
    mutationFn: async ({ id, formData }) => {
      // Check if formData has a file - if not, convert to JSON
      const hasFile = formData instanceof FormData && formData.has("file");

      let data = formData;
      let config = {};

      if (!hasFile && formData instanceof FormData) {
        // Convert FormData to JSON for updates without file
        const jsonData = {};
        for (const [key, value] of formData.entries()) {
          if (key === "quick_replies" || key === "buttons") {
            try {
              jsonData[key] = JSON.parse(value);
            } catch {
              jsonData[key] = value;
            }
          } else if (
            key === "delay_seconds" ||
            key === "order" ||
            key === "reply"
          ) {
            jsonData[key] = parseInt(value, 10);
          } else if (key === "is_active") {
            jsonData[key] = value === "true" || value === true;
          } else {
            jsonData[key] = value;
          }
        }
        data = jsonData;
        config.headers = { "Content-Type": "application/json" };
      }
      // If has file, don't set headers - interceptor will handle FormData

      const response = await client.patch(`/contents/${id}/`, data, config);
      return response.data;
    },
    onSuccess: () => {
      refetchContents();
      message.success(t("contents.contentUpdated"));
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error || t("contents.failedToUpdateContent")
      );
      throw error;
    },
  });

  const deleteContentMutation = useMutation({
    mutationFn: async (id) => {
      await client.delete(`/contents/${id}/`);
    },
    onSuccess: () => {
      refetchContents();
      message.success(t("contents.contentDeleted"));
    },
    onError: (error) => {
      message.error(
        error.response?.data?.error || t("contents.failedToDeleteContent")
      );
      throw error;
    },
  });

  useEffect(() => {
    if (reply && !isNew) {
      form.setFieldsValue({
        name: reply.name,
      });
    }
  }, [reply, form, isNew]);

  const onFinish = (values) => {
    saveMutation.mutate(values);
  };

  const handleRuleSubmit = async (values, editingRule = null) => {
    if (editingRule?.id) {
      await updateRuleMutation.mutateAsync({
        id: editingRule.id,
        data: { type: values.type, value: values.value },
      });
    } else {
      await createRuleMutation.mutateAsync(values);
    }
  };

  const handleRuleDelete = async (ruleId) => {
    deleteRuleMutation.mutate(ruleId);
  };

  const handleReplyStatusChange = (checked) => {
    if (!replyId || replyId === "new" || isNaN(parseInt(replyId, 10))) {
      return;
    }
    const replyIdNum = parseInt(replyId, 10);
    updateReplyStatusMutation.mutate({
      replyId: replyIdNum,
      isActive: checked,
    });
  };

  const handleContentSubmit = async (formData, contentId) => {
    // Enforce quick reply constraints
    if (contentId) {
      // Updating existing content
      const existingContent = contents.find((c) => c.id === contentId);
      const isUpdatingQuickReply =
        existingContent?.content_type === "quick_reply";

      // Check if trying to change content type to quick_reply when one already exists
      if (formData instanceof FormData) {
        const contentType = formData.get("content_type");
        if (
          contentType === "quick_reply" &&
          hasQuickReply &&
          !isUpdatingQuickReply
        ) {
          message.error(t("contents.quickReplyAlreadyExists"));
          throw new Error("Quick reply already exists");
        }
      }

      await updateContentMutation.mutateAsync({ id: contentId, formData });
    } else {
      // Creating new content
      if (formData instanceof FormData) {
        const contentType = formData.get("content_type");
        if (contentType === "quick_reply" && hasQuickReply) {
          message.error(t("contents.quickReplyAlreadyExists"));
          throw new Error("Quick reply already exists");
        }
        // Ensure quick reply gets highest order
        if (contentType === "quick_reply") {
          const maxOrder =
            contents.length > 0
              ? Math.max(...contents.map((c) => c.order || 0))
              : -1;
          formData.set("order", String(maxOrder + 1));
        } else if (hasQuickReply) {
          // If quick reply exists, new content must be inserted before it
          // We'll insert it at the quick reply's order, which will push quick reply to the end
          const quickReplyOrder = quickReplyContent.order || 0;
          formData.set("order", String(quickReplyOrder));
          // Shift quick reply order up to maintain it as last
          await client.patch(`/contents/${quickReplyContent.id}/`, {
            order: quickReplyOrder + 1,
          });
        }
      }
      await createContentMutation.mutateAsync(formData);
    }
  };

  const handleContentDelete = async (contentId) => {
    deleteContentMutation.mutate(contentId);
  };

  const handleContentReorder = async (contentIds) => {
    try {
      // Ensure replyId is valid
      const replyIdNum =
        typeof replyId === "number" ? replyId : parseInt(replyId, 10);
      if (isNaN(replyIdNum) || replyIdNum <= 0) {
        throw new Error("Invalid reply ID");
      }

      // Enforce quick reply must be last
      if (hasQuickReply) {
        const quickReplyId = quickReplyContent.id;
        const quickReplyNewIndex = contentIds.indexOf(quickReplyId);
        const lastIndex = contentIds.length - 1;

        if (quickReplyNewIndex !== lastIndex) {
          // Move quick reply to last position
          const otherIds = contentIds.filter((id) => id !== quickReplyId);
          contentIds = [...otherIds, quickReplyId];
        }
      }

      await client.post(`/replies/${replyIdNum}/reorder_contents/`, {
        content_ids: contentIds,
      });
      // Refresh contents to get updated order
      refetchContents();
      message.success(t("contents.contentsReordered"));
    } catch (error) {
      message.error(
        error.response?.data?.error || t("contents.failedToReorderContents")
      );
    }
  };

  const handleNameSave = (values) => {
    saveMutation.mutate(values);
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6" dir={isRTL ? "rtl" : "ltr"}>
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
              title: accountId ? (
                <span
                  onClick={() => navigate(`/accounts/${accountId}/replies`)}
                  style={{ cursor: "pointer", color: "#1890ff" }}
                >
                  {t("breadcrumb.replies")}
                </span>
              ) : (
                t("breadcrumb.replies")
              ),
            },
            {
              title: isNew
                ? t("replies.addNewAutoReply")
                : t("breadcrumb.replyDetail"),
            },
          ]}
        />
        {/* Title Section */}
        <div className="mb-6">
          {isNew ? (
            <Title level={3}>{t("replies.addNewAutoReply")}</Title>
          ) : (
            <div className="flex items-center gap-3">
              {isEditingName ? (
                <Form
                  form={form}
                  onFinish={handleNameSave}
                  initialValues={{ name: reply?.name }}
                  className="flex-1"
                >
                  <Form.Item
                    name="name"
                    rules={[
                      { required: true, message: t("replies.pleaseEnterName") },
                    ]}
                    className="mb-0"
                  >
                    <Input
                      autoFocus
                      onBlur={() => {
                        if (form.getFieldValue("name")) {
                          form.submit();
                        } else {
                          setIsEditingName(false);
                        }
                      }}
                      onPressEnter={() => form.submit()}
                    />
                  </Form.Item>
                </Form>
              ) : (
                <>
                  <Title level={2} className="mb-0">
                    {reply?.name || t("replies.addNewAutoReply")}
                  </Title>
                  {reply && (
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={reply?.is_active !== false}
                        onChange={handleReplyStatusChange}
                        loading={updateReplyStatusMutation.isPending}
                        checkedChildren={t("common.active")}
                        unCheckedChildren={t("common.inactive")}
                        size="small"
                      />
                      {reply?.name && (
                        <Button
                          type="text"
                          icon={<EditOutlined />}
                          onClick={() => setIsEditingName(true)}
                          size="small"
                        />
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Hidden form for saving source */}
        {!isNew && (
          <Form form={form} onFinish={onFinish} style={{ display: "none" }}>
            <Form.Item name="source" initialValue="all">
              <Input type="hidden" />
            </Form.Item>
          </Form>
        )}

        {(!isNew || (isNew && isValidAccount)) && (
          <Row gutter={[16, 16]} dir={isRTL ? "rtl" : "ltr"}>
            {/* Rules and Contents Column (2/3 width) - Left in LTR, Right in RTL */}
            <Col xs={24} lg={16} order={1}>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 16 }}
              >
                {/* Reply Rules Section - Top */}
                <ReplyRulesList
                  rules={rules}
                  replyId={
                    isNew
                      ? null
                      : replyId && !isNaN(parseInt(replyId, 10))
                      ? parseInt(replyId, 10)
                      : null
                  }
                  onRefresh={refetchRules}
                  onSubmit={handleRuleSubmit}
                  onDelete={handleRuleDelete}
                />

                {/* Reply Contents Section - Bottom */}
                <ReplyContentsList
                  contents={contents}
                  replyId={
                    isNew
                      ? null
                      : replyId && !isNaN(parseInt(replyId, 10))
                      ? parseInt(replyId, 10)
                      : null
                  }
                  onRefresh={refetchContents}
                  onSubmit={handleContentSubmit}
                  onDelete={handleContentDelete}
                  onReorder={handleContentReorder}
                  disabled={isNew}
                  hasQuickReply={hasQuickReply}
                  quickReplyContent={quickReplyContent}
                />
              </div>
            </Col>

            {/* Instagram Preview Column (1/3 width) - Right in LTR, Left in RTL */}
            <Col xs={24} lg={8} order={2}>
              <Card
                title={t("replies.instagramPreview")}
                style={{ position: "sticky", top: 20 }}
              >
                <InstagramDMMockup
                  contents={contents}
                  rules={rules}
                  customerName={t("replies.sampleCustomerMessage")}
                />
              </Card>
            </Col>
          </Row>
        )}
      </div>
    </PageLayout>
  );
}
