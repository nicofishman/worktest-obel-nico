import { auth } from "@/server/auth/auth";
import { redirect } from "next/navigation";
import { ProjectForm } from "@/components/projects/project-form";

export default async function NewProjectPage() {
  const session = await auth();

  if (session?.user.role !== "PROJECT_MANAGER") {
    redirect("/dashboard");
  }

  return (
    <div className="max-w-2xl space-y-6 mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Nuevo Proyecto</h2>
        <p className="text-muted-foreground">Crea un nuevo proyecto o tour</p>
      </div>

      <ProjectForm />
    </div>
  );
}
