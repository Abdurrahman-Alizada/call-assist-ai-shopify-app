import prisma from "../db.server";

export interface StoreSettings {
  phoneEnabled?: boolean;
  chatEnabled?: boolean;
  phoneNumber?: string;
  phoneGreeting?: string;
  chatGreeting?: string;
  brandTone?: string;
  supportEmail?: string;
  timezone?: string;
  language?: string;
  dataRetentionDays?: number;
  plan?: string;
  minutesIncluded?: number;
}

/**
 * Get or create store by shop domain
 */
export async function getOrCreateStore(shopDomain: string) {
  let store = await prisma.store.findUnique({
    where: { shopDomain },
  });

  if (!store) {
    store = await prisma.store.create({
      data: {
        shopDomain,
        plan: "free",
        minutesUsed: 0,
        minutesIncluded: 100,
        phoneEnabled: false,
        chatEnabled: false,
      },
    });
  }

  return store;
}

/**
 * Get store by shop domain
 */
export async function getStore(shopDomain: string) {
  return await prisma.store.findUnique({
    where: { shopDomain },
  });
}

/**
 * Update store settings (creates store if it doesn't exist)
 */
export async function updateStoreSettings(
  shopDomain: string,
  settings: StoreSettings,
) {
  // Ensure store exists first
  await getOrCreateStore(shopDomain);

  return await prisma.store.update({
    where: { shopDomain },
    data: settings,
  });
}

/**
 * Get store usage statistics
 */
export async function getStoreUsage(shopDomain: string) {
  // Ensure store exists
  const store = await getOrCreateStore(shopDomain);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [callsToday, chatsToday, missedCalls] = await Promise.all([
    prisma.callLog.count({
      where: {
        storeId: store.id,
        createdAt: { gte: today },
        status: { in: ["completed", "voicemail"] },
      },
    }),
    prisma.chatLog.count({
      where: {
        storeId: store.id,
        createdAt: { gte: today },
      },
    }),
    prisma.callLog.count({
      where: {
        storeId: store.id,
        status: "missed",
      },
    }),
  ]);

  return {
    ...store,
    callsToday,
    chatsToday,
    missedCalls,
    usagePercentage: (store.minutesUsed / store.minutesIncluded) * 100,
  };
}

/**
 * Increment minutes used
 */
export async function incrementMinutesUsed(shopDomain: string, minutes: number) {
  // Ensure store exists
  await getOrCreateStore(shopDomain);

  return await prisma.store.update({
    where: { shopDomain },
    data: {
      minutesUsed: {
        increment: minutes,
      },
    },
  });
}
