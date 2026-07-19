export interface Dimension {
  ancho: number;
  alto: number;
}

export interface Plancha extends Dimension {}
export interface Pieza extends Dimension {}

export interface Corte {
  id: string;
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

export interface CorteConIndex extends Corte {
  originalIndex: number;
}

export interface ResultadoOptimizacion {
  cortes: Corte[];
  sobrantes: Corte[];
}

export interface Preset {
  nombre: string;
  w: number;
  h: number;
  unit: "in" | "cm";
}

export interface AppState {
  plancha: Plancha;
  pieza: Pieza;
  resultados: Corte[];
  sobrantes: Corte[];
  aprovechamiento: number;
  setPlancha: (p: Plancha) => void;
  setPieza: (p: Pieza) => void;
  setResultados: (
    cortes: Corte[],
    sobrantes: Corte[],
    aprovechamiento: number
  ) => void;
  optimizar: () => void;
  girarPieza: () => void;
}
