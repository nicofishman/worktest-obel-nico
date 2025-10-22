import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ProjectBasicInfo } from "@/components/projects/project-basic-info";
import { ProjectLocation } from "@/components/projects/project-location";
import { ProjectExpenseStats } from "@/components/projects/project-expense-stats";
import { ProjectExpensesList } from "@/components/projects/project-expenses-list";
import { es } from "date-fns/locale";

interface ProjectDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const session = await auth();
  const isProjectManager = session?.user.role === "PROJECT_MANAGER";

  const project = await prisma.project.findUnique({
    where: { id: (await params).id },
    include: {
      expenses: {
        include: {
          category: true,
          attachments: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
          <p className="text-muted-foreground">{project.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/projects">← Volver</Link>
          </Button>
          {isProjectManager && (
            <Button asChild>
              <Link href={`/dashboard/projects/${project.id}/edit`}>
                Editar
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Información básica */}
      <ProjectBasicInfo project={project} />

      {/* Ubicación */}
      <ProjectLocation project={project} />

      {/* Estadísticas de gastos */}
      <ProjectExpenseStats project={project} />

      {/* Lista de gastos */}
      <ProjectExpensesList
        project={project}
        isProjectManager={isProjectManager}
      />
    </div>
  );
}
