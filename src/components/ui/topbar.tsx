import { auth, signOut } from "@/server/auth/auth";
import { Button } from "./button";
import { LogOutIcon } from "lucide-react";
import Link from "next/link";

export async function Topbar() {
  const session = await auth();
  return (
    <div className="flex justify-between items-center bg-slate-700 text-white p-4">
      <Link href="/dashboard">
        <p className="text-2xl font-bold">WorkTest</p>
      </Link>
      <div className="flex items-center gap-2">
        <p className="text-sm font-semibold">
          {session?.user.name || session?.user.email} (
          <i>{session?.user.role})</i>
        </p>
        <form
          action={async (formData) => {
            "use server";
            await signOut();
          }}
        >
          <Button type="submit" variant="ghost" size="icon">
            <LogOutIcon className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
