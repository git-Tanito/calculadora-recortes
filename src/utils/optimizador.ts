// src/utils/optimizador.ts
import type { Plancha, Pieza, Corte } from "../types";

const EPSILON = 0.001;

interface Espacio {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Algoritmo de corte 2D tipo guillotina (bottom-left).
 * Protegido contra bucles infinitos y errores de precisión flotante.
 */
export function optimizarCortes(
  plancha: Plancha,
  pieza: Pieza
): { cortes: Corte[]; sobrantes: Corte[] } {
  // Validaciones de entrada
  if (
    !plancha?.ancho ||
    !plancha?.alto ||
    !pieza?.ancho ||
    !pieza?.alto ||
    plancha.ancho <= 0 ||
    plancha.alto <= 0 ||
    pieza.ancho <= 0 ||
    pieza.alto <= 0
  ) {
    return { cortes: [], sobrantes: [] };
  }

  // Si la pieza no cabe ni siquiera girada, no hay nada que hacer
  const cabeNormal = pieza.ancho <= plancha.ancho && pieza.alto <= plancha.alto;
  const cabeGirada = pieza.alto <= plancha.ancho && pieza.ancho <= plancha.alto;

  if (!cabeNormal && !cabeGirada) {
    return { cortes: [], sobrantes: [] };
  }

  // Probar ambas orientaciones y quedarse con la mejor
  const resultadoNormal = intentarColocar(plancha, pieza.ancho, pieza.alto);
  const resultadoGirado = intentarColocar(plancha, pieza.alto, pieza.ancho);

  const mejor =
    resultadoGirado.cortes.length > resultadoNormal.cortes.length
      ? resultadoGirado
      : resultadoNormal;

  // Calcular sobrantes como Corte[]
  const sobrantes = calcularSobrantes(plancha, mejor.cortes);

  return { cortes: mejor.cortes, sobrantes };
}

function intentarColocar(
  plancha: Plancha,
  pw: number,
  ph: number
): { cortes: Corte[] } {
  const cortes: Corte[] = [];
  let idCounter = 0;

  const espacios: Espacio[] = [
    { x: 0, y: 0, w: plancha.ancho, h: plancha.alto }
  ];

  const MAX_ITER = 100000;
  let iter = 0;

  while (espacios.length > 0) {
    iter++;
    if (iter > MAX_ITER) {
      console.warn("optimizarCortes: límite de seguridad alcanzado");
      break;
    }

    // Ordenar por bottom-left (menor Y primero, luego menor X)
    espacios.sort((a, b) => {
      if (Math.abs(a.y - b.y) > EPSILON) return a.y - b.y;
      return a.x - b.x;
    });

    const esp = espacios[0];

    // ¿Cabe la pieza en este espacio?
    if (pw <= esp.w + EPSILON && ph <= esp.h + EPSILON) {
      // Colocar pieza
      cortes.push({
        id: `corte-${idCounter++}`,
        x: esp.x,
        y: esp.y,
        ancho: pw,
        alto: ph
      });

      // Calcular sobrantes tras colocar la pieza
      const derechaW = esp.w - pw;
      const arribaH = esp.h - ph;

      // Remover espacio usado
      espacios.shift();

      // Espacio a la derecha (misma altura que la pieza)
      if (derechaW > EPSILON) {
        espacios.push({
          x: esp.x + pw,
          y: esp.y,
          w: derechaW,
          h: ph
        });
      }

      // Espacio arriba (todo el ancho original del espacio)
      if (arribaH > EPSILON) {
        espacios.push({
          x: esp.x,
          y: esp.y + ph,
          w: esp.w,
          h: arribaH
        });
      }
    } else {
      // No cabe, descartar este espacio
      espacios.shift();
    }
  }

  return { cortes };
}

/**
 * Calcula los sobrantes como Corte[] (misma estructura que los cortes).
 * Representa los espacios libres restantes en la plancha.
 */
function calcularSobrantes(plancha: Plancha, cortes: Corte[]): Corte[] {
  if (cortes.length === 0) {
    return [
      {
        id: "sobrante-0",
        x: 0,
        y: 0,
        ancho: plancha.ancho,
        alto: plancha.alto
      }
    ];
  }

  // Simplificación: calculamos el área libre y la representamos como un solo rectángulo
  // Para un cálculo exacto de sobrantes por posición se necesitaría un algoritmo más complejo
  const areaPlancha = plancha.ancho * plancha.alto;
  const areaUsada = cortes.reduce((sum, c) => sum + c.ancho * c.alto, 0);
  const areaLibre = Math.max(0, areaPlancha - areaUsada);

  if (areaLibre <= EPSILON) return [];

  // Encontrar el espacio libre más grande (simplificación)
  // Ordenamos cortes por Y descendente para encontrar el "techo" más alto
  const cortesOrdenados = [...cortes].sort(
    (a, b) => b.y + b.alto - (a.y + a.alto)
  );
  const alturaMaxima = cortesOrdenados[0]?.y + cortesOrdenados[0]?.alto || 0;

  if (alturaMaxima < plancha.alto - EPSILON) {
    // Hay espacio arriba de todas las piezas
    return [
      {
        id: "sobrante-arriba",
        x: 0,
        y: alturaMaxima,
        ancho: plancha.ancho,
        alto: plancha.alto - alturaMaxima
      }
    ];
  }

  // Si no hay espacio arriba, buscar huecos laterales (simplificado)
  const cortesPorFila = [...cortes].sort((a, b) => {
    if (Math.abs(a.y - b.y) > EPSILON) return a.y - b.y;
    return a.x - b.x;
  });

  const sobrantes: Corte[] = [];
  let sobranteId = 0;

  // Detectar huecos entre piezas en la misma fila
  for (let i = 0; i < cortesPorFila.length - 1; i++) {
    const actual = cortesPorFila[i];
    const siguiente = cortesPorFila[i + 1];

    if (Math.abs(actual.y - siguiente.y) < EPSILON) {
      // Misma fila
      const huecoX = actual.x + actual.ancho;
      const huecoW = siguiente.x - huecoX;

      if (huecoW > EPSILON) {
        sobrantes.push({
          id: `sobrante-${sobranteId++}`,
          x: huecoX,
          y: actual.y,
          ancho: huecoW,
          alto: actual.alto
        });
      }
    }
  }

  return sobrantes;
}

export function calcularAprovechamiento(
  plancha: Plancha,
  pieza: Pieza,
  cantidad: number
): number {
  if (!plancha?.ancho || !plancha?.alto || cantidad <= 0) return 0;

  const areaPlancha = plancha.ancho * plancha.alto;
  const areaPiezas = pieza.ancho * pieza.alto * cantidad;

  if (areaPlancha <= 0) return 0;

  return Math.min((areaPiezas / areaPlancha) * 100, 100);
}
