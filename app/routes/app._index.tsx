import { useState, useCallback } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useLoaderData, useSubmit, useNavigate } from "react-router";
import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";
import {
  getOrCreateStore,
  getStoreUsage,
  updateStoreSettings,
} from "../services/store.server";
import {
  Page,
  Card,
  Text,
  Button,
  BlockStack,
  InlineStack,
  Grid,
  Banner,
  Box,
  ProgressBar,
  Divider,
} from "@shopify/polaris";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const storeData = await getStoreUsage(session.shop);

  return { storeData };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const action = formData.get("action");

  if (action === "togglePhone") {
    const phoneEnabled = formData.get("phoneEnabled") === "true";
    await updateStoreSettings(session.shop, { phoneEnabled });
    return { success: true, message: "Phone support updated" };
  }

  if (action === "toggleChat") {
    const chatEnabled = formData.get("chatEnabled") === "true";
    await updateStoreSettings(session.shop, { chatEnabled });
    return { success: true, message: "Chat support updated" };
  }

  return { success: false, message: "Unknown action" };
};

export default function Dashboard() {
  const { storeData } = useLoaderData<typeof loader>();
  const submit = useSubmit();
  const navigate = useNavigate();

  const [phoneEnabled, setPhoneEnabled] = useState(
    storeData?.phoneEnabled || false,
  );
  const [chatEnabled, setChatEnabled] = useState(
    storeData?.chatEnabled || false,
  );

  const handleTogglePhone = useCallback(
    (value: boolean) => {
      setPhoneEnabled(value);
      const formData = new FormData();
      formData.append("action", "togglePhone");
      formData.append("phoneEnabled", value.toString());
      submit(formData, { method: "POST" });
    },
    [submit],
  );

  const handleToggleChat = useCallback(
    (value: boolean) => {
      setChatEnabled(value);
      const formData = new FormData();
      formData.append("action", "toggleChat");
      formData.append("chatEnabled", value.toString());
      submit(formData, { method: "POST" });
    },
    [submit],
  );

  const usagePercentage = storeData?.usagePercentage || 0;
  const minutesRemaining =
    (storeData?.minutesIncluded || 100) - (storeData?.minutesUsed || 0);

  return (
    <Page title="ShopAssist AI Dashboard">
      <BlockStack gap="500">
        {/* Usage Overview */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Usage Overview
            </Text>

            <Grid>
              <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <BlockStack gap="200">
                  <Text as="p" variant="bodySm" tone="subdued">
                    Minutes Used
                  </Text>
                  <Text as="p" variant="heading2xl">
                    {storeData?.minutesUsed || 0} / {storeData?.minutesIncluded || 100}
                  </Text>
                </BlockStack>
              </Grid.Cell>

              <Grid.Cell columnSpan={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <BlockStack gap="200">
                  <Text as="p" variant="bodySm" tone="subdued">
                    Remaining
                  </Text>
                  <Text as="p" variant="heading2xl">
                    {minutesRemaining} min
                  </Text>
                </BlockStack>
              </Grid.Cell>
            </Grid>

            <ProgressBar
              progress={Math.min(usagePercentage, 100)}
              size="small"
              tone={
                usagePercentage > 80
                  ? "critical"
                  : usagePercentage > 50
                    ? "attention"
                    : "success"
              }
            />

            {usagePercentage > 80 && (
              <Banner tone="warning">
                <p>
                  You've used {Math.round(usagePercentage)}% of your monthly
                  minutes. Consider upgrading to avoid service interruption.
                </p>
              </Banner>
            )}
          </BlockStack>
        </Card>

        {/* Stats Grid */}
        <Grid>
          <Grid.Cell columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">
                  Calls Today
                </Text>
                <Text as="p" variant="heading2xl">
                  {storeData?.callsToday || 0}
                </Text>
              </BlockStack>
            </Card>
          </Grid.Cell>

          <Grid.Cell columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">
                  Chats Today
                </Text>
                <Text as="p" variant="heading2xl">
                  {storeData?.chatsToday || 0}
                </Text>
              </BlockStack>
            </Card>
          </Grid.Cell>

          <Grid.Cell columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">
                  Missed Calls
                </Text>
                <Text as="p" variant="heading2xl">
                  {storeData?.missedCalls || 0}
                </Text>
              </BlockStack>
            </Card>
          </Grid.Cell>
        </Grid>

        {/* Support Channels */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Support Channels
            </Text>

            <Box>
              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="p" variant="bodyMd">
                    Phone Support
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    {storeData?.phoneNumber || "Not configured"}
                  </Text>
                </BlockStack>
                <Button
                  variant={phoneEnabled ? "primary" : "secondary"}
                  onClick={() => handleTogglePhone(!phoneEnabled)}
                >
                  {phoneEnabled ? "Enabled" : "Disabled"}
                </Button>
              </InlineStack>
            </Box>

            <Divider />

            <Box>
              <InlineStack align="space-between" blockAlign="center">
                <BlockStack gap="100">
                  <Text as="p" variant="bodyMd">
                    Chat Widget
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    {chatEnabled ? "Active on storefront" : "Inactive"}
                  </Text>
                </BlockStack>
                <Button
                  variant={chatEnabled ? "primary" : "secondary"}
                  onClick={() => handleToggleChat(!chatEnabled)}
                >
                  {chatEnabled ? "Enabled" : "Disabled"}
                </Button>
              </InlineStack>
            </Box>
          </BlockStack>
        </Card>

        {/* Quick Actions */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Quick Actions
            </Text>
            <InlineStack gap="300">
              <Button onClick={() => navigate("/app/phone")}>
                Configure Phone
              </Button>
              <Button onClick={() => navigate("/app/chat")}>
                Configure Chat
              </Button>
              <Button onClick={() => navigate("/app/logs")}>
                View Conversations
              </Button>
            </InlineStack>
          </BlockStack>
        </Card>

        {/* Getting Started */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Getting Started
            </Text>
            <BlockStack gap="200">
              <InlineStack gap="200">
                <Text as="p" variant="bodyMd">
                  •
                </Text>
                <Button variant="plain" onClick={() => navigate("/app/phone")}>
                  Set up your phone assistant
                </Button>
              </InlineStack>
              <InlineStack gap="200">
                <Text as="p" variant="bodyMd">
                  •
                </Text>
                <Button variant="plain" onClick={() => navigate("/app/chat")}>
                  Enable chat widget
                </Button>
              </InlineStack>
              <InlineStack gap="200">
                <Text as="p" variant="bodyMd">
                  •
                </Text>
                <Button variant="plain" onClick={() => navigate("/app/knowledge")}>
                  Add FAQs and store info
                </Button>
              </InlineStack>
              <InlineStack gap="200">
                <Text as="p" variant="bodyMd">
                  •
                </Text>
                <Button variant="plain" onClick={() => navigate("/app/billing")}>
                  Upgrade your plan
                </Button>
              </InlineStack>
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
