import { useState } from "react";
import PanelPresets from "./PanelPresets";
import { useAppStore } from "../store/useappstore";

export default function PanelEntrada() {
  const { plancha, pieza, setPlancha, setPieza, optimizar } = useAppStore();
  const [mostrarPresets, setMostrarPresets] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hayResultados = useAppStore((s) => s.resultados.length > 0);

  const handleOptimizar = () => {
    if (!plancha.ancho || !plancha.alto || !pieza.ancho || !pieza.alto) {
      setError("Faltan dimensiones. Revisa el tablero y la pieza.");
      setTimeout(() => setError(null), 3000);
      return;
    }
    if (pieza.ancho > plancha.ancho || pieza.alto > plancha.alto) {
      setError("La pieza es más grande que el tablero.");
      setTimeout(() => setError(null), 3000);
      return;
    }
    setError(null);
    optimizar();
  };

  return (
    <section
      className={`${hayResultados ? "hidden lg:flex" : "flex"} lg:col-span-4 bg-white border border-gray-300 shadow-sm flex-col relative`}
    >
      {error && (
        <div className="absolute top-0 left-0 right-0 z-50 animate-in">
          <div className="bg-red-600 text-white text-[10px] font-bold uppercase tracking-widest p-3 text-center shadow-lg">
            ⚠️ {error}
          </div>
        </div>
      )}

      <div className="px-6 p-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
        <h2 className="text-[11px] font-bold uppercase text-gray-500 tracking-[0.2em] hidden lg:block">
          Parámetros de Entrada
        </h2>
        <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest lg:hidden block mx-auto py-0.5">
          Dimensiones de Entrada
        </span>
      </div>

      <div className="p-4 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-gray-300" />
            <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">
              Dimensiones del Tablero (cm)
            </label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-4">
              <span className="text-[9px] text-gray-400 font-mono pl-1 uppercase">
                ANCHO (X)
              </span>
              <input
                type="number"
                value={plancha.ancho || ""}
                placeholder="0"
                className={`bg-gray-50 border p-3 text-sm text-gray-700 focus:border-[#2563EB] focus:bg-white outline-none transition-all font-mono ${
                  error && !plancha.ancho
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200"
                }`}
                onChange={(e) =>
                  setPlancha({
                    ancho: Number(e.target.value),
                    alto: plancha.alto
                  })
                }
              />
            </div>
            <div className="flex flex-col gap-4">
              <span className="text-[9px] text-gray-400 font-mono pl-1 uppercase">
                ALTO (Y)
              </span>
              <input
                type="number"
                value={plancha.alto || ""}
                placeholder="0"
                className={`bg-gray-50 border p-3 text-sm text-gray-700 focus:border-[#2563EB] focus:bg-white outline-none transition-all font-mono ${
                  error && !plancha.alto
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200"
                }`}
                onChange={(e) =>
                  setPlancha({
                    ancho: plancha.ancho,
                    alto: Number(e.target.value)
                  })
                }
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1 h-4 bg-[#2563EB]" />
              <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">
                Dimensiones de Pieza (cm)
              </label>
            </div>
            <button
              onClick={() => setMostrarPresets(!mostrarPresets)}
              className="text-[9px] font-bold text-[#2563EB] bg-blue-50 px-2 py-1 rounded border border-blue-100 hover:bg-[#2563EB] hover:text-white transition-all uppercase cursor-pointer"
            >
              {mostrarPresets ? "Cerrar" : "⚡ Estándares"}
            </button>
          </div>

          {mostrarPresets && (
            <div className="animate-in">
              <PanelPresets />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-gray-400 font-mono pl-1">
                ANCHO
              </span>
              <input
                type="number"
                value={pieza.ancho || ""}
                placeholder="0"
                className={`bg-gray-50 border p-3 text-sm text-gray-700 focus:border-[#2563EB] focus:bg-white outline-none transition-all font-mono ${
                  error && !pieza.ancho
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200"
                }`}
                onChange={(e) =>
                  setPieza({ ancho: Number(e.target.value), alto: pieza.alto })
                }
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-gray-400 font-mono pl-1">
                ALTO
              </span>
              <input
                type="number"
                value={pieza.alto || ""}
                placeholder="0"
                className={`bg-gray-50 border p-3 text-sm text-gray-700 focus:border-[#2563EB] focus:bg-white outline-none transition-all font-mono ${
                  error && !pieza.alto
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200"
                }`}
                onChange={(e) =>
                  setPieza({ ancho: pieza.ancho, alto: Number(e.target.value) })
                }
              />
            </div>
          </div>
        </div>

        <div className="pt-4">
          <button
            onClick={handleOptimizar}
            className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] cursor-pointer font-bold py-4 uppercase tracking-[0.2em] transition-all shadow-md active:transform active:scale-[0.98]"
          >
            Generar Optimización
          </button>
          <p className="text-[9px] text-gray-400 text-center mt-4 italic">
            * Los cálculos no incluyen el grosor del disco de corte (kerf).
          </p>
        </div>
      </div>
    </section>
  );
}
