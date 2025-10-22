import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { ProjectsTable } from "@/components/projects/projects-table";

export default async function ProjectsPage() {
  const session = await auth();
  const isProjectManager = session?.user.role === "PROJECT_MANAGER";

  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { expenses: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Proyectos</h2>
          <p className="text-muted-foreground">
            Gestiona los proyectos y tours
          </p>
        </div>
        {isProjectManager && (
          <Button asChild>
            <Link href="/dashboard/projects/new">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Proyecto
            </Link>
          </Button>
        )}
      </div>

      <ProjectsTable projects={projects} isProjectManager={isProjectManager} />
    </div>
  );
}
