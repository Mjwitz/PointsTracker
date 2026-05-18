import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const cards = await prisma.creditCard.findMany({
    select: { name: true, bank: true }
  });
  console.log("CARDS_IN_DB:");
  console.log(JSON.stringify(cards, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
