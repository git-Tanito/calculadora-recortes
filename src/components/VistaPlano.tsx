import { useState, useEffect, useRef, useCallback } from "react";

import { useAppStore } from "../store/useappstore";
import type { CorteConIndex } from "../types";

export default function VistaPlano() {
  const {
    plancha,
    resultados,
    sobrantes,
    aprovechamiento,
    setPieza,
    girarPieza
  } = useAppStore();
  const [modoEdicion, setModoEdicion] = useState(false);
  const [piezasEditadas, setPiezasEditadas] = useState<CorteConIndex[]>([]);
  const [piezaSeleccionada, setPiezaSeleccionada] = useState<string | null>(
    null
  );
  const [hayColision, setHayColision] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const haMovidoRef = useRef(false);
  const isDraggingRef = useRef(false);

  const MARGEN = 16;
  const anchoSvg = (plancha?.ancho || 0) + MARGEN * 2;
  const altoSvg = (plancha?.alto || 0) + MARGEN * 2;

  useEffect(() => {
    if (!modoEdicion) {
      setPiezasEditadas(
        resultados.map((c, i) => ({
          ...c,
          originalIndex: i
        }))
      );
      setHayColision(false);
      setPiezaSeleccionada(null);
    }
  }, [resultados, modoEdicion]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: TouchEvent) => {
      if (modoEdicion && dragRef.current) {
        e.preventDefault();
      }
    };
    el.addEventListener("touchmove", handler, { passive: false });
    return () => el.removeEventListener("touchmove", handler);
  }, [modoEdicion]);

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      isDraggingRef.current = false;
      dragRef.current = null;
    };
    const handleGlobalTouchEnd = () => {
      isDraggingRef.current = false;
      dragRef.current = null;
    };

    window.addEventListener("mouseup", handleGlobalMouseUp);
    window.addEventListener("touchend", handleGlobalTouchEnd);

    return () => {
      window.removeEventListener("mouseup", handleGlobalMouseUp);
      window.removeEventListener("touchend", handleGlobalTouchEnd);
    };
  }, []);

  const detectarColision = useCallback(
    (pieza: CorteConIndex, lista: CorteConIndex[]): boolean => {
      if (!lista || lista.length <= 1) return false;
      return lista.some(
        (p) =>
          p &&
          p.id !== pieza.id &&
          pieza.x < p.x + p.ancho &&
          pieza.x + pieza.ancho > p.x &&
          pieza.y < p.y + p.alto &&
          pieza.y + pieza.alto > p.y
      );
    },
    []
  );

  const verificarColisionesGlobales = useCallback(
    (lista: CorteConIndex[]): boolean => {
      for (let i = 0; i < lista.length; i++) {
        for (let j = i + 1; j < lista.length; j++) {
          const a = lista[i];
          const b = lista[j];
          if (!a || !b) continue;
          if (
            a.x < b.x + b.ancho &&
            a.x + a.ancho > b.x &&
            a.y < b.y + b.alto &&
            a.y + a.alto > b.y
          ) {
            return true;
          }
        }
      }
      return false;
    },
    []
  );

  const getMousePos = (e: React.MouseEvent | React.TouchEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / (rect.width || 1)) * anchoSvg - MARGEN,
      y: ((clientY - rect.top) / (rect.height || 1)) * altoSvg - MARGEN
    };
  };

  const handleMouseDown = (
    e: React.MouseEvent | React.TouchEvent,
    pieza: CorteConIndex
  ) => {
    if (!modoEdicion) {
      if (!("touches" in e)) {
        setTimeout(() => {
          setPieza({ ancho: pieza.ancho, alto: pieza.alto });
        }, 16);
      }
      return;
    }

    const { x, y } = getMousePos(e);
    dragRef.current = {
      id: pieza.id,
      offsetX: x - pieza.x,
      offsetY: y - pieza.y
    };

    isDraggingRef.current = true;
    haMovidoRef.current = false;

    setPiezaSeleccionada((prev) => (prev === pieza.id ? prev : pieza.id));
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!modoEdicion || !dragRef.current) return;

    if (!("touches" in e)) {
      e.preventDefault();
    }

    const { x: rawX, y: rawY } = getMousePos(e);
    const { id, offsetX, offsetY } = dragRef.current;

    let newX = Math.round(rawX - offsetX);
    let newY = Math.round(rawY - offsetY);

    if (Math.abs(newX) < 4) newX = 0;
    if (Math.abs(newY) < 4) newY = 0;

    const p = piezasEditadas.find((p) => p.id === id);
    if (!p) return;

    if (Math.abs(newX + p.ancho - plancha.ancho) < 4)
      newX = plancha.ancho - p.ancho;
    if (Math.abs(newY + p.alto - plancha.alto) < 4)
      newY = plancha.alto - p.alto;

    piezasEditadas.forEach((otra) => {
      if (!otra || otra.id === id) return;
      if (
        Math.abs(newX - (otra.x + otra.ancho)) < 4 &&
        newY < otra.y + otra.alto &&
        newY + p.alto > otra.y
      ) {
        newX = otra.x + otra.ancho;
      }
      if (
        Math.abs(newX + p.ancho - otra.x) < 4 &&
        newY < otra.y + otra.alto &&
        newY + p.alto > otra.y
      ) {
        newX = otra.x - p.ancho;
      }
      if (
        Math.abs(newY - (otra.y + otra.alto)) < 4 &&
        newX < otra.x + otra.ancho &&
        newX + p.ancho > otra.x
      ) {
        newY = otra.y + otra.alto;
      }
      if (
        Math.abs(newY + p.alto - otra.y) < 4 &&
        newX < otra.x + otra.ancho &&
        newX + p.ancho > otra.x
      ) {
        newY = otra.y - p.alto;
      }
    });

    newX = Math.max(0, Math.min(newX, plancha.ancho - p.ancho));
    newY = Math.max(0, Math.min(newY, plancha.alto - p.alto));

    if (p.x !== newX || p.y !== newY) {
      haMovidoRef.current = true;
    }

    const actualizadas = piezasEditadas.map((pz) =>
      pz.id === id ? { ...pz, x: newX, y: newY } : pz
    );

    setPiezasEditadas(actualizadas);
    setHayColision(verificarColisionesGlobales(actualizadas));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    dragRef.current = null;
  };

  const rotarPieza = (id: string) => {
    setPiezasEditadas((prev) =>
      prev.map((pz) => {
        if (pz.id !== id) return pz;
        let newX = pz.x;
        let newY = pz.y;
        const newAncho = pz.alto;
        const newAlto = pz.ancho;
        if (newX + newAncho > plancha.ancho) newX = plancha.ancho - newAncho;
        if (newY + newAlto > plancha.alto) newY = plancha.alto - newAlto;
        return { ...pz, ancho: newAncho, alto: newAlto, x: newX, y: newY };
      })
    );
  };

  const guardarCambios = () => {
    if (hayColision) {
      setHayColision(true);
      return;
    }
    setModoEdicion(false);
    setHayColision(false);
    setPiezaSeleccionada(null);
    const actualizados = resultados.map((r) => {
      const editado = piezasEditadas.find((p) => p.id === r.id);
      return editado
        ? {
            ...r,
            x: editado.x,
            y: editado.y,
            ancho: editado.ancho,
            alto: editado.alto
          }
        : r;
    });
    useAppStore.setState({ resultados: actualizados });
  };

  const cancelarEdicion = () => {
    setModoEdicion(false);
    setPiezaSeleccionada(null);
    setPiezasEditadas(resultados.map((c, i) => ({ ...c, originalIndex: i })));
    setHayColision(false);
    dragRef.current = null;
  };

  const hayResultados = resultados.length > 0;
  const piezasAMostrar = modoEdicion ? piezasEditadas : resultados;

  if (!plancha?.ancho || !hayResultados) {
    return (
      <div className="hidden lg:flex lg:col-span-8 w-full lg:h-[calc(100vh-180px)] lg:max-h-[500px] bg-white border border-gray-300 rounded-xl flex-col items-center justify-center text-gray-400 select-none">
        <p className="text-xs uppercase tracking-widest font-medium">
          Esperando optimización...
        </p>
      </div>
    );
  }

  return (
    <section className="w-full lg:col-span-8 bg-white border border-gray-200 lg:rounded-xl shadow-sm flex flex-col overflow-hidden select-none lg:h-[calc(100vh-180px)] lg:max-h-[550px] relative">
      <div className="hidden lg:flex px-4 py-2 border-b border-gray-100 bg-gray-50/50 justify-between items-center h-11 shrink-0">
        <div className="flex items-center gap-3">
          <h2 className="text-[10px] font-bold uppercase text-gray-400 tracking-widest">
            Vista de Plano
          </h2>
          {modoEdicion ? (
            <span
              className={`text-[9px] font-bold uppercase ${hayColision ? "text-red-600" : "text-blue-500"}`}
            >
              {hayColision ? "❌ Error: Piezas encimadas" : "Modo Manual"}
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setModoEdicion(true)}
                className="text-[9px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-1 rounded shadow-sm hover:bg-blue-600 hover:text-white cursor-pointer"
              >
                ✏️ Modificar Distribución
              </button>
              <button
                onClick={girarPieza}
                className="text-[9px] font-bold text-gray-600 bg-gray-100 border border-gray-200 px-2 py-1 rounded shadow-sm hover:bg-gray-200 cursor-pointer"
              >
                🔄 Girar Medidas Base
              </button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {modoEdicion ? (
            <>
              {piezaSeleccionada && (
                <button
                  onClick={() => rotarPieza(piezaSeleccionada)}
                  className="text-[9px] font-bold text-blue-600 bg-white border border-gray-300 px-2 py-1 rounded hover:bg-gray-50 uppercase cursor-pointer"
                >
                  🔄 Rotar
                </button>
              )}
              <button
                onClick={guardarCambios}
                className="text-[9px] font-bold text-white bg-blue-600 px-2 py-1 rounded hover:bg-blue-700 uppercase cursor-pointer"
              >
                💾 Guardar
              </button>

              <button
                onClick={cancelarEdicion}
                className="text-[9px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded hover:bg-gray-200 uppercase cursor-pointer"
              >
                Cancelar
              </button>
            </>
          ) : (
            aprovechamiento > 0 && (
              <span className="text-[10px] font-mono text-blue-600 font-bold">
                {aprovechamiento.toFixed(1)}%
              </span>
            )
          )}
        </div>
      </div>

      <div className="lg:hidden absolute top-3 left-3 right-3 z-10 flex justify-between items-center pointer-events-none">
        <div className="pointer-events-auto flex gap-1.5">
          <button
            onClick={() => {
              setModoEdicion(false);
              setPiezaSeleccionada(null);
              setPiezasEditadas([]);
              setHayColision(false);
              dragRef.current = null;
              useAppStore.setState({ resultados: [] });
            }}
            className="text-[11px] font-bold text-gray-700 bg-white/95 border border-gray-200 px-3 py-2 rounded-lg shadow-md flex items-center gap-1.5 active:scale-95 transition-all group cursor-pointer"
          >
            <span className="text-sm font-black transform group-hover:-translate-x-0.5 transition-transform">
              ←
            </span>
            <span>Atrás</span>
          </button>
          {!modoEdicion && (
            <div className="flex gap-1">
              <button
                onClick={() => setModoEdicion(true)}
                className="text-[10px] font-bold text-blue-600 bg-white/95 border border-blue-100 px-3 py-2 rounded-lg shadow-md active:scale-95 cursor-pointer"
              >
                ✏️ Mover
              </button>
              <button
                onClick={girarPieza}
                className="text-[10px] font-bold text-gray-700 bg-white/95 border border-gray-200 px-3 py-2 rounded-lg shadow-md active:scale-95 cursor-pointer"
              >
                🔄 Girar
              </button>
            </div>
          )}
        </div>
        <div className="pointer-events-auto flex items-center gap-1.5">
          {modoEdicion ? (
            <>
              {piezaSeleccionada && (
                <button
                  onClick={() => rotarPieza(piezaSeleccionada)}
                  className="text-[10px] font-bold text-blue-600 bg-white/95 border border-blue-200 px-3 py-2 rounded-lg shadow-md flex items-center gap-1 active:scale-95 cursor-pointer"
                >
                  🔄 Rotar
                </button>
              )}
              <button
                onClick={guardarCambios}
                className="text-[10px] font-bold text-white bg-green-600 px-3 py-2 rounded-lg shadow-md cursor-pointer"
              >
                ✓ OK
              </button>
              {/* FIX: Botón Cancelar móvil */}
              <button
                onClick={cancelarEdicion}
                className="text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-2 rounded-lg shadow-md active:scale-95 cursor-pointer"
              >
                ✕ Cancelar
              </button>
            </>
          ) : (
            aprovechamiento > 0 && (
              <div className="flex gap-1.5 items-center">
                <span className="text-[10px] font-bold bg-blue-600 text-white px-2.5 py-2 rounded-lg shadow-md font-mono">
                  {aprovechamiento.toFixed(1)}%
                </span>
              </div>
            )
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className={`flex-1 flex pt-15 items-center justify-center overflow-hidden min-h-0 ${
          modoEdicion ? "bg-slate-50" : "bg-gray-50"
        }`}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${anchoSvg} ${altoSvg}`}
          className={`max-h-full max-w-full shadow-sm bg-white transition-all ${
            modoEdicion
              ? "ring-2 ring-blue-500/20 touch-none rounded-lg"
              : "rounded-lg"
          }`}
          preserveAspectRatio="xMidYMid meet"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
        >
          <g transform={`translate(${MARGEN}, ${MARGEN})`}>
            <rect
              width={plancha.ancho}
              height={plancha.alto}
              fill="#FFFFFF"
              stroke={modoEdicion ? "#2563EB" : "#9CA3AF"}
              strokeWidth="0.5"
            />
            <text
              x={plancha.ancho / 2}
              y={-4}
              textAnchor="middle"
              className="fill-gray-500 font-mono font-bold text-[3px]"
            >
              {plancha.ancho} cm
            </text>
            <text
              x={-4}
              y={plancha.alto / 2}
              textAnchor="middle"
              transform={`rotate(-90, -4, ${plancha.alto / 2})`}
              className="fill-gray-500 font-mono font-bold text-[5px]"
            >
              {plancha.alto} cm
            </text>

            {piezasAMostrar.map((pieza) => {
              if (
                !pieza ||
                !pieza.ancho ||
                !pieza.alto ||
                pieza.ancho <= 0 ||
                pieza.alto <= 0
              )
                return null;

              const isSelected = piezaSeleccionada === pieza.id;
              const isColision =
                modoEdicion &&
                detectarColision(pieza as CorteConIndex, piezasEditadas);

              const strokeColor = isColision
                ? "#EF4444"
                : isSelected
                  ? "#2563EB"
                  : modoEdicion
                    ? "#3B82F6"
                    : "#4B5563";

              const fillColor = isColision
                ? "rgba(239, 68, 68, 0.08)"
                : isSelected
                  ? "rgba(37, 99, 235, 0.08)"
                  : "rgba(37, 99, 235, 0.01)";

              const minDim = Math.min(pieza.ancho, pieza.alto);
              const fontSize =
                isFinite(minDim) && minDim > 0 ? minDim * 0.15 : 5;
              const clampedFont = Math.max(3, Math.min(10, fontSize));

              return (
                <g
                  key={pieza.id}
                  transform={`translate(${pieza.x}, ${pieza.y})`}
                  onMouseDown={(e) =>
                    handleMouseDown(e, pieza as CorteConIndex)
                  }
                  onTouchStart={(e) =>
                    handleMouseDown(e, pieza as CorteConIndex)
                  }
                  className={`group ${modoEdicion ? "cursor-move" : "cursor-pointer"}`}
                  style={{ touchAction: "none" }}
                >
                  <rect
                    width={pieza.ancho}
                    height={pieza.alto}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isColision || isSelected ? "0.8" : "0.3"}
                  />
                  <text
                    x={pieza.ancho / 2.1}
                    y={clampedFont * 1.1}
                    textAnchor="middle"
                    style={{ fontSize: `${clampedFont * 0.6}px` }}
                    className={` font-medium ${isColision ? "fill-red-600" : "fill-blue-600"} select-none pointer-events-none`}
                  >
                    {pieza.ancho} cm
                  </text>
                  <text
                    x={clampedFont * 1.8}
                    y={pieza.alto / 1.9}
                    textAnchor="middle"
                    style={{ fontSize: `${clampedFont * 0.6}px` }}
                    transform={`rotate(-90, ${clampedFont * 0.6}, ${pieza.alto / 2})`}
                    className="fill-indigo-500 font-medium select-none pointer-events-none"
                  >
                    {pieza.alto} cm
                  </text>
                </g>
              );
            })}

            {/* SOBRANTES */}
            {!modoEdicion &&
              sobrantes?.map((sobrante) => {
                if (!sobrante || !sobrante.ancho || !sobrante.alto) return null;

                const minDim = Math.min(sobrante.ancho, sobrante.alto);
                const fontSize =
                  isFinite(minDim) && minDim > 0 ? minDim * 0.12 : 4;
                const clampedFont = Math.max(2.5, Math.min(7, fontSize));

                return (
                  <g
                    key={sobrante.id}
                    transform={`translate(${sobrante.x}, ${sobrante.y})`}
                    className="opacity-40 hover:opacity-70 transition-opacity"
                  >
                    <rect
                      width={sobrante.ancho}
                      height={sobrante.alto}
                      fill="rgba(156, 163, 175, 0.1)"
                      stroke="#9CA3AF"
                      strokeWidth="0.3"
                      strokeDasharray="2,2"
                    />

                    <text
                      x={sobrante.ancho / 2}
                      y={sobrante.alto / 8 - clampedFont * -1}
                      textAnchor="middle"
                      style={{ fontSize: `${clampedFont * 0.7}px` }}
                      className="fill-red-500 font-mono font-bold  "
                    >
                      {sobrante.ancho.toFixed(1)} cm ×{" "}
                      {sobrante.alto.toFixed(1)} cm
                    </text>
                  </g>
                );
              })}
          </g>
        </svg>
      </div>
    </section>
  );
}
