import { Topbar } from "@/components/ui/topbar";
import { auth } from "@/server/auth/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />
      <main className="flex-1 p-4">{children}</main>
    </div>
  );
}
