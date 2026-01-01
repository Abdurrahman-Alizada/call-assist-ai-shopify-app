import prisma from "../db.server";

export interface CallLogInput {
  callerNumber: string;
  duration: number;
  transcript: string;
  summary?: string;
  status: "completed" | "missed" | "voicemail";
}

export interface ChatLogInput {
  customerEmail?: string;
  customerName?: string;
  messages: Array<{ role: string; content: string; timestamp: string }>;
  summary?: string;
  status?: "active" | "resolved" | "archived";
}

/**
 * Get call logs for a store
 */
export async function getCallLogs(shopDomain: string, limit = 50) {
  const store = await prisma.store.findUnique({
    where: { shopDomain },
  });

  if (!store) return [];

  return await prisma.callLog.findMany({
    where: { storeId: store.id },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

/**
 * Get chat logs for a store
 */
export async function getChatLogs(shopDomain: string, limit = 50) {
  const store = await prisma.store.findUnique({
    where: { shopDomain },
  });

  if (!store) return [];

  return await prisma.chatLog.findMany({
    where: { storeId: store.id },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

/**
 * Create a call log
 */
export async function createCallLog(shopDomain: string, logData: CallLogInput) {
  const store = await prisma.store.findUnique({
    where: { shopDomain },
  });

  if (!store) throw new Error("Store not found");

  return await prisma.callLog.create({
    data: {
      storeId: store.id,
      ...logData,
    },
  });
}

/**
 * Create a chat log
 */
export async function createChatLog(shopDomain: string, logData: ChatLogInput) {
  const store = await prisma.store.findUnique({
    where: { shopDomain },
  });

  if (!store) throw new Error("Store not found");

  return await prisma.chatLog.create({
    data: {
      storeId: store.id,
      customerEmail: logData.customerEmail,
      customerName: logData.customerName,
      messages: JSON.stringify(logData.messages),
      summary: logData.summary,
      status: logData.status || "active",
    },
  });
}

/**
 * Get a single call log by ID
 */
export async function getCallLog(logId: string) {
  return await prisma.callLog.findUnique({
    where: { id: logId },
  });
}

/**
 * Get a single chat log by ID
 */
export async function getChatLog(logId: string) {
  const log = await prisma.chatLog.findUnique({
    where: { id: logId },
  });

  if (log) {
    return {
      ...log,
      messages: JSON.parse(log.messages),
    };
  }

  return null;
}

/**
 * Update chat log status
 */
export async function updateChatLogStatus(
  logId: string,
  status: "active" | "resolved" | "archived",
) {
  return await prisma.chatLog.update({
    where: { id: logId },
    data: { status },
  });
}
