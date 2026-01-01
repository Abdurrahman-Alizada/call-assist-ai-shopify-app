import { useState } from "react";
import type {
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { getCallLogs, getChatLogs } from "../services/logs.server";
import {
  Page,
  Card,
  Text,
  Button,
  BlockStack,
  InlineStack,
  Banner,
  Badge,
  Box,
  Tabs,
} from "@shopify/polaris";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const callLogs = await getCallLogs(session.shop, 50);
  const chatLogs = await getChatLogs(session.shop, 50);

  return { callLogs, chatLogs };
};

export default function ConversationLogs() {
  const { callLogs, chatLogs } = useLoaderData<typeof loader>();
  const [selected, setSelected] = useState(0);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const tabs = [
    {
      id: "calls",
      content: `Calls (${callLogs.length})`,
      panelID: "calls-panel",
    },
    {
      id: "chats",
      content: `Chats (${chatLogs.length})`,
      panelID: "chats-panel",
    },
  ];

  return (
    <Page title="Conversation Logs">
      <BlockStack gap="500">
        <Tabs tabs={tabs} selected={selected} onSelect={setSelected}>
          {/* Calls Tab */}
          {selected === 0 && (
            <BlockStack gap="400">
              {callLogs.length === 0 ? (
                <Card>
                  <Banner tone="info">
                    <p>
                      No calls recorded yet. Enable phone support to start
                      receiving calls.
                    </p>
                  </Banner>
                </Card>
              ) : (
                <BlockStack gap="300">
                  {callLogs.map((log) => (
                    <Card key={log.id}>
                      <BlockStack gap="300">
                        <InlineStack align="space-between" blockAlign="start">
                          <InlineStack gap="200">
                            <Text as="p" variant="bodyMd">
                              {log.callerNumber}
                            </Text>
                            <Badge
                              tone={
                                log.status === "completed"
                                  ? "success"
                                  : log.status === "missed"
                                    ? "critical"
                                    : "info"
                              }
                            >
                              {log.status}
                            </Badge>
                          </InlineStack>
                          <Text as="p" variant="bodySm" tone="subdued">
                            {formatDate(log.createdAt)}
                          </Text>
                        </InlineStack>

                        <InlineStack gap="400">
                          <Text as="p" variant="bodySm" tone="subdued">
                            Duration: {formatDuration(log.duration)}
                          </Text>
                        </InlineStack>

                        {log.summary && (
                          <Box
                            padding="300"
                            background="bg-surface-secondary"
                            borderRadius="200"
                          >
                            <Text as="p" variant="bodySm">
                              {log.summary}
                            </Text>
                          </Box>
                        )}

                        {log.transcript && (
                          <details>
                            <summary
                              style={{
                                cursor: "pointer",
                                fontSize: "14px",
                                color: "#008060",
                              }}
                            >
                              View Transcript
                            </summary>
                            <Box
                              padding="300"
                              background="bg-surface-secondary"
                              borderRadius="200"
                            >
                              <Text as="p" variant="bodySm">
                                {log.transcript}
                              </Text>
                            </Box>
                          </details>
                        )}
                      </BlockStack>
                    </Card>
                  ))}
                </BlockStack>
              )}
            </BlockStack>
          )}

          {/* Chats Tab */}
          {selected === 1 && (
            <BlockStack gap="400">
              {chatLogs.length === 0 ? (
                <Card>
                  <Banner tone="info">
                    <p>
                      No chats recorded yet. Enable chat widget to start
                      receiving messages.
                    </p>
                  </Banner>
                </Card>
              ) : (
                <BlockStack gap="300">
                  {chatLogs.map((log) => (
                    <Card key={log.id}>
                      <BlockStack gap="300">
                        <InlineStack align="space-between" blockAlign="start">
                          <InlineStack gap="200">
                            <Text as="p" variant="bodyMd">
                              {log.customerName || log.customerEmail || "Anonymous"}
                            </Text>
                            <Badge
                              tone={
                                log.status === "resolved"
                                  ? "success"
                                  : log.status === "active"
                                    ? "info"
                                    : undefined
                              }
                            >
                              {log.status}
                            </Badge>
                          </InlineStack>
                          <Text as="p" variant="bodySm" tone="subdued">
                            {formatDate(log.createdAt)}
                          </Text>
                        </InlineStack>

                        {log.customerEmail && (
                          <Text as="p" variant="bodySm" tone="subdued">
                            {log.customerEmail}
                          </Text>
                        )}

                        {log.summary && (
                          <Box
                            padding="300"
                            background="bg-surface-secondary"
                            borderRadius="200"
                          >
                            <Text as="p" variant="bodySm">
                              {log.summary}
                            </Text>
                          </Box>
                        )}

                        <details>
                          <summary
                            style={{
                              cursor: "pointer",
                              fontSize: "14px",
                              color: "#008060",
                            }}
                          >
                            View Conversation
                          </summary>
                          <Box
                            padding="300"
                            background="bg-surface-secondary"
                            borderRadius="200"
                          >
                            <Text as="p" variant="bodySm">
                              {typeof log.messages === "string"
                                ? `${JSON.parse(log.messages).length} messages`
                                : "No messages"}
                            </Text>
                          </Box>
                        </details>
                      </BlockStack>
                    </Card>
                  ))}
                </BlockStack>
              )}
            </BlockStack>
          )}
        </Tabs>
      </BlockStack>
    </Page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
