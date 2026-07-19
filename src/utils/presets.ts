import type { Preset } from "../types";

export const PRESETS: Preset[] = [
  { nombre: "Carta", w: 8.5, h: 11, unit: "in" },
  { nombre: "Oficio", w: 8.5, h: 13.38, unit: "in" },
  { nombre: "Doble Carta", w: 11, h: 17, unit: "in" },
  { nombre: "Súper Tabloide", w: 12, h: 18, unit: "in" },
  { nombre: "Tabloide Plus", w: 13, h: 19, unit: "in" },
  { nombre: "Tabloide MX", w: 33, h: 48, unit: "cm" }
];

export const STORAGE_KEY = "mis-cortes-favoritos";
