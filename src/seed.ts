import "dotenv/config";
import { prisma } from "@/server/db/prisma";
import { hash } from "bcrypt";

async function main() {
  const password = await hash("123456", 10);

  const result = await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@example.com",
      password,
      role: "PROJECT_MANAGER",
    },
  });

  console.log(result);
}

main().catch(console.error);
