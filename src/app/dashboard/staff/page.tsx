import { auth } from "@/server/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db/prisma";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { StaffTable } from "@/components/staff/staff-table";
import { CreateStaffDialog } from "@/components/staff/create-staff-dialog";

export default async function StaffPage() {
  const session = await auth();

  const isProjectManager = session?.user.role === "PROJECT_MANAGER";

  const staff = await prisma.staff.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Staff</h2>
          <p className="text-muted-foreground">
            Gestiona los miembros del equipo
          </p>
        </div>
        {isProjectManager && (
          <CreateStaffDialog>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Staff
            </Button>
          </CreateStaffDialog>
        )}
      </div>

      <StaffTable staff={staff} isProjectManager={isProjectManager} />
    </div>
  );
}
