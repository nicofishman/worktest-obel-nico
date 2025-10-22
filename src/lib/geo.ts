import { getData } from "country-list";

// Lista de continentes
export const CONTINENTS = [
  { value: "africa", label: "África" },
  { value: "antarctica", label: "Antártida" },
  { value: "asia", label: "Asia" },
  { value: "europe", label: "Europa" },
  { value: "north-america", label: "América del Norte" },
  { value: "oceania", label: "Oceanía" },
  { value: "south-america", label: "América del Sur" },
];

export const COUNTRIES_LIST = getData()
  .map(({ name, code }, index) => ({
    value: name,
    label: name,
    code: code,
  }))
  .sort((a, b) => a.label.localeCompare(b.label));
