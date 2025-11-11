import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Form, Input, Select, Button, Card, message, Row, Col } from "antd";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useRTL } from "../../hooks/useRTL";
import PageLayout from "../../components/Layout/PageLayout";
import ReplyRulesList from "../../components/Replies/ReplyRulesList";
import ReplyContentsList from "../../components/Replies/ReplyContentsList";
import InstagramDMMockup from "../../components/InstagramDMMockup";
import client from "../../api/client";

const { Option } = Select;

export default function ReplyDetail() {
  const { accountId, replyId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const isRTL = useRTL();
  const [form] = Form.useForm();
  const isNew = replyId === "new";

  const { data: reply, isLoading } = useQuery({
    queryKey: ["reply", replyId],
    queryFn: async () => {
      const response = await client.get(`/replies/${replyId}/`);
      return response.data;
    },
    enabled: !isNew,
  });

  const { data: rules = [], refetch: refetchRules } = useQuery({
    queryKey: ["rules", replyId],
    queryFn: async () => {
      const response = await client.get(`/replies/${replyId}/rules/`);
      return response.data;
    },
    enabled: !isNew,
  });

  const { data: contents = [], refetch: refetchContents } = useQuery({
    queryKey: ["contents", replyId],
    queryFn: async () => {
      const response = await client.get(`/replies/${replyId}/contents/`);
      return response.data;
    },
    enabled: !isNew,
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (isNew) {
        const response = await client.post("/replies/", {
          ...data,
          account: accountId,
        });
        return response.data;
      } else {
        const response = await client.patch(`/replies/${replyId}/`, data);
        return response.data;
      }
    },
    onSuccess: (data) => {
      message.success(t("replies.replySavedSuccessfully"));
      queryClient.invalidateQueries(["replies"]);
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
      const response = await client.post("/rules/", data);
      return response.data;
    },
    onSuccess: () => {
      refetchRules();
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
        source: reply.source,
      });
    }
  }, [reply, form, isNew]);

  const onFinish = (values) => {
    saveMutation.mutate(values);
  };

  const handleRuleSubmit = async (values, editingRule = null) => {
    try {
      if (editingRule?.id) {
        await updateRuleMutation.mutateAsync({
          id: editingRule.id,
          data: { type: values.type, value: values.value },
        });
      } else {
        await createRuleMutation.mutateAsync(values);
      }
    } catch (error) {
      // Error is handled by mutation
      throw error;
    }
  };

  const handleRuleDelete = async (ruleId) => {
    deleteRuleMutation.mutate(ruleId);
  };

  const handleContentSubmit = async (formData, contentId) => {
    try {
      if (contentId) {
        await updateContentMutation.mutateAsync({ id: contentId, formData });
      } else {
        await createContentMutation.mutateAsync(formData);
      }
    } catch (error) {
      // Error is handled by mutation
      throw error;
    }
  };

  const handleContentDelete = async (contentId) => {
    deleteContentMutation.mutate(contentId);
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-6">
        <Card className="mb-6">
          <Form form={form} onFinish={onFinish} layout="vertical">
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  name="name"
                  label={t("common.name")}
                  rules={[
                    { required: true, message: t("replies.pleaseEnterName") },
                  ]}
                >
                  <Input />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  name="source"
                  label={t("replies.source")}
                  rules={[
                    {
                      required: true,
                      message: t("replies.pleaseSelectSource"),
                    },
                  ]}
                >
                  <Select>
                    <Option value="comment">{t("replies.comment")}</Option>
                    <Option value="message">{t("replies.message")}</Option>
                    <Option value="all">{t("replies.all")}</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={saveMutation.isPending}
              >
                {t("common.save")}
              </Button>
            </Form.Item>
          </Form>
        </Card>

        {!isNew && (
          <Row gutter={[16, 16]}>
            {/* Reply Rules Section */}
            <Col xs={24} lg={8} order={isRTL ? 3 : 1}>
              <ReplyRulesList
                rules={rules}
                replyId={parseInt(replyId, 10)}
                onRefresh={refetchRules}
                onSubmit={handleRuleSubmit}
                onDelete={handleRuleDelete}
              />
            </Col>

            {/* Reply Contents Section */}
            <Col xs={24} lg={8} order={2}>
              <ReplyContentsList
                contents={contents}
                replyId={parseInt(replyId, 10)}
                onRefresh={refetchContents}
                onSubmit={handleContentSubmit}
                onDelete={handleContentDelete}
              />
            </Col>

            {/* Instagram Preview Section */}
            <Col xs={24} lg={8} order={isRTL ? 1 : 3}>
              <Card
                title={t("replies.instagramPreview")}
                style={{ position: "sticky", top: 20 }}
              >
                <InstagramDMMockup
                  contents={contents}
                  customerName={t("replies.sampleCustomerMessage")}
                  messages={[
                    {
                      type: "sent",
                      text:
                        rules.length > 0
                          ? `${t("replies.sampleCustomerMessage")}: "${
                              rules[0]?.value || "Hello"
                            }"`
                          : t("replies.sampleCustomerMessage"),
                      timestamp: "10:30 AM",
                    },
                  ]}
                />
              </Card>
            </Col>
          </Row>
        )}
      </div>
    </PageLayout>
  );
}
