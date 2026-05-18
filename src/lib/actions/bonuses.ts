"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createTransferBonus(data: {
  rewardProgramId: string;
  transferPartnerId: string;
  bonusPercentage: number;
  expirationDate: Date;
}) {
  const bonus = await prisma.transferBonus.create({
    data: {
      ...data,
      isActive: true,
    },
  });
  revalidatePath(`/admin/partners/${data.transferPartnerId}`);
  revalidatePath("/transfer-partners");
  return bonus;
}
