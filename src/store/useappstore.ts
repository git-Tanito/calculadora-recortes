// src/store/useappstore.ts
import { create } from "zustand";
import type { AppState, Pieza } from "../types";
import { calcularAprovechamiento, optimizarCortes } from "../utils/optimizador";

export const useAppStore = create<AppState>((set, get) => ({
  plancha: { ancho: 0, alto: 0 },
  pieza: { ancho: 0, alto: 0 },
  resultados: [],
  sobrantes: [],
  aprovechamiento: 0,

  setPlancha: (plancha) => set({ plancha }),
  setPieza: (pieza) => set({ pieza }),

  setResultados: (resultados, sobrantes, aprovechamiento) =>
    set({ resultados, sobrantes, aprovechamiento }),

  optimizar: () => {
    const { plancha, pieza } = get();

    const { cortes, sobrantes } = optimizarCortes(plancha, pieza);
    const aprovechamiento = calcularAprovechamiento(
      plancha,
      pieza,
      cortes.length
    );

    set({ resultados: cortes, sobrantes, aprovechamiento });
  },

  girarPieza: () => {
    const { pieza, plancha } = get();

    const girada: Pieza = { ancho: pieza.alto, alto: pieza.ancho };

    if (plancha.ancho <= 0 || girada.ancho <= 0) {
      set({ pieza: girada });
      return;
    }

    const { cortes, sobrantes } = optimizarCortes(plancha, girada);
    const aprovechamiento = calcularAprovechamiento(
      plancha,
      girada,
      cortes.length
    );

    set({ pieza: girada, resultados: cortes, sobrantes, aprovechamiento });
  }
}));
