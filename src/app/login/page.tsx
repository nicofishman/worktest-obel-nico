import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth, signIn } from "@/server/auth/auth";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

export default async function Login() {
  const session = await auth();

  if (session) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans text-black">
      <div className="border border-zinc-200 rounded-lg p-8">
        <h1 className="text-2xl font-bold">Inicio de Sesión</h1>

        <form
          className="flex flex-col gap-4"
          action={async (formData) => {
            "use server";
            try {
              await signIn("credentials", formData);
            } catch (error) {
              if (error instanceof AuthError) {
                return redirect(`/login?error=${error.type}`);
              }
              throw error;
            }
          }}
        >
          <Label htmlFor="email">Email</Label>
          <Input name="email" id="email" />
          <Label htmlFor="password">Password</Label>
          <Input name="password" type="password" id="password" />
          <Button type="submit">Sign In</Button>
        </form>
      </div>
    </div>
  );
}
