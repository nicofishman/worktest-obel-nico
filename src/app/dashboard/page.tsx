import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/server/auth/auth";

export default async function DashboardPage() {
  const session = await auth();
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Bienvenido, {session?.user.name || session?.user.email}
        </p>
      </div>
    </div>
  );
}
