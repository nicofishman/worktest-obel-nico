import NextAuth from "next-auth";
import { prisma } from "@/server/db/prisma";
import { compare } from "bcrypt";
import { UserRole } from "@/prisma/client";
import { userSchema } from "../schemas/user";

const credentialsSchema = userSchema.pick({
  email: true,
  password: true,
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    {
      type: "credentials",
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: {
          label: "Username",
          type: "text",
          placeholder: "Nombre de usuario",
        },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const { email, password } = credentialsSchema.parse(credentials);
        const user = await prisma.user.findFirst({
          where: {
            email: email,
          },
        });

        console.log(user);

        if (!user) throw new Error("Usuario no encontrado");
        if (!(await compare(password as string, user.password)))
          throw new Error("Contraseña incorrecta");

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          emailVerified: user.emailVerified,
          image: user.image,
        };
      },
    },
  ],
  callbacks: {
    async session({ session, token, user }) {
      if (user) {
        session.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          emailVerified: user.emailVerified,
          role: user.role,
          image: user.image,
        };
      } else {
        session.user = {
          id: token.sub as string,
          name: token.name as string,
          email: token.email as string,
          emailVerified: token.emailVerified as Date | null,
          role: token.role as UserRole,
        };
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.role = user.role;
      }
      return token;
    },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
});
