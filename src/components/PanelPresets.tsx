import { useState, useEffect } from "react";

import { PRESETS, STORAGE_KEY } from "../utils/presets";
import type { Preset } from "../types";
import { useAppStore } from "../store/useappstore";

export default function PanelPresets() {
  const { pieza, setPieza } = useAppStore();
  const [nombre, setNombre] = useState("");
  const [ancho, setAncho] = useState("");
  const [alto, setAlto] = useState("");
  const [favoritos, setFavoritos] = useState<Preset[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pulgadas, setPulgadas] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setFavoritos(JSON.parse(saved));
    } catch {
      console.error("Error leyendo localStorage");
    }
  }, []);

  const mostrarError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 3000);
  };

  const aplicarPreset = (w: number, h: number, unit: "in" | "cm") => {
    const factor = unit === "in" ? 2.54 : 1;
    setPieza({
      ancho: Number((w * factor).toFixed(2)),
      alto: Number((h * factor).toFixed(2))
    });
  };

  const guardarFavorito = () => {
    const w = Number(ancho);
    const h = Number(alto);

    if (!nombre.trim()) return mostrarError("Escribe un nombre (ej. Sr. José)");
    if (w <= 0 || h <= 0)
      return mostrarError("El ancho y alto deben ser mayores a 0");
    if (w > 500 || h > 500)
      return mostrarError("¿Seguro? Esa medida es demasiado grande");

    const nuevo: Preset = { nombre: nombre.trim(), w, h, unit: "cm" };
    const actualizados = [...favoritos, nuevo];
    setFavoritos(actualizados);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(actualizados));
    setNombre("");
    setAncho("");
    setAlto("");
    setError(null);
  };

  const eliminarFavorito = (index: number) => {
    const actualizados = favoritos.filter((_, i) => i !== index);
    setFavoritos(actualizados);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(actualizados));
  };

  const cmConvertidos = pulgadas
    ? (Number(pulgadas) * 2.54).toFixed(2)
    : "0.00";

  return (
    <div className="bg-gray-50 border-y border-gray-200 my-2 divide-y divide-gray-200">
      <div className="p-4 bg-white space-y-3 relative">
        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest block">
          Nuevo Preset Personalizado
        </label>
        {error && (
          <div className="absolute top-2 right-4 left-4 bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-lg text-[10px] font-bold flex items-center gap-2 animate-bounce z-10 shadow-sm">
            <span>⚠️</span> {error}
          </div>
        )}
        <input
          type="text"
          placeholder="Nombre (ej: Sr. José)"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className={`w-full p-3 text-sm border rounded-lg outline-none focus:border-blue-500 font-medium transition-colors ${
            error && !nombre
              ? "border-red-300 bg-red-50"
              : "border-gray-200 bg-gray-50"
          }`}
        />
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] text-gray-400 font-bold ml-1 uppercase">
              Ancho (cm)
            </span>
            <input
              type="number"
              placeholder="0.00"
              value={ancho}
              onChange={(e) => setAncho(e.target.value)}
              className={`w-full p-3 text-sm border rounded-lg outline-none focus:border-blue-500 font-mono transition-colors ${
                error && Number(ancho) <= 0
                  ? "border-red-300 bg-red-50"
                  : "border-gray-200 bg-gray-50"
              }`}
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[9px] text-gray-400 font-bold ml-1 uppercase">
              Alto (cm)
            </span>
            <input
              type="number"
              placeholder="0.00"
              value={alto}
              onChange={(e) => setAlto(e.target.value)}
              className={`w-full p-3 text-sm border rounded-lg outline-none focus:border-blue-500 font-mono transition-colors ${
                error && Number(alto) <= 0
                  ? "border-red-300 bg-red-50"
                  : "border-gray-200 bg-gray-50"
              }`}
            />
          </div>
        </div>
        <button
          onClick={guardarFavorito}
          className="w-full bg-[#2563EB] text-white py-3.5 rounded-lg text-xs font-bold hover:bg-blue-700 active:scale-[0.98] uppercase transition-all shadow-md cursor-pointer"
        >
          + Guardar en mi lista
        </button>
      </div>

      <div className="p-4">
        <h3 className="text-[10px] font-bold uppercase text-gray-400 mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
          Catálogo de Medidas
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.nombre}
              onClick={() => aplicarPreset(preset.w, preset.h, preset.unit)}
              className="flex justify-between items-center px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-blue-500 active:scale-95 transition-all text-left shadow-sm cursor-pointer"
            >
              <span className="text-[11px] font-bold text-gray-700">
                {preset.nombre}
              </span>
              <span className="text-[10px] text-gray-400 font-mono bg-gray-50 px-2 py-1 rounded">
                {preset.unit === "in"
                  ? `${preset.w}"x${preset.h}"`
                  : `${preset.w}x${preset.h}cm`}
              </span>
            </button>
          ))}
          {favoritos.map((fav, idx) => (
            <div key={`custom-${idx}`} className="relative group">
              <button
                onClick={() => aplicarPreset(fav.w, fav.h, fav.unit)}
                className="w-full flex justify-between items-center px-4 py-3 bg-blue-50/40 border border-blue-200 rounded-xl hover:border-blue-500 active:scale-95 transition-all text-left shadow-sm cursor-pointer"
              >
                <span className="text-[11px] font-bold text-blue-800 truncate pr-6">
                  ⭐ {fav.nombre}
                </span>
                <span className="text-[10px] text-blue-400 font-mono bg-white px-2 py-1 rounded">
                  {fav.w}x{fav.h}cm
                </span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  eliminarFavorito(idx);
                }}
                className="absolute top-3 right-2 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 bg-gray-100/50">
        <h3 className="text-[10px] font-bold uppercase text-gray-400 mb-3 tracking-widest">
          Conversor Rápido
        </h3>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={pulgadas}
              onChange={(e) => setPulgadas(e.target.value)}
              placeholder="Pulgadas"
              className="flex-1 p-3 text-sm border border-gray-200 rounded-lg bg-white outline-none font-mono"
            />
            <span className="text-blue-500 font-bold">→</span>
            <div className="flex-1 p-3 text-sm font-bold text-blue-600 bg-white border border-blue-100 rounded-lg text-center font-mono">
              {cmConvertidos} cm
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() =>
                setPieza({ ancho: Number(cmConvertidos), alto: pieza.alto })
              }
              className="flex-1 bg-white border border-gray-200 py-3 rounded-lg text-[10px] font-bold text-gray-600 uppercase hover:bg-blue-600 hover:text-white transition-all shadow-sm cursor-pointer"
            >
              Ancho
            </button>
            <button
              onClick={() =>
                setPieza({ ancho: pieza.ancho, alto: Number(cmConvertidos) })
              }
              className="flex-1 bg-white border border-gray-200 py-3 rounded-lg text-[10px] font-bold text-gray-600 uppercase hover:bg-blue-600 hover:text-white transition-all shadow-sm cursor-pointer"
            >
              Alto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
