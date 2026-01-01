import { useState, useCallback } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useLoaderData, useSubmit, useActionData } from "react-router";
import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";
import {
  getOrCreateStore,
  updateStoreSettings,
} from "../services/store.server";
import {
  getFAQs,
  createFAQ,
  deleteFAQ,
} from "../services/faqs.server";
import {
  Page,
  Card,
  Text,
  Button,
  BlockStack,
  InlineStack,
  Banner,
  TextField,
  Divider,
  Badge,
  Box,
} from "@shopify/polaris";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const store = await getOrCreateStore(session.shop);
  const faqs = await getFAQs(session.shop);

  return { store, faqs };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const action = formData.get("action");

  if (action === "saveStoreInfo") {
    const brandTone = formData.get("brandTone") as string;
    const supportEmail = formData.get("supportEmail") as string;

    await updateStoreSettings(session.shop, {
      brandTone,
      supportEmail,
    });

    return { success: true, message: "Store information saved" };
  }

  if (action === "addFAQ") {
    const question = formData.get("question") as string;
    const answer = formData.get("answer") as string;

    await createFAQ(session.shop, {
      question,
      answer,
      enabled: true,
    });

    return { success: true, message: "FAQ added successfully" };
  }

  if (action === "deleteFAQ") {
    const faqId = formData.get("faqId") as string;
    await deleteFAQ(faqId);

    return { success: true, message: "FAQ deleted" };
  }

  return { success: false, message: "Unknown action" };
};

export default function KnowledgeBase() {
  const { store, faqs } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const submit = useSubmit();

  const [brandTone, setBrandTone] = useState(
    store?.brandTone || "Friendly and professional",
  );
  const [supportEmail, setSupportEmail] = useState(
    store?.supportEmail || "",
  );
  const [showAddFAQ, setShowAddFAQ] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  const handleSaveStoreInfo = useCallback(() => {
    const formData = new FormData();
    formData.append("action", "saveStoreInfo");
    formData.append("brandTone", brandTone);
    formData.append("supportEmail", supportEmail);
    submit(formData, { method: "POST" });
  }, [brandTone, supportEmail, submit]);

  const handleAddFAQ = useCallback(() => {
    if (!newQuestion || !newAnswer) {
      return;
    }

    const formData = new FormData();
    formData.append("action", "addFAQ");
    formData.append("question", newQuestion);
    formData.append("answer", newAnswer);
    submit(formData, { method: "POST" });
    setNewQuestion("");
    setNewAnswer("");
    setShowAddFAQ(false);
  }, [newQuestion, newAnswer, submit]);

  const handleDeleteFAQ = useCallback(
    (faqId: string) => {
      const formData = new FormData();
      formData.append("action", "deleteFAQ");
      formData.append("faqId", faqId);
      submit(formData, { method: "POST" });
    },
    [submit],
  );

  return (
    <Page title="Knowledge Base">
      <BlockStack gap="500">
        {actionData?.success && (
          <Banner tone="success" onDismiss={() => {}}>
            <p>{actionData.message}</p>
          </Banner>
        )}

        {/* Store Information */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Store Information
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              Help AI understand your brand and how to communicate
            </Text>

            <TextField
              label="Brand Tone"
              value={brandTone}
              onChange={setBrandTone}
              placeholder="e.g., Friendly and professional, Casual and fun"
              helpText="Describe how you want the AI to communicate with customers"
              autoComplete="off"
            />

            <TextField
              label="Support Email"
              type="email"
              value={supportEmail}
              onChange={setSupportEmail}
              placeholder="support@yourstore.com"
              helpText="Where customers can reach you for complex issues"
              autoComplete="off"
            />

            <Box>
              <Button onClick={handleSaveStoreInfo}>
                Save Store Info
              </Button>
            </Box>
          </BlockStack>
        </Card>

        {/* Shopify Policies */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Shopify Policies
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              Your store policies are automatically synced from Shopify
            </Text>

            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center">
                <Text as="p" variant="bodyMd">
                  Refund Policy
                </Text>
                <Badge tone="success">Synced</Badge>
              </InlineStack>
              <InlineStack align="space-between" blockAlign="center">
                <Text as="p" variant="bodyMd">
                  Privacy Policy
                </Text>
                <Badge tone="success">Synced</Badge>
              </InlineStack>
              <InlineStack align="space-between" blockAlign="center">
                <Text as="p" variant="bodyMd">
                  Shipping Policy
                </Text>
                <Badge tone="success">Synced</Badge>
              </InlineStack>
              <InlineStack align="space-between" blockAlign="center">
                <Text as="p" variant="bodyMd">
                  Terms of Service
                </Text>
                <Badge tone="success">Synced</Badge>
              </InlineStack>
            </BlockStack>

            <Banner tone="info">
              <p>
                These policies are pulled from your Shopify admin. Update them
                in Settings → Policies.
              </p>
            </Banner>
          </BlockStack>
        </Card>

        {/* FAQ Manager */}
        <Card>
          <BlockStack gap="400">
            <InlineStack align="space-between" blockAlign="center">
              <Text as="h2" variant="headingMd">
                FAQ Manager ({faqs.length})
              </Text>
              <Button onClick={() => setShowAddFAQ(!showAddFAQ)}>
                {showAddFAQ ? "Cancel" : "Add FAQ"}
              </Button>
            </InlineStack>

            <Text as="p" variant="bodySm" tone="subdued">
              Add frequently asked questions to improve AI responses
            </Text>

            {showAddFAQ && (
              <Box
                padding="400"
                borderColor="border"
                borderWidth="025"
                borderRadius="200"
              >
                <BlockStack gap="400">
                  <TextField
                    label="Question"
                    value={newQuestion}
                    onChange={setNewQuestion}
                    placeholder="What is your return policy?"
                    autoComplete="off"
                  />
                  <TextField
                    label="Answer"
                    value={newAnswer}
                    onChange={setNewAnswer}
                    multiline={3}
                    placeholder="We accept returns within 30 days of purchase..."
                    autoComplete="off"
                  />
                  <Button variant="primary" onClick={handleAddFAQ}>
                    Add FAQ
                  </Button>
                </BlockStack>
              </Box>
            )}

            <Divider />

            {/* FAQ List */}
            <BlockStack gap="300">
              {faqs.length === 0 ? (
                <Banner tone="info">
                  <p>No FAQs added yet. Click "Add FAQ" to get started.</p>
                </Banner>
              ) : (
                faqs.map((faq) => (
                  <Box
                    key={faq.id}
                    padding="400"
                    borderColor="border"
                    borderWidth="025"
                    borderRadius="200"
                  >
                    <BlockStack gap="200">
                      <InlineStack align="space-between" blockAlign="start">
                        <Text as="p" variant="bodyMd">
                          <strong>Q:</strong> {faq.question}
                        </Text>
                        <Button
                          variant="plain"
                          tone="critical"
                          onClick={() => handleDeleteFAQ(faq.id)}
                        >
                          Delete
                        </Button>
                      </InlineStack>
                      <Text as="p" variant="bodySm" tone="subdued">
                        <strong>A:</strong> {faq.answer}
                      </Text>
                    </BlockStack>
                  </Box>
                ))
              )}
            </BlockStack>
          </BlockStack>
        </Card>
      </BlockStack>
    </Page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
