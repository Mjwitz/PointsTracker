import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const programs = await prisma.rewardProgram.findMany({
    select: { id: true, name: true }
  });
  console.log("PROGRAMS_IN_DB:");
  console.log(JSON.stringify(programs, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
