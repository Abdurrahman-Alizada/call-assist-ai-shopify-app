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
  Select,
  Divider,
  Badge,
  Tabs,
  TextField,
  Checkbox,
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

  if (action === "saveGeneral") {
    const timezone = formData.get("timezone") as string;
    const language = formData.get("language") as string;
    const dataRetentionDays = parseInt(
      formData.get("dataRetentionDays") as string,
      10,
    );

    await updateStoreSettings(session.shop, {
      timezone,
      language,
      dataRetentionDays,
    });

    return { success: true, message: "General settings saved successfully" };
  }

  if (action === "savePhone") {
    const phoneGreeting = formData.get("phoneGreeting") as string;
    const phoneEnabled = formData.get("phoneEnabled") === "true";

    await updateStoreSettings(session.shop, {
      phoneGreeting,
      phoneEnabled,
    });

    return { success: true, message: "Phone settings saved successfully" };
  }

  if (action === "saveChat") {
    const chatGreeting = formData.get("chatGreeting") as string;
    const chatEnabled = formData.get("chatEnabled") === "true";

    await updateStoreSettings(session.shop, {
      chatGreeting,
      chatEnabled,
    });

    return { success: true, message: "Chat settings saved successfully" };
  }

  if (action === "saveAI") {
    const brandTone = formData.get("brandTone") as string;
    const supportEmail = formData.get("supportEmail") as string;

    await updateStoreSettings(session.shop, {
      brandTone,
      supportEmail,
    });

    return { success: true, message: "AI configuration saved successfully" };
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

export default function Settings() {
  const { store, faqs } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const submit = useSubmit();

  const [selected, setSelected] = useState(0);

  // General Settings State
  const [timezone, setTimezone] = useState(store?.timezone || "UTC");
  const [language, setLanguage] = useState(store?.language || "en");
  const [dataRetentionDays, setDataRetentionDays] = useState(
    store?.dataRetentionDays?.toString() || "90",
  );

  // Phone Settings State
  const [phoneGreeting, setPhoneGreeting] = useState(
    store?.phoneGreeting ||
      "Thank you for calling. How can I help you today?",
  );
  const [phoneEnabled, setPhoneEnabled] = useState(
    store?.phoneEnabled || false,
  );

  // Chat Settings State
  const [chatGreeting, setChatGreeting] = useState(
    store?.chatGreeting || "Hi! 👋 How can I help you today?",
  );
  const [chatEnabled, setChatEnabled] = useState(store?.chatEnabled || false);
  const [widgetPosition, setWidgetPosition] = useState("bottom-right");

  // AI Settings State
  const [brandTone, setBrandTone] = useState(
    store?.brandTone || "Friendly and professional",
  );
  const [supportEmail, setSupportEmail] = useState(
    store?.supportEmail || "",
  );

  // FAQ Manager State
  const [showAddFAQ, setShowAddFAQ] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  const handleSaveGeneral = useCallback(() => {
    const formData = new FormData();
    formData.append("action", "saveGeneral");
    formData.append("timezone", timezone);
    formData.append("language", language);
    formData.append("dataRetentionDays", dataRetentionDays);
    submit(formData, { method: "POST" });
  }, [timezone, language, dataRetentionDays, submit]);

  const handleSavePhone = useCallback(() => {
    const formData = new FormData();
    formData.append("action", "savePhone");
    formData.append("phoneGreeting", phoneGreeting);
    formData.append("phoneEnabled", phoneEnabled.toString());
    submit(formData, { method: "POST" });
  }, [phoneGreeting, phoneEnabled, submit]);

  const handleSaveChat = useCallback(() => {
    const formData = new FormData();
    formData.append("action", "saveChat");
    formData.append("chatGreeting", chatGreeting);
    formData.append("chatEnabled", chatEnabled.toString());
    submit(formData, { method: "POST" });
  }, [chatGreeting, chatEnabled, submit]);

  const handleSaveAI = useCallback(() => {
    const formData = new FormData();
    formData.append("action", "saveAI");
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

  const timezones = [
    { value: "UTC", label: "UTC" },
    { value: "America/New_York", label: "Eastern Time (ET)" },
    { value: "America/Chicago", label: "Central Time (CT)" },
    { value: "America/Denver", label: "Mountain Time (MT)" },
    { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
    { value: "Europe/London", label: "London (GMT)" },
    { value: "Europe/Paris", label: "Paris (CET)" },
    { value: "Asia/Tokyo", label: "Tokyo (JST)" },
    { value: "Australia/Sydney", label: "Sydney (AEDT)" },
  ];

  const languages = [
    { value: "en", label: "English" },
    { value: "es", label: "Spanish" },
    { value: "fr", label: "French" },
    { value: "de", label: "German" },
    { value: "it", label: "Italian" },
    { value: "pt", label: "Portuguese" },
    { value: "ja", label: "Japanese" },
    { value: "zh", label: "Chinese" },
  ];

  const tabs = [
    {
      id: "general",
      content: "General",
      panelID: "general-panel",
    },
    {
      id: "phone",
      content: "Phone Assistant",
      panelID: "phone-panel",
    },
    {
      id: "chat",
      content: "Chat Widget",
      panelID: "chat-panel",
    },
    {
      id: "ai",
      content: "AI Configuration",
      panelID: "ai-panel",
    },
    {
      id: "faqs",
      content: "FAQ Manager",
      panelID: "faqs-panel",
    },
    {
      id: "account",
      content: "Account",
      panelID: "account-panel",
    },
  ];

  return (
    <Page title="Settings">
      <BlockStack gap="500">
        {actionData?.success && (
          <Banner tone="success" onDismiss={() => {}}>
            <p>{actionData.message}</p>
          </Banner>
        )}

        <Tabs tabs={tabs} selected={selected} onSelect={setSelected}>
          {/* General Settings Tab */}
          {selected === 0 && (
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    General Settings
                  </Text>

                  <Select
                    label="Timezone"
                    options={timezones}
                    value={timezone}
                    onChange={setTimezone}
                    helpText="Used for scheduling and reporting"
                  />

                  <Select
                    label="Language"
                    options={languages}
                    value={language}
                    onChange={setLanguage}
                    helpText="AI will respond in this language"
                  />
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Data & Privacy
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Manage how your data is stored and retained
                  </Text>

                  <Select
                    label="Data Retention"
                    options={[
                      { value: "30", label: "30 days" },
                      { value: "60", label: "60 days" },
                      { value: "90", label: "90 days" },
                      { value: "180", label: "180 days" },
                      { value: "365", label: "1 year" },
                    ]}
                    value={dataRetentionDays}
                    onChange={setDataRetentionDays}
                    helpText="How long to keep conversation logs and transcripts"
                  />

                  <Banner tone="info">
                    <p>
                      Conversation logs older than the retention period will be
                      automatically deleted. This cannot be undone.
                    </p>
                  </Banner>

                  <Box>
                    <Button onClick={handleSaveGeneral} variant="primary">
                      Save General Settings
                    </Button>
                  </Box>
                </BlockStack>
              </Card>
            </BlockStack>
          )}

          {/* Phone Assistant Tab */}
          {selected === 1 && (
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Phone Number
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Your assigned Twilio phone number for customer calls
                  </Text>
                  <Text as="p" variant="bodyMd">
                    {store?.phoneNumber ||
                      "Not configured - Please contact support"}
                  </Text>
                  <Banner tone="info">
                    <p>
                      To configure your phone number, please add your Twilio
                      credentials in the app settings and contact support.
                    </p>
                  </Banner>
                </BlockStack>
              </Card>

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

                  <Box>
                    <Button onClick={handleSavePhone} variant="primary">
                      Save Phone Settings
                    </Button>
                  </Box>
                </BlockStack>
              </Card>
            </BlockStack>
          )}

          {/* Chat Widget Tab */}
          {selected === 2 && (
            <BlockStack gap="400">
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

                  <Box>
                    <Button onClick={handleSaveChat} variant="primary">
                      Save Chat Settings
                    </Button>
                  </Box>
                </BlockStack>
              </Card>
            </BlockStack>
          )}

          {/* AI Configuration Tab */}
          {selected === 3 && (
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    AI Behavior
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Configure how the AI assistant communicates with customers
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
                    <Button onClick={handleSaveAI} variant="primary">
                      Save AI Configuration
                    </Button>
                  </Box>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    AI Features
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Core capabilities of your AI assistant
                  </Text>

                  <BlockStack gap="300">
                    <InlineStack align="space-between" blockAlign="center">
                      <BlockStack gap="100">
                        <Text as="p" variant="bodyMd">
                          Natural Language Understanding
                        </Text>
                        <Text as="p" variant="bodySm" tone="subdued">
                          Understands customer intent and context
                        </Text>
                      </BlockStack>
                      <Badge tone="success">Enabled</Badge>
                    </InlineStack>

                    <Divider />

                    <InlineStack align="space-between" blockAlign="center">
                      <BlockStack gap="100">
                        <Text as="p" variant="bodyMd">
                          Context Awareness
                        </Text>
                        <Text as="p" variant="bodySm" tone="subdued">
                          Remembers conversation history
                        </Text>
                      </BlockStack>
                      <Badge tone="success">Enabled</Badge>
                    </InlineStack>

                    <Divider />

                    <InlineStack align="space-between" blockAlign="center">
                      <BlockStack gap="100">
                        <Text as="p" variant="bodyMd">
                          Multi-language Support
                        </Text>
                        <Text as="p" variant="bodySm" tone="subdued">
                          Responds in customer's language
                        </Text>
                      </BlockStack>
                      <Badge tone="success">Enabled</Badge>
                    </InlineStack>
                  </BlockStack>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Knowledge Sources
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Where the AI gets information to answer questions
                  </Text>

                  <BlockStack gap="300">
                    <InlineStack align="space-between" blockAlign="center">
                      <Text as="p" variant="bodyMd">
                        Store Policies
                      </Text>
                      <Badge tone="success">Synced</Badge>
                    </InlineStack>

                    <Divider />

                    <InlineStack align="space-between" blockAlign="center">
                      <Text as="p" variant="bodyMd">
                        Product Catalog
                      </Text>
                      <Badge tone="success">Synced</Badge>
                    </InlineStack>

                    <Divider />

                    <InlineStack align="space-between" blockAlign="center">
                      <Text as="p" variant="bodyMd">
                        FAQ Database
                      </Text>
                      <Badge tone="success">Active</Badge>
                    </InlineStack>
                  </BlockStack>

                  <Banner tone="info">
                    <p>
                      Manage your FAQs and knowledge base content in the
                      Knowledge Base section.
                    </p>
                  </Banner>
                </BlockStack>
              </Card>
            </BlockStack>
          )}

          {/* FAQ Manager Tab */}
          {selected === 4 && (
            <BlockStack gap="400">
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
                      These policies are pulled from your Shopify admin. Update
                      them in Settings → Policies.
                    </p>
                  </Banner>
                </BlockStack>
              </Card>
            </BlockStack>
          )}

          {/* Account Tab */}
          {selected === 5 && (
            <BlockStack gap="400">
              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    Account Information
                  </Text>

                  <BlockStack gap="200">
                    <InlineStack align="space-between">
                      <Text as="p" variant="bodySm">
                        Store Domain
                      </Text>
                      <Text as="p" variant="bodyMd">
                        {store?.shopDomain}
                      </Text>
                    </InlineStack>

                    <InlineStack align="space-between">
                      <Text as="p" variant="bodySm">
                        Current Plan
                      </Text>
                      <Text as="p" variant="bodyMd">
                        {store?.plan?.toUpperCase() || "FREE"}
                      </Text>
                    </InlineStack>

                    <InlineStack align="space-between">
                      <Text as="p" variant="bodySm">
                        Account Created
                      </Text>
                      <Text as="p" variant="bodyMd">
                        {new Date(
                          store?.createdAt || new Date(),
                        ).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </Text>
                    </InlineStack>
                  </BlockStack>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="400">
                  <Text as="h2" variant="headingMd">
                    API Integrations
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    External service connections
                  </Text>

                  <BlockStack gap="300">
                    <InlineStack align="space-between" blockAlign="center">
                      <BlockStack gap="100">
                        <Text as="p" variant="bodyMd">
                          Twilio
                        </Text>
                        <Text as="p" variant="bodySm" tone="subdued">
                          Phone call service
                        </Text>
                      </BlockStack>
                      <Badge tone={store?.phoneNumber ? "success" : undefined}>
                        {store?.phoneNumber ? "Connected" : "Not configured"}
                      </Badge>
                    </InlineStack>

                    <Divider />

                    <InlineStack align="space-between" blockAlign="center">
                      <BlockStack gap="100">
                        <Text as="p" variant="bodyMd">
                          OpenAI
                        </Text>
                        <Text as="p" variant="bodySm" tone="subdued">
                          AI conversation engine
                        </Text>
                      </BlockStack>
                      <Badge tone="success">Connected</Badge>
                    </InlineStack>

                    <Divider />

                    <InlineStack align="space-between" blockAlign="center">
                      <BlockStack gap="100">
                        <Text as="p" variant="bodyMd">
                          ElevenLabs
                        </Text>
                        <Text as="p" variant="bodySm" tone="subdued">
                          Text-to-speech (optional)
                        </Text>
                      </BlockStack>
                      <Badge>Not configured</Badge>
                    </InlineStack>
                  </BlockStack>

                  <Banner tone="info">
                    <p>
                      API credentials are configured in your environment
                      variables. Contact support for assistance.
                    </p>
                  </Banner>
                </BlockStack>
              </Card>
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
