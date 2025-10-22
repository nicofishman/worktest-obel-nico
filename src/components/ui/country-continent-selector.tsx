"use client";

import { useState } from "react";
import { getData } from "country-list";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

// Lista de continentes
const CONTINENTS = [
  { value: "africa", label: "África" },
  { value: "antarctica", label: "Antártida" },
  { value: "asia", label: "Asia" },
  { value: "europe", label: "Europa" },
  { value: "north-america", label: "América del Norte" },
  { value: "oceania", label: "Oceanía" },
  { value: "south-america", label: "América del Sur" },
];

// Convertir países a formato más usable
const COUNTRIES_LIST = getData().map(({ name, code }, index) => ({
  value: name,
  label: name,
  code: code,
}));

interface CountryContinentSelectorProps {
  selectedCountries: string[];
  selectedContinent?: string;
  onCountriesChange: (countries: string[]) => void;
  onContinentChange: (continent: string) => void;
}

export function CountryContinentSelector({
  selectedCountries,
  selectedContinent,
  onCountriesChange,
  onContinentChange,
}: CountryContinentSelectorProps) {
  const [isAddingCountry, setIsAddingCountry] = useState(false);

  const addCountry = (country: string) => {
    if (!selectedCountries.includes(country)) {
      onCountriesChange([...selectedCountries, country]);
    }
    setIsAddingCountry(false);
  };

  const removeCountry = (countryToRemove: string) => {
    onCountriesChange(
      selectedCountries.filter((country) => country !== countryToRemove)
    );
  };

  return (
    <div className="space-y-4">
      {/* Selector de Continente */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          Continente (opcional)
        </label>
        <Select
          value={selectedContinent || ""}
          onValueChange={(value) => {
            if (value === "none") {
              onContinentChange("");
            } else {
              onContinentChange(value);
            }
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar continente" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">
              <span className="text-gray-500 italic">Sin seleccionar</span>
            </SelectItem>
            {CONTINENTS.map((continent) => (
              <SelectItem key={continent.value} value={continent.value}>
                {continent.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Selector de Países */}
      <div>
        <label className="text-sm font-medium mb-2 block">Países</label>

        {/* Lista de países seleccionados */}
        {selectedCountries.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {selectedCountries.map((country) => (
              <Badge
                key={country}
                variant="secondary"
                className="flex items-center gap-1"
              >
                {country}
                <button
                  type="button"
                  onClick={() => removeCountry(country)}
                  className="ml-1 hover:text-red-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {/* Botón para agregar país */}
        {!isAddingCountry && (
          <button
            type="button"
            onClick={() => setIsAddingCountry(true)}
            className="text-sm text-blue-600 hover:text-blue-800 underline"
          >
            + Agregar país
          </button>
        )}

        {/* Selector de país */}
        {isAddingCountry && (
          <div className="mt-2">
            <Select onValueChange={addCountry}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar país" />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                {COUNTRIES_LIST.filter(
                  (country) => !selectedCountries.includes(country.value)
                ).map((country) => (
                  <SelectItem key={country.value} value={country.value}>
                    {country.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              type="button"
              onClick={() => setIsAddingCountry(false)}
              className="text-sm text-gray-500 hover:text-gray-700 mt-1"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
