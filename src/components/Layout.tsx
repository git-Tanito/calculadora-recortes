import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#E5E7EB] text-gray-700 font-sans flex flex-col">
      {/* HEADER */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-10 py-3 md:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl md:text-lg font-black tracking-tighter text-gray-900 uppercase">
              opti<span className="text-[#2563EB]">cup</span>
            </h1>
            <span className="hidden md:inline-block h-4 w-[1px] bg-gray-300" />
            <span className="hidden md:block text-[10px] font-mono text-gray-400 uppercase tracking-widest">
              Optimizador 2D
            </span>
          </div>
          <span className="hidden md:block text-[10px] font-mono text-gray-300 uppercase tracking-wider">
            v1.1
          </span>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-0 md:px-10 py-4 md:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-start">
        {children}
      </main>

      {/* FOOTER — Opción 3 con separador */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="...">
            <span className="font-semibold text-gray-600">Antonio Estrada</span>
            <span className="h-3 w-[1px] bg-gray-300" />
            <span>© 2026</span>
          </p>
          <p className="text-[10px] font-mono text-gray-300 uppercase tracking-wider">
            optiCUP v1.1 · 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
