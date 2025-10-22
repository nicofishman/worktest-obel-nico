"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  projectFormSchema,
  type ProjectFormInput,
} from "@/server/schemas/project";
import { Loader2, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CountryContinentSelector } from "@/components/ui/country-continent-selector";

interface ProjectFormProps {
  initialData?: ProjectFormInput & { id: string };
}

export function ProjectForm({ initialData }: ProjectFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [countries, setCountries] = useState<string[]>(
    initialData?.countries || []
  );
  const [continent, setContinent] = useState<string>(
    initialData?.continent || ""
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ProjectFormInput>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: initialData
      ? {
          ...initialData,
          startingDate: new Date(initialData.startingDate),
          endingDate: new Date(initialData.endingDate),
        }
      : undefined,
  });

  const handleCountriesChange = (newCountries: string[]) => {
    setCountries(newCountries);
    setValue("countries", newCountries);
  };

  const handleContinentChange = (newContinent: string) => {
    setContinent(newContinent);
    setValue("continent", newContinent);
  };

  const onSubmit = async (data: ProjectFormInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const url = initialData
        ? `/api/projects/${initialData.id}`
        : "/api/projects";
      const method = initialData ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Error al guardar el proyecto");
      }

      // Redirigir según si es creación o edición
      if (initialData) {
        router.push(`/dashboard/projects/${initialData.id}`);
      } else {
        router.push("/dashboard/projects");
      }
      router.refresh();
    } catch (err) {
      setError("Ocurrió un error. Intenta nuevamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre del Proyecto</Label>
            <Input
              id="name"
              placeholder="Tour Latinoamérica 2025"
              {...register("name")}
              disabled={isLoading}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              className="resize-y max-h-40"
              id="description"
              placeholder="Descripción del proyecto..."
              rows={3}
              {...register("description")}
              disabled={isLoading}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="startingDate">Fecha de Inicio</Label>
              <Input
                id="startingDate"
                type="date"
                {...register("startingDate", { valueAsDate: true })}
                disabled={isLoading}
              />
              {errors.startingDate && (
                <p className="text-sm text-destructive">
                  {errors.startingDate.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endingDate">Fecha de Fin</Label>
              <Input
                id="endingDate"
                type="date"
                {...register("endingDate", { valueAsDate: true })}
                disabled={isLoading}
              />
              {errors.endingDate && (
                <p className="text-sm text-destructive">
                  {errors.endingDate.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimatedBudget">Presupuesto Estimado (USD)</Label>
            <Input
              id="estimatedBudget"
              type="number"
              step="0.01"
              placeholder="50000"
              {...register("estimatedBudget", { valueAsNumber: true })}
              disabled={isLoading}
            />
            {errors.estimatedBudget && (
              <p className="text-sm text-destructive">
                {errors.estimatedBudget.message}
              </p>
            )}
          </div>

          <CountryContinentSelector
            selectedCountries={countries}
            selectedContinent={continent}
            onCountriesChange={handleCountriesChange}
            onContinentChange={handleContinentChange}
          />

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {initialData ? "Actualizar" : "Crear"} Proyecto
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isLoading}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
