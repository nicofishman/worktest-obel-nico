"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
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
import { Eye, Pencil, Trash2 } from "lucide-react";
import { DeleteProjectDialog } from "./delete-project-dialog";

interface Project {
  id: string;
  name: string;
  description: string;
  startingDate: Date;
  endingDate: Date;
  estimatedBudget: number;
  countries: string[];
  continent: string | null;
  _count: {
    expenses: number;
  };
}

interface ProjectsTableProps {
  projects: Project[];
  isProjectManager: boolean;
}

export function ProjectsTable({
  projects,
  isProjectManager,
}: ProjectsTableProps) {
  const [deleteProjectId, setDeleteProjectId] = useState<string | null>(null);

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <p className="text-muted-foreground">No hay proyectos registrados</p>
        {isProjectManager && (
          <Button asChild className="mt-4">
            <Link href="/dashboard/projects/new">Crear primer proyecto</Link>
          </Button>
        )}
      </div>
    );
  }

  const currencyFormatter = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "USD",
  });

  return (
    <>
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Países</TableHead>
              <TableHead>Fechas</TableHead>
              <TableHead>Presupuesto</TableHead>
              <TableHead>Gastos</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => (
              <TableRow
                key={project.id}
                className="cursor-pointer hover:bg-muted/50"
              >
                <TableCell
                  onClick={() =>
                    (window.location.href = `/dashboard/projects/${project.id}`)
                  }
                >
                  <div>
                    <p className="font-medium">{project.name}</p>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {project.description}
                    </p>
                  </div>
                </TableCell>
                <TableCell
                  onClick={() =>
                    (window.location.href = `/dashboard/projects/${project.id}`)
                  }
                >
                  <div className="flex flex-wrap gap-1">
                    {project.countries.slice(0, 2).map((country) => (
                      <Badge key={country} variant="secondary">
                        {country}
                      </Badge>
                    ))}
                    {project.countries.length > 2 && (
                      <Badge variant="secondary">
                        +{project.countries.length - 2}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell
                  onClick={() =>
                    (window.location.href = `/dashboard/projects/${project.id}`)
                  }
                >
                  <div className="text-sm">
                    <p>
                      {format(new Date(project.startingDate), "dd MMM yyyy", {
                        locale: es,
                      })}
                    </p>
                    <p className="text-muted-foreground">
                      {format(new Date(project.endingDate), "dd MMM yyyy", {
                        locale: es,
                      })}
                    </p>
                  </div>
                </TableCell>
                <TableCell
                  onClick={() =>
                    (window.location.href = `/dashboard/projects/${project.id}`)
                  }
                >
                  <p className="font-medium">
                    {currencyFormatter.format(project.estimatedBudget)}
                  </p>
                </TableCell>
                <TableCell
                  onClick={() =>
                    (window.location.href = `/dashboard/projects/${project.id}`)
                  }
                >
                  <Badge variant="outline">
                    {project._count.expenses} gastos
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/dashboard/projects/${project.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    {isProjectManager && (
                      <>
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/dashboard/projects/${project.id}/edit`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteProjectId(project.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <DeleteProjectDialog
        projectId={deleteProjectId}
        open={!!deleteProjectId}
        onOpenChange={(open) => !open && setDeleteProjectId(null)}
      />
    </>
  );
}
