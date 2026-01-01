import { useCallback } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useLoaderData, useSubmit } from "react-router";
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
  Grid,
  Banner,
  Badge,
  ProgressBar,
} from "@shopify/polaris";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const store = await getOrCreateStore(session.shop);

  return { store };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const plan = formData.get("plan") as string;

  await updateStoreSettings(session.shop, {
    plan,
    minutesIncluded:
      plan === "pro" ? 500 : plan === "business" ? 2000 : 100,
  });

  return { success: true, message: `Upgraded to ${plan} plan` };
};

export default function Billing() {
  const { store } = useLoaderData<typeof loader>();
  const submit = useSubmit();

  const plans = [
    {
      name: "free",
      displayName: "Free",
      price: "$0",
      minutes: 100,
      features: [
        "100 minutes/month",
        "Basic phone support",
        "Basic chat widget",
        "Email summaries",
        "5 FAQs",
      ],
    },
    {
      name: "pro",
      displayName: "Pro",
      price: "$29",
      minutes: 500,
      features: [
        "500 minutes/month",
        "Advanced phone support",
        "Advanced chat widget",
        "Email summaries",
        "Unlimited FAQs",
        "Priority support",
      ],
      recommended: true,
    },
    {
      name: "business",
      displayName: "Business",
      price: "$99",
      minutes: 2000,
      features: [
        "2000 minutes/month",
        "All Pro features",
        "Advanced analytics",
        "Custom voice options",
        "Dedicated support",
        "API access",
      ],
    },
  ];

  const currentPlan = store?.plan || "free";
  const usagePercentage =
    ((store?.minutesUsed || 0) / (store?.minutesIncluded || 100)) * 100;

  const handleUpgrade = (planName: string) => {
    const formData = new FormData();
    formData.append("plan", planName);
    submit(formData, { method: "POST" });
  };

  return (
    <Page title="Billing & Plans">
      <BlockStack gap="500">
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Current Usage
            </Text>

            <Grid>
              <Grid.Cell columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
                <BlockStack gap="200">
                  <Text as="p" variant="bodySm" tone="subdued">
                    Current Plan
                  </Text>
                  <Text as="p" variant="heading2xl">
                    {plans.find((p) => p.name === currentPlan)?.displayName ||
                      "Free"}
                  </Text>
                </BlockStack>
              </Grid.Cell>

              <Grid.Cell columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
                <BlockStack gap="200">
                  <Text as="p" variant="bodySm" tone="subdued">
                    Minutes Used
                  </Text>
                  <Text as="p" variant="heading2xl">
                    {store?.minutesUsed || 0} / {store?.minutesIncluded || 100}
                  </Text>
                </BlockStack>
              </Grid.Cell>

              <Grid.Cell columnSpan={{ xs: 6, sm: 4, md: 4, lg: 4, xl: 4 }}>
                <BlockStack gap="200">
                  <Text as="p" variant="bodySm" tone="subdued">
                    Renewal Date
                  </Text>
                  <Text as="p" variant="headingMd">
                    {new Date(
                      new Date().setMonth(new Date().getMonth() + 1),
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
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

        <Grid>
          {plans.map((plan) => (
            <Grid.Cell
              key={plan.name}
              columnSpan={{ xs: 6, sm: 6, md: 4, lg: 4, xl: 4 }}
            >
              <Card>
                <BlockStack gap="400">
                  {plan.recommended && (
                    <Badge tone="success">Recommended</Badge>
                  )}
                  {currentPlan === plan.name && (
                    <Badge tone="info">Current Plan</Badge>
                  )}

                  <Text as="h2" variant="headingMd">
                    {plan.displayName}
                  </Text>

                  <InlineStack gap="100" blockAlign="baseline">
                    <Text as="p" variant="heading2xl">
                      {plan.price}
                    </Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      /month
                    </Text>
                  </InlineStack>

                  <BlockStack gap="200">
                    {plan.features.map((feature, idx) => (
                      <InlineStack key={idx} gap="200">
                        <Text as="p" variant="bodySm">
                          ✓ {feature}
                        </Text>
                      </InlineStack>
                    ))}
                  </BlockStack>

                  <Button
                    variant={plan.recommended ? "primary" : "secondary"}
                    onClick={() => handleUpgrade(plan.name)}
                    disabled={currentPlan === plan.name}
                  >
                    {currentPlan === plan.name ? "Current Plan" : "Upgrade"}
                  </Button>
                </BlockStack>
              </Card>
            </Grid.Cell>
          ))}
        </Grid>
      </BlockStack>
    </Page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
