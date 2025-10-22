import { auth } from "@/server/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db/prisma";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CategoriesTable } from "@/components/categories/categories-table";
import { CreateCategoryDialog } from "@/components/categories/create-category-dialog";

export default async function CategoriesPage() {
  const session = await auth();
  const isProjectManager = session?.user.role === "PROJECT_MANAGER";
  const categories = await prisma.category.findMany({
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
          <h2 className="text-3xl font-bold tracking-tight">Categorías</h2>
          <p className="text-muted-foreground">
            Gestiona las categorías de gastos
          </p>
        </div>
        {isProjectManager && (
          <CreateCategoryDialog>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Categoría
            </Button>
          </CreateCategoryDialog>
        )}
      </div>

      <CategoriesTable
        categories={categories}
        isProjectManager={isProjectManager}
      />
    </div>
  );
}
