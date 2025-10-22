import { UserRole } from "../../../generated/prisma/enums";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string | null;
      email: string;
      role: UserRole;
      emailVerified: Date | null;
      image: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    name: string | null;
    email: string;
    role: UserRole;
    emailVerified: Date | null;
    image: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    name: string | null;
    email: string;
    role: UserRole;
    emailVerified: Date | null;
    image: string | null;
  }
}
