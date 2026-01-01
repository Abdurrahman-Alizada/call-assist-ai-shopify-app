import { useState, useCallback } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useLoaderData, useSubmit, useActionData } from "react-router";
import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { getOrCreateStore, updateStoreSettings } from "../services/store.server";
import {
  Page,
  Card,
  Text,
  Button,
  BlockStack,
  InlineStack,
  Banner,
  TextField,
  Checkbox,
  Select,
  Divider,
  Badge,
  Box,
} from "@shopify/polaris";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const store = await getOrCreateStore(session.shop);

  return { store };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();

  const chatGreeting = formData.get("chatGreeting") as string;
  const chatEnabled = formData.get("chatEnabled") === "true";

  await updateStoreSettings(session.shop, {
    chatGreeting,
    chatEnabled,
  });

  return { success: true, message: "Chat settings saved successfully" };
};

export default function ChatSettings() {
  const { store } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const submit = useSubmit();

  const [chatGreeting, setChatGreeting] = useState(
    store?.chatGreeting || "Hi! 👋 How can I help you today?",
  );
  const [chatEnabled, setChatEnabled] = useState(
    store?.chatEnabled || false,
  );
  const [widgetPosition, setWidgetPosition] = useState("bottom-right");

  const handleSave = useCallback(() => {
    const formData = new FormData();
    formData.append("chatGreeting", chatGreeting);
    formData.append("chatEnabled", chatEnabled.toString());
    submit(formData, { method: "POST" });
  }, [chatGreeting, chatEnabled, submit]);

  return (
    <Page
      title="Chat Widget Settings"
      primaryAction={{
        content: "Save Settings",
        onAction: handleSave,
      }}
    >
      <BlockStack gap="500">
        {actionData?.success && (
          <Banner tone="success" onDismiss={() => {}}>
            <p>{actionData.message}</p>
          </Banner>
        )}

        <Card>
          <BlockStack gap="400">
            <InlineStack align="space-between" blockAlign="center">
              <BlockStack gap="100">
                <Text as="h2" variant="headingMd">
                  Enable Chat Widget
                </Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Show chat widget on your storefront
                </Text>
              </BlockStack>
              <Checkbox
                label=""
                checked={chatEnabled}
                onChange={setChatEnabled}
              />
            </InlineStack>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Widget Position
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              Where the chat widget appears on your store
            </Text>
            <Select
              label=""
              labelHidden
              options={[
                { label: "Bottom Right", value: "bottom-right" },
                { label: "Bottom Left", value: "bottom-left" },
              ]}
              value={widgetPosition}
              onChange={setWidgetPosition}
            />
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Greeting Message
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              The first message customers see when opening the chat
            </Text>
            <TextField
              label=""
              labelHidden
              value={chatGreeting}
              onChange={setChatGreeting}
              multiline={2}
              placeholder="Hi! 👋 How can I help you today?"
              autoComplete="off"
            />
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Chat Capabilities
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              What the AI assistant can help with in chat
            </Text>

            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="p" variant="bodyMd">
                    Order Lookup
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Track orders by order number or email
                  </Text>
                </BlockStack>
                <Checkbox label="" checked disabled />
              </InlineStack>

              <Divider />

              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="p" variant="bodyMd">
                    FAQs
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Answer common questions from knowledge base
                  </Text>
                </BlockStack>
                <Checkbox label="" checked disabled />
              </InlineStack>

              <Divider />

              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="p" variant="bodyMd">
                    Product Information
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Provide details about products
                  </Text>
                </BlockStack>
                <Checkbox label="" checked disabled />
              </InlineStack>

              <Divider />

              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="p" variant="bodyMd">
                    Email Capture
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Collect customer email for follow-ups
                  </Text>
                </BlockStack>
                <Checkbox label="" checked disabled />
              </InlineStack>
            </BlockStack>
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Chat Status
            </Text>
            <InlineStack gap="200">
              <Badge tone={chatEnabled ? "success" : undefined}>
                {chatEnabled ? "Active" : "Inactive"}
              </Badge>
              <Text as="p" variant="bodySm" tone="subdued">
                {chatEnabled
                  ? "Chat widget is live on your storefront"
                  : "Chat widget is currently disabled"}
              </Text>
            </InlineStack>
          </BlockStack>
        </Card>
      </BlockStack>
    </Page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
