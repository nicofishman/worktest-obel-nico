import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";
import { Project } from "@/prisma/client";
import { CONTINENTS } from "@/lib/geo";

interface ProjectLocationProps {
  project: Pick<Project, "countries" | "continent">;
}

export function ProjectLocation({ project }: ProjectLocationProps) {
  if (project.countries.length === 0 && !project.continent) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Ubicación
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {project.continent && (
            <div>
              <span className="text-sm font-medium">Continente: </span>
              <Badge variant="secondary">
                {
                  CONTINENTS.find(
                    (continent) => continent.value === project.continent
                  )?.label
                }
              </Badge>
            </div>
          )}
          {project.countries.length > 0 && (
            <div>
              <span className="text-sm font-medium">Países: </span>
              <div className="flex flex-wrap gap-1 mt-1">
                {project.countries.map((country) => (
                  <Badge key={country} variant="outline">
                    {country}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
