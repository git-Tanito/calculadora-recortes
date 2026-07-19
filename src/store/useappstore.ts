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
  // src/store/useappstore.ts
  optimizar: () => {
    const { plancha, pieza } = get();
    if (plancha.ancho <= 0 || pieza.ancho <= 0) return;

    // Ejecutar en siguiente tick para no bloquear el render
    setTimeout(() => {
      const { cortes, sobrantes } = optimizarCortes(plancha, pieza);
      const aprovechamiento = calcularAprovechamiento(
        plancha,
        pieza,
        cortes.length
      );
      set({ resultados: cortes, sobrantes, aprovechamiento });
    }, 0);
  },

  girarPieza: () => {
    const { pieza, plancha } = get();
    if (pieza.ancho === 0 || pieza.alto === 0) return;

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
