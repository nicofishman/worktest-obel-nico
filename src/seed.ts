import "dotenv/config";
import { prisma } from "@/server/db/prisma";
import { hash } from "bcrypt";

async function main() {
  const password = await hash("123456", 10);
  const name = "Admin";
  const email = "admin@example.com";

  const pm = await prisma.user.findFirst({
    where: {
      email: email,
    },
  });

  if (!pm) {
    await prisma.user.create({
      data: {
        name: name,
        email: email,
        password: password,
        role: "PROJECT_MANAGER",
      },
    });
  }

  const manager = await prisma.user.findFirst({
    where: {
      email: "manager@example.com",
    },
  });

  if (!manager) {
    await prisma.user.create({
      data: {
        name: "Manager",
        email: "manager@example.com",
        password: password,
        role: "MANAGER",
      },
    });
  }

  const category = await prisma.category.findFirst({
    where: {
      name: "Staff",
    },
  });

  if (!category) {
    await prisma.category.create({
      data: {
        name: "Staff",
        isSystem: true,
      },
    });
  }
}

main().catch(console.error);
