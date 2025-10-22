"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { DeleteStaffDialog } from "./delete-staff-dialog";
import { EditStaffDialog } from "./edit-staff-dialog";
import { Staff } from "@/prisma/client";

interface StaffTableProps {
  staff: Staff[];
  isProjectManager: boolean;
}

export function StaffTable({ staff, isProjectManager }: StaffTableProps) {
  const [deleteStaffId, setDeleteStaffId] = useState<string | null>(null);
  const [editStaff, setEditStaff] = useState<Staff | null>(null);

  if (staff.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <p className="text-muted-foreground">No hay staff registrado</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>DNI</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>CBU</TableHead>
              {isProjectManager && (
                <TableHead className="text-right">Acciones</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {staff.map((member) => (
              <TableRow key={member.id}>
                <TableCell>
                  <p className="font-medium">{member.name}</p>
                </TableCell>
                <TableCell>
                  <p className="text-sm text-muted-foreground">{member.dni}</p>
                </TableCell>
                <TableCell>
                  <p className="text-sm text-muted-foreground">
                    {member.email}
                  </p>
                </TableCell>
                <TableCell>
                  <p className="text-sm font-mono text-muted-foreground">
                    {member.cbu}
                  </p>
                </TableCell>
                {isProjectManager && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditStaff(member)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteStaffId(member.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <DeleteStaffDialog
        staffId={deleteStaffId}
        open={!!deleteStaffId}
        onOpenChange={(open) => !open && setDeleteStaffId(null)}
      />

      <EditStaffDialog
        staff={editStaff}
        open={!!editStaff}
        onOpenChange={(open) => !open && setEditStaff(null)}
      />
    </>
  );
}
