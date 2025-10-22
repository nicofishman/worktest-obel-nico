import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { redirect, notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ProjectForm } from "@/components/projects/project-form";
import { ArrowLeft } from "lucide-react";

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({
  params,
}: EditProjectPageProps) {
  const session = await auth();

  if (!session?.user || session.user.role !== "PROJECT_MANAGER") {
    redirect("/dashboard");
  }

  // Obtener el proyecto a editar
  const project = await prisma.project.findUnique({
    where: { id: (await params).id },
  });

  if (!project) {
    notFound();
  }

  // Preparar los datos para el formulario
  const initialData = {
    id: project.id,
    name: project.name,
    description: project.description,
    startingDate: project.startingDate,
    endingDate: project.endingDate,
    estimatedBudget: project.estimatedBudget,
    countries: project.countries || [],
    continent: project.continent || "",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editar Proyecto</h1>
          <p className="text-muted-foreground">
            Modifica la información del proyecto
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/dashboard/projects/${project.id}`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al Proyecto
          </Link>
        </Button>
      </div>

      {/* Formulario */}
      <ProjectForm initialData={initialData} />
    </div>
  );
}
