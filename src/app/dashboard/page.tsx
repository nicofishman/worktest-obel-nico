import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { FolderKanban, PlusIcon, Receipt, Tag, Users } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();

  const isProjectManager = session?.user.role === "PROJECT_MANAGER";

  const [projects, expenses, staff, categories] = await Promise.all([
    prisma.project.findMany(),
    prisma.expense.findMany({
      where: isProjectManager
        ? {}
        : {
            status: "SUBMITTED",
          },
    }),
    isProjectManager ? prisma.staff.findMany() : Promise.resolve([]),
    isProjectManager ? prisma.category.findMany() : Promise.resolve([]),
  ]);

  const stats = [
    {
      title: "Proyectos",
      value: projects.length,
      icon: FolderKanban,
      description: "Proyectos activos",
      show: true,
    },
    {
      title: isProjectManager ? "Gastos" : "Pendientes",
      value: expenses.length,
      icon: Receipt,
      description: isProjectManager
        ? "Gastos registrados"
        : "Gastos por aprobar",
      show: true,
    },
    {
      title: "Staff",
      value: staff.length,
      icon: Users,
      description: "Miembros del equipo",
      show: isProjectManager,
    },
    {
      title: "Categorías",
      value: categories.length,
      icon: Tag,
      description: "Categorías de gastos",
      show: isProjectManager,
    },
  ];

  return (
    <div className="space-y-6 p-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats
          .filter((stat) => stat.show)
          .map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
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
            );
          })}
      </div>
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold tracking-tight">Proyectos</h2>
          <Button variant="outline" asChild>
            <Link
              href="/dashboard/projects/new"
              className="flex items-center gap-2 w-fit"
            >
              <PlusIcon className="h-4 w-4" />
              Agregar Proyecto
            </Link>
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <CardTitle>{project.name}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
