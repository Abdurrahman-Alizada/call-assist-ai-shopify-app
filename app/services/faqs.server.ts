import prisma from "../db.server";

export interface FAQInput {
  question: string;
  answer: string;
  enabled?: boolean;
  order?: number;
}

/**
 * Get all FAQs for a store
 */
export async function getFAQs(shopDomain: string) {
  const store = await prisma.store.findUnique({
    where: { shopDomain },
    include: {
      faqs: {
        orderBy: { order: "asc" },
      },
    },
  });

  return store?.faqs || [];
}

/**
 * Create a new FAQ
 */
export async function createFAQ(shopDomain: string, faqData: FAQInput) {
  const store = await prisma.store.findUnique({
    where: { shopDomain },
  });

  if (!store) throw new Error("Store not found");

  return await prisma.fAQ.create({
    data: {
      storeId: store.id,
      ...faqData,
    },
  });
}

/**
 * Update an FAQ
 */
export async function updateFAQ(faqId: string, faqData: Partial<FAQInput>) {
  return await prisma.fAQ.update({
    where: { id: faqId },
    data: faqData,
  });
}

/**
 * Delete an FAQ
 */
export async function deleteFAQ(faqId: string) {
  return await prisma.fAQ.delete({
    where: { id: faqId },
  });
}

/**
 * Reorder FAQs
 */
export async function reorderFAQs(faqIds: string[]) {
  const updates = faqIds.map((id, index) =>
    prisma.fAQ.update({
      where: { id },
      data: { order: index },
    }),
  );

  return await prisma.$transaction(updates);
}
