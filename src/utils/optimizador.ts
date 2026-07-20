// src/utils/optimizador.ts
import type { Plancha, Pieza, Corte } from "../types";

interface Resultado {
  cortes: Corte[];
  sobrantes: Corte[];
}

export function optimizarCortes(plancha: Plancha, pieza: Pieza): Resultado {
  if (
    pieza.ancho <= 0 ||
    pieza.alto <= 0 ||
    plancha.ancho <= 0 ||
    plancha.alto <= 0
  ) {
    return { cortes: [], sobrantes: [] };
  }

  const cache = new Map<string, Resultado>();

  let llamadas = 0;
  const MAX_LLAMADAS = 50000;

  function calcular(
    anchoDisponible: number,
    altoDisponible: number,
    offsetX = 0,
    offsetY = 0,
    profundidad = 0
  ): Resultado {
    const key = `${anchoDisponible.toFixed(2)},${altoDisponible.toFixed(2)},${offsetX.toFixed(2)},${offsetY.toFixed(2)}`;

    if (cache.has(key)) return cache.get(key)!;

    llamadas++;
    if (llamadas > MAX_LLAMADAS) {
      console.warn("Límite de recursión alcanzado");
      return { cortes: [], sobrantes: [] };
    }

    const w = Math.round(anchoDisponible * 100) / 100;
    const h = Math.round(altoDisponible * 100) / 100;

    const cabeNormal = w >= pieza.ancho && h >= pieza.alto;
    const cabeGirada = w >= pieza.alto && h >= pieza.ancho;

    if (!cabeNormal && !cabeGirada) {
      const sobrantes =
        w > 0.5 && h > 0.5
          ? [
              {
                id: `sobr-${offsetX}-${offsetY}`,
                x: offsetX,
                y: offsetY,
                ancho: w,
                alto: h
              }
            ]
          : [];
      const res = { cortes: [], sobrantes };
      cache.set(key, res);
      return res;
    }

    let mejor: Resultado = { cortes: [], sobrantes: [] };

    const combinar = (
      corte: Corte,
      r1: Resultado,
      r2: Resultado
    ): Resultado => ({
      cortes: [corte, ...r1.cortes, ...r2.cortes],
      sobrantes: [...r1.sobrantes, ...r2.sobrantes]
    });

    if (cabeNormal) {
      const pw = pieza.ancho;
      const ph = pieza.alto;

      const corteA: Corte = {
        id: `c-${offsetX}-${offsetY}-n`,
        x: offsetX,
        y: offsetY,
        ancho: pw,
        alto: ph
      };
      const derA = calcular(w - pw, h, offsetX + pw, offsetY, profundidad + 1);
      const abajoA = calcular(
        pw,
        h - ph,
        offsetX,
        offsetY + ph,
        profundidad + 1
      );
      const optA = combinar(corteA, derA, abajoA);

      const corteB: Corte = { ...corteA };
      const derB = calcular(w - pw, ph, offsetX + pw, offsetY, profundidad + 1);
      const abajoB = calcular(
        w,
        h - ph,
        offsetX,
        offsetY + ph,
        profundidad + 1
      );
      const optB = combinar(corteB, derB, abajoB);

      mejor = optA.cortes.length >= optB.cortes.length ? optA : optB;
    }

    if (cabeGirada) {
      const pw = pieza.alto;
      const ph = pieza.ancho;

      const corteA: Corte = {
        id: `c-${offsetX}-${offsetY}-g`,
        x: offsetX,
        y: offsetY,
        ancho: pw,
        alto: ph
      };
      const derA = calcular(w - pw, h, offsetX + pw, offsetY, profundidad + 1);
      const abajoA = calcular(
        pw,
        h - ph,
        offsetX,
        offsetY + ph,
        profundidad + 1
      );
      const optA = combinar(corteA, derA, abajoA);

      const corteB: Corte = { ...corteA };
      const derB = calcular(w - pw, ph, offsetX + pw, offsetY, profundidad + 1);
      const abajoB = calcular(
        w,
        h - ph,
        offsetX,
        offsetY + ph,
        profundidad + 1
      );
      const optB = combinar(corteB, derB, abajoB);

      const mejorGirada =
        optA.cortes.length >= optB.cortes.length ? optA : optB;

      if (mejorGirada.cortes.length > mejor.cortes.length) {
        mejor = mejorGirada;
      }
    }

    cache.set(key, mejor);
    return mejor;
  }

  return calcular(plancha.ancho, plancha.alto);
}

export function calcularAprovechamiento(
  plancha: Plancha,
  pieza: Pieza,
  cantidad: number
): number {
  const areaPlancha = plancha.ancho * plancha.alto;
  const areaPiezas = pieza.ancho * pieza.alto * cantidad;
  return areaPlancha > 0
    ? Math.min(Number(((areaPiezas / areaPlancha) * 100).toFixed(2)), 100)
    : 0;
}
