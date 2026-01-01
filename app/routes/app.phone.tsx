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
  Divider,
  Badge,
} from "@shopify/polaris";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const store = await getOrCreateStore(session.shop);

  return { store };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();

  const phoneGreeting = formData.get("phoneGreeting") as string;
  const phoneEnabled = formData.get("phoneEnabled") === "true";

  await updateStoreSettings(session.shop, {
    phoneGreeting,
    phoneEnabled,
  });

  return { success: true, message: "Phone settings saved successfully" };
};

export default function PhoneSettings() {
  const { store } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const submit = useSubmit();

  const [phoneGreeting, setPhoneGreeting] = useState(
    store?.phoneGreeting ||
      "Thank you for calling. How can I help you today?",
  );
  const [phoneEnabled, setPhoneEnabled] = useState(
    store?.phoneEnabled || false,
  );

  const handleSave = useCallback(() => {
    const formData = new FormData();
    formData.append("phoneGreeting", phoneGreeting);
    formData.append("phoneEnabled", phoneEnabled.toString());
    submit(formData, { method: "POST" });
  }, [phoneGreeting, phoneEnabled, submit]);

  return (
    <Page
      title="Phone Assistant Settings"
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

        {/* Phone Number */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Phone Number
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              Your assigned Twilio phone number for customer calls
            </Text>
            <Text as="p" variant="bodyMd">
              {store?.phoneNumber || "Not configured - Please contact support"}
            </Text>
            <Banner tone="info">
              <p>
                To configure your phone number, please add your Twilio
                credentials in the app settings and contact support.
              </p>
            </Banner>
          </BlockStack>
        </Card>

        {/* Enable/Disable */}
        <Card>
          <BlockStack gap="400">
            <InlineStack align="space-between" blockAlign="center">
              <BlockStack gap="100">
                <Text as="h2" variant="headingMd">
                  Enable Phone Support
                </Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Turn phone assistant on or off
                </Text>
              </BlockStack>
              <Checkbox
                label=""
                checked={phoneEnabled}
                onChange={setPhoneEnabled}
              />
            </InlineStack>
          </BlockStack>
        </Card>

        {/* Greeting Message */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Greeting Message
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              The message customers hear when they call
            </Text>
            <TextField
              label=""
              labelHidden
              value={phoneGreeting}
              onChange={setPhoneGreeting}
              multiline={3}
              placeholder="Thank you for calling. How can I help you today?"
              autoComplete="off"
            />
          </BlockStack>
        </Card>

        {/* Call Capabilities */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Call Capabilities
            </Text>
            <Text as="p" variant="bodySm" tone="subdued">
              What the AI assistant can help with during calls
            </Text>

            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="p" variant="bodyMd">
                    Order Tracking
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Lookup order status by order number or email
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
                    Answer questions about products and availability
                  </Text>
                </BlockStack>
                <Checkbox label="" checked disabled />
              </InlineStack>

              <Divider />

              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="p" variant="bodyMd">
                    Shipping & Returns
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Provide shipping and return policy information
                  </Text>
                </BlockStack>
                <Checkbox label="" checked disabled />
              </InlineStack>

              <Divider />

              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="p" variant="bodyMd">
                    Leave Message
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Allow customers to leave voicemail messages
                  </Text>
                </BlockStack>
                <Checkbox label="" checked disabled />
              </InlineStack>
            </BlockStack>
          </BlockStack>
        </Card>

        {/* Phone Status */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Phone Status
            </Text>
            <InlineStack gap="200">
              <Badge tone={phoneEnabled ? "success" : undefined}>
                {phoneEnabled ? "Active" : "Inactive"}
              </Badge>
              <Text as="p" variant="bodySm" tone="subdued">
                {phoneEnabled
                  ? "Customers can call your AI assistant"
                  : "Phone support is currently disabled"}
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
