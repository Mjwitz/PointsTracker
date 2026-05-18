"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateBenefitUsage(data: {
  userId: string;
  cardBenefitId: string;
  periodIdentifier: string;
  amountUsed: number;
}) {
  if (data.amountUsed <= 0) {
    await prisma.userBenefitUsage.deleteMany({
      where: {
        userId: data.userId,
        cardBenefitId: data.cardBenefitId,
        periodIdentifier: data.periodIdentifier,
      },
    });
  } else {
    await prisma.userBenefitUsage.upsert({
      where: {
        userId_cardBenefitId_periodIdentifier: {
          userId: data.userId,
          cardBenefitId: data.cardBenefitId,
          periodIdentifier: data.periodIdentifier,
        },
      },
      update: {
        amountUsed: data.amountUsed,
      },
      create: {
        userId: data.userId,
        cardBenefitId: data.cardBenefitId,
        periodIdentifier: data.periodIdentifier,
        amountUsed: data.amountUsed,
      },
    });
  }
  revalidatePath("/cards");
  revalidatePath("/");
  return { success: true };
}

export async function getUserBenefitUsages(userId: string) {
  return await prisma.userBenefitUsage.findMany({
    where: { userId },
  });
}
