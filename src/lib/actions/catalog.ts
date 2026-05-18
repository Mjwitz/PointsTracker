"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Reward Programs
export async function getRewardPrograms() {
  return await prisma.rewardProgram.findMany({
    orderBy: { name: "asc" },
  });
}

export async function createRewardProgram(data: { name: string; pointValuation: number }) {
  const program = await prisma.rewardProgram.create({
    data,
  });
  revalidatePath("/admin");
  return program;
}

export async function updateRewardProgram(id: string, data: { name: string; pointValuation: number }) {
  const program = await prisma.rewardProgram.update({
    where: { id },
    data,
  });
  revalidatePath("/admin");
  return program;
}

export async function deleteRewardProgram(id: string) {
  const program = await prisma.rewardProgram.delete({
    where: { id },
  });
  revalidatePath("/admin");
  return program;
}

// Credit Cards
export async function getCreditCards() {
  return await prisma.creditCard.findMany({
    include: { rewardProgram: true, benefits: true, earningRates: true },
    orderBy: { name: "asc" },
  });
}

export async function getCreditCard(id: string) {
  return await prisma.creditCard.findUnique({
    where: { id },
    include: { rewardProgram: true, benefits: true, earningRates: true },
  });
}

export async function createCreditCard(data: {
  name: string;
  bank: string;
  annualFee: number;
  rewardProgramId: string;
}) {
  const card = await prisma.creditCard.create({
    data,
  });
  revalidatePath("/admin");
  return card;
}

export async function updateCreditCard(id: string, data: {
  name: string;
  bank: string;
  annualFee: number;
  rewardProgramId: string;
}) {
  const card = await prisma.creditCard.update({
    where: { id },
    data,
  });
  revalidatePath("/admin");
  revalidatePath(`/admin/cards/${id}/benefits`);
  return card;
}

export async function deleteCreditCard(id: string) {
  const card = await prisma.creditCard.delete({
    where: { id },
  });
  revalidatePath("/admin");
  return card;
}

// Benefits
export async function addCardBenefit(data: {
  creditCardId: string;
  name: string;
  value: number;
  frequency: "MONTHLY" | "QUARTERLY" | "YEARLY" | "BI_YEARLY" | "EVERY_4_YEARS" | "ONE_TIME";
  description?: string;
}) {
  const benefit = await prisma.cardBenefit.create({
    data: {
      ...data,
      frequency: data.frequency as any // Type cast for Prisma enum
    },
  });
  revalidatePath(`/admin/cards/${data.creditCardId}/benefits`);
  revalidatePath("/admin");
  return benefit;
}

export async function updateCardBenefit(id: string, data: {
  name: string;
  value: number;
  frequency: "MONTHLY" | "QUARTERLY" | "YEARLY" | "BI_YEARLY" | "EVERY_4_YEARS" | "ONE_TIME";
  description?: string;
}) {
  const benefit = await prisma.cardBenefit.update({
    where: { id },
    data: {
      ...data,
      frequency: data.frequency as any
    },
  });
  revalidatePath(`/admin/cards/${benefit.creditCardId}/benefits`);
  revalidatePath("/admin");
  return benefit;
}

export async function deleteCardBenefit(id: string) {
  const benefit = await prisma.cardBenefit.delete({
    where: { id },
  });
  revalidatePath(`/admin/cards/${benefit.creditCardId}/benefits`);
  revalidatePath("/admin");
  return benefit;
}

// Transfer Partners
export async function getTransferPartners() {
  return await prisma.transferPartner.findMany({
    orderBy: { name: "asc" },
  });
}

export async function createTransferPartner(data: { name: string; type: string; logoUrl?: string }) {
  const partner = await prisma.transferPartner.create({
    data,
  });
  revalidatePath("/admin");
  return partner;
}

// Transfer Rules
export async function createTransferRule(data: {
  rewardProgramId: string;
  transferPartnerId: string;
  ratio: number;
}) {
  const rule = await prisma.programTransferRule.create({
    data,
  });
  revalidatePath("/admin");
  revalidatePath(`/admin/partners/${data.transferPartnerId}`);
  return rule;
}

export async function deleteTransferRule(id: string) {
  const rule = await prisma.programTransferRule.delete({
    where: { id },
  });
  revalidatePath(`/admin/partners/${rule.transferPartnerId}`);
  revalidatePath("/transfer-partners");
  return rule;
}

export async function deleteTransferBonus(id: string) {
  const bonus = await prisma.transferBonus.delete({
    where: { id },
  });
  revalidatePath(`/admin/partners/${bonus.transferPartnerId}`);
  revalidatePath("/transfer-partners");
  return bonus;
}

// User Actions
export async function addUserCard(userId: string, creditCardId: string, openedDate?: Date) {
  const userCard = await prisma.userCard.create({
    data: { 
      userId, 
      creditCardId,
      openedDate: openedDate || new Date()
    },
  });
  revalidatePath("/cards");
  return userCard;
}

export async function updateUserCard(id: string, data: { openedDate: Date }) {
  const userCard = await prisma.userCard.update({
    where: { id },
    data,
  });
  revalidatePath("/cards");
  return userCard;
}

export async function removeUserCard(id: string) {
  const userCard = await prisma.userCard.delete({
    where: { id },
  });
  revalidatePath("/cards");
  return userCard;
}

export async function getUserCards(userId: string) {
  return await prisma.userCard.findMany({
    where: { userId },
    include: {
      creditCard: {
        include: {
          rewardProgram: true,
          benefits: true,
          earningRates: true,
        },
      },
    },
  });
}

export async function updateUserPointBalance(userId: string, rewardProgramId: string, balance: number) {
  const userBalance = await prisma.userPointBalance.upsert({
    where: {
      userId_rewardProgramId: { userId, rewardProgramId },
    },
    update: { balance },
    create: { userId, rewardProgramId, balance },
  });
  revalidatePath("/rewards");
  revalidatePath("/transfer-partners");
  revalidatePath("/");
  return userBalance;
}

export async function getUserPointBalances(userId: string) {
  return await prisma.userPointBalance.findMany({
    where: { userId },
    include: { rewardProgram: true },
  });
}

// Transfer Rules & Partners (Extended)
export async function getProgramTransferRules() {
  return await prisma.programTransferRule.findMany({
    include: {
      rewardProgram: true,
      transferPartner: true,
    },
  });
}
