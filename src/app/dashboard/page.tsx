import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, Receipt, Users, Tag } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  const isProjectManager = session?.user.role === "PROJECT_MANAGER";

  const [projectsCount, expensesCount, staffCount, categoriesCount] =
    await Promise.all([
      prisma.project.count(),
      prisma.expense.count({
        where: isProjectManager
          ? {}
          : {
              status: "SUBMITTED",
            },
      }),
      isProjectManager ? prisma.staff.count() : Promise.resolve(0),
      isProjectManager ? prisma.category.count() : Promise.resolve(0),
    ]);

  const stats = [
    {
      title: "Proyectos",
      value: projectsCount,
      icon: FolderKanban,
      description: "Proyectos activos",
      show: true,
      href: "/dashboard/projects",
    },
    {
      title: isProjectManager ? "Gastos" : "Pendientes",
      value: expensesCount,
      icon: Receipt,
      description: isProjectManager
        ? "Gastos registrados"
        : "Gastos por aprobar",
      show: true,
      href: "/dashboard/expenses",
    },
    {
      title: "Staff",
      value: staffCount,
      icon: Users,
      description: "Miembros del equipo",
      show: isProjectManager,
      href: "/dashboard/staff",
    },
    {
      title: "Categorías",
      value: categoriesCount,
      icon: Tag,
      description: "Categorías de gastos",
      show: isProjectManager,
      href: "/dashboard/categories",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats
          .filter((stat) => stat.show)
          .map((stat) => {
            const Icon = stat.icon;
            return (
              <Link key={stat.title} href={stat.href}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {stat.title}
                    </CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground">
                      {stat.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
      </div>
    </div>
  );
}
