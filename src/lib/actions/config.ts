"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getConfig(key: string) {
  const config = await prisma.appConfig.findUnique({
    where: { key },
  });
  return config?.value || null;
}

export async function setConfig(key: string, value: string) {
  await prisma.appConfig.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
  revalidatePath("/admin");
  revalidatePath("/flights");
}
