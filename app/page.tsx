"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Farmacia = { nombre: string; telefono: string; pueblo: string; ciudad?: string; };

export default function Home() {
  const [ciudad, setCiudad] = useState("");
  const [ciudades, setCiudades] = useState<string[]>([]);
  const [mostrarFarmacias, setMostrarFarmacias] = useState(false);
  const [producto, setProducto] = useState("");
  const [lista, setLista] = useState(["Synalar"]);
  const [farmacias, setFarmacias] = useState<Farmacia[]>([]);
  const [busquedaFarmacia, setBusquedaFarmacia] = useState("");
  const [resaltarCiudad, setResaltarCiudad] = useState(false);
  const refCiudad = useRef<HTMLDivElement>(null);
  const refProducto = useRef<HTMLInputElement>(null);

  // FUNCIONAMIENTO DE ANTES: TE MANDA A CIUDAD EN ROJO ANTES DE ESCRIBIR NADA
  const irACiudadRojo = () => {
    setResaltarCiudad(true);
    setTimeout(() => { refCiudad.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, 50);
    setTimeout(() => setResaltarCiudad(false), 4000);
  };

  useEffect(() => {
    const t = setTimeout(() => { if (ciudades.length === 0) irACiudadRojo(); }, 800);
    return () => clearTimeout(t);
  }, []);

  // FUNCIONAMIENTO DE ANTES: TRAE TODAS LAS FARMACIAS DE SUPABASE
  useEffect(() => {
    const cargar = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.from("farmacias").select("*").order("nombre");
        if (data) setFarmacias(data as Farmacia[]);
      } catch (e) {}
    };
    cargar();
  }, []);

  const anadirCiudad = () => {
    if (!ciudad) return;
    if (!ciudades.includes(ciudad)) setCiudades([...ciudades, ciudad]);
    setResaltarCiudad(false);
  };

  const anadirProducto = () => {
    if (!producto.trim()) return;
    setLista([...lista, producto.trim()]);
    setProducto("");
    irACiudadRojo();
  };

  const intentarEscribirProducto = () => {
    if (ciudades.length === 0) {
      irACiudadRojo();
      refProducto.current?.blur();
    }
  };

  // FUNCIONAMIENTO DE ANTES: FILTRA POR LA CIUDAD QUE ELEGISTE
  const farmaciasFiltradas = farmacias.filter((f) => {
    if (ciudades.length === 0) return false;
    const zona = (f.pueblo || f.ciudad || "").toLowerCase();
    const ok = ciudades.some((c) => {
      const cc = c.toLowerCase();
      if (cc === "málaga") return zona.includes("málaga") || zona.includes("malaga");
      return zona.includes(cc) || cc.includes(zona);
    });
    if (!ok) return false;
    if (busquedaFarmacia.trim() && !f.nombre.toLowerCase().includes(busquedaFarmacia.toLowerCase())) return false;
    return true;
  });

  const todasCiudades = Array.from(new Set([
    ...farmacias.map(f => f.pueblo || f.ciudad || "").filter(Boolean),
    "Málaga", "Málaga - Centro", "Málaga - Este", "Málaga - Oeste", "Vélez-Málaga", "Torre del Mar", "Casarabonela", "Carratraca", "Alozaina", "Pizarra", "Álora", "Coín", "Cártama", "Alhaurín de la Torre", "Alhaurín el Grande", "Fuengirola", "Benalmádena", "Torremolinos", "Marbella", "Ronda", "Antequera", "Nerja", "Mijas"
  ])).sort();

  return (
    <main className="min-h-screen bg-white pb-8">
      <div className="max-w-md mx-auto px-4 pt-2">

        {/* PRESENTACION DE TU FOTO - TU LOGO */}
        <div className="flex items-start gap-1 justify-center mb-3">
          <div className="relative w-[64px] h-[64px] shrink-0">
            <div className="w-[58px] h-[58px] bg-[#00b84f] rounded-full flex items-center justify-center">
              <span className="text-white text-[38px] font-bold leading-none">+</span>
            </div>
            <div className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[16px] h-[16px] bg-[#00b84f] rotate-45"></div>
            <div className="absolute bottom-0 right-[-4px] bg-white border-2 border-[#00b84f] rounded-[4px] w-[24px] h-[24px] flex items-center justify-center text-[#00b84f] font-bold text-[18px] leading-none">✓</div>
          </div>
          <div className="pt-1">
            <div className="flex items-center gap-1">
              <span className="text-[32px] font-bold leading-none text-[#14532d]">Farmacerca</span>
              <span className="bg-[#00b84f] text-white text-[32px] font-bold px-2 py-[2px] rounded-[14px] rounded-bl-[2px] leading-none">24h</span>
            </div>
            <p className="text-[21px] font-semibold text-[#14532d] leading-tight mt-1">A un mensaje de ti</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <button className="border-2 border-[#00b84f] rounded-2xl py-2 flex items-center justify-center gap-2 text-[#00a651] font-medium text-[19px]">
            <span className="bg-[#00b84f] text-white w-7 h-7 flex items-center justify-center rounded-[5px] text-[18px]">↗</span> Compartir
          </button>
          <button className="border-2 border-[#00b84f] rounded-2xl py-2 flex items-center justify-center gap-2 text-[#00a651] font-medium text-[19px]">
            <span className="bg-[#00b84f] text-white w-7 h-7 flex items-center justify-center rounded-[5px] text-[18px]">↓</span> Descargar
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <button className="bg-[#00c853] rounded-2xl py-4 flex items-center justify-center gap-2">
            <span className="text-[#2a7bff] text-[34px] leading-none">👤</span>
            <span className="text-white font-medium text-[21px] leading-tight">Soy CLIENTE</span>
          </button>
          <button className="bg-[#efefef] rounded-2xl py-3 flex items-center justify-center gap-2 px-2">
            <span className="flex flex-col items-center leading-none shrink-0">
              <span className="bg-[#ff8c00] text-white text-[10px] font-bold px-1 rounded-[2px]">24</span>
              <span className="bg-[#00b84f] w-[28px] h-[4px] mt-[2px]"></span>
              <span className="bg-[#7cb9ff] w-[28px] h-[14px] flex items-center justify-center text-[#0047ff] text-[12px] font-bold">+</span>
            </span>
            <span className="text-black font-medium text-[21px] leading-tight text-left">Soy FARMACIA<br/>(Prueba)</span>
          </button>
        </div>

        {/* 1º ELIGE - PRESENTACION DE TU FOTO + FUNCIONAMIENTO DE ANTES */}
        <div ref={refCiudad} className={`rounded-2xl p-2 -mx-2 transition-all ${resaltarCiudad ? "bg-[#ffe0e0] ring-4 ring-red-500" : ""}`}>
          <h2 className="text-[22px] font-medium mb-2">1º Elige tu ciudad o pedanía:</h2>
          <div className={`border-2 rounded-full flex items-center gap-2 px-3 py-2.5 mb-1 ${resaltarCiudad ? "border-red-500 bg-red-50" : "border-[#00b84f] bg-white"}`}>
            <span className="text-[22px]">📌</span>
            <select value={ciudad} onChange={(e) => setCiudad(e.target.value)} className="flex-1 outline-none text-[19px] bg-transparent text-black">
              <option value="">Escribe tu ciudad o pedanía:</option>
              {todasCiudades.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
            <span className={`${resaltarCiudad ? "text-red-500" : "text-[#00b84f]"} text-xl`}>▼</span>
          </div>
          <button onClick={anadirCiudad} className={`w-full rounded-xl p-3 font-bold text-[18px] mb-2 mt-1 ${resaltarCiudad ? "bg-red-500" : "bg-[#00c853]"} text-white`}>Buscar</button>
          {ciudades.map((c, i) => (
            <div key={i} className="bg-[#f2f8f2] rounded-xl flex items-center justify-between px-4 py-2 mb-2">
              <span className="text-[18px]">📍 {i + 1}. {c}</span>
              <button onClick={() => setCiudades(ciudades.filter((_, idx) => idx !== i))} className="text-red-500 text-[24px] font-bold">✕</button>
            </div>
          ))}
          {ciudades.length === 0 ? (<p className="text-[14px] text-gray-500 mb-1">📍 Málaga, Andalucía</p>) : (<button onClick={() => setCiudad("")} className="w-full text-center text-[14px] text-[#00a651] font-medium mb-1">+ Añadir otra ciudad o pedanía</button>)}
          {resaltarCiudad && (<p className="text-center text-[14px] text-red-600 font-bold">👆 Primero elige tu ciudad o pedanía</p>)}
        </div>

        {/* LLAMAR PARA CONSULTAR - PRESENTACION DE TU FOTO + FUNCIONAMIENTO DE ANTES */}
        <div className="flex items-center gap-3 mb-3 mt-2">
          <span className="text-[28px] leading-none">📞</span>
          <h2 className="text-[22px] font-medium">Llamar para consultar</h2>
        </div>
        <button onClick={() => { if (ciudades.length === 0) { irACiudadRojo(); return; } setMostrarFarmacias(!mostrarFarmacias); }} className="w-full border rounded-2xl flex items-center gap-3 px-3 py-2.5 mb-3">
          <span className="text-[#00c853] text-[28px] font-bold">+</span>
          <span className="flex-1 text-left text-[20px] text-[#444]">Farmacias</span>
          <span className="text-[#00c853] text-xl">{mostrarFarmacias ? "▲" : "▼"}</span>
        </button>
        {mostrarFarmacias && (
          <div className="mb-3">
            {ciudades.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-center text-[15px]">👆 Primero elige tu ciudad o pedanía arriba para ver sus farmacias.</div>
            ) : (
              <div className="bg-white rounded-2xl border p-3">
                <div className="bg-yellow-100 border border-yellow-300 rounded-xl p-2 text-center text-[13px] font-bold mb-3">⚠️ MODO PRUEBA - Todos los botones llaman a tu número 634467345 para probar. Los reales están a salvo en Supabase.</div>
                <input value={busquedaFarmacia} onChange={(e) => setBusquedaFarmacia(e.target.value)} placeholder="Buscar farmacia en tus ciudades..." className="w-full border rounded-xl p-2.5 text-sm mb-2" />
                <p className="text-sm text-gray-500 mb-2">{farmaciasFiltradas.length} farmacias en: {ciudades.join(", ")} - Total en Supabase: {farmacias.length}</p>
                <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto">
                  {farmaciasFiltradas.map((f, i) => (
                    <div key={i} className="border rounded-xl p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0"><p className="font-semibold text-[14px] truncate">{f.nombre}</p><p className="text-[12px] text-gray-500">{f.pueblo}</p></div>
                      <a href="tel:634467345" className="bg-green-600 text-white px-3 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0">📞 Llamar</a>
                    </div>
                  ))}
                  {farmaciasFiltradas.length === 0 && (<p className="text-center text-sm text-gray-500 py-4">No hay farmacias en esas ciudades en Supabase.</p>)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* CHATS - PRESENTACION DE TU FOTO + FUNCIONAMIENTO DE ANTES */}
        <div className="flex items-center gap-2 mb-2">
          <span className="w-[36px] h-[30px] bg-white border-2 border-black rounded-[14px] rounded-bl-[2px] flex items-center justify-center gap-[2px] shrink-0">
            <span className="w-[4px] h-[4px] bg-black rounded-full"></span>
            <span className="w-[4px] h-[4px] bg-black rounded-full"></span>
            <span className="w-[4px] h-[4px] bg-black rounded-full"></span>
          </span>
          <h2 className="text-[22px] font-medium">Chats de consultas</h2>
        </div>
        <div className="border rounded-2xl flex items-center gap-1.5 px-2.5 py-1.5 mb-1 overflow-hidden">
          <span className="text-[20px] shrink-0">🔍</span>
          <input ref={refProducto} value={producto} onFocus={intentarEscribirProducto} onChange={(e) => setProducto(e.target.value)} placeholder="Escribe el producto" className="flex-1 min-w-0 outline-none text-[17px] placeholder:text-[#555]" />
          <button onClick={intentarEscribirProducto} className="bg-[#e8e8e8] rounded-xl w-9 h-9 flex items-center justify-center text-[22px] shrink-0">+</button>
          <button onClick={anadirProducto} className="bg-[#00c853] text-white rounded-xl px-3 py-2 text-[17px] font-medium shrink-0">Listo</button>
        </div>
        {lista.map((item, i) => (
          <div key={i} className="bg-[#f2f8f2] rounded-xl flex items-center justify-between px-4 py-2 mb-4">
            <span className="text-[20px]">{ciudades.length + i + 1}. {item}</span>
            <button onClick={() => setLista(lista.filter((_, idx) => idx !== i))} className="text-red-500 text-[28px] font-bold">✕</button>
          </div>
        ))}

        <div className="grid grid-cols-2 gap-3 mb-4">
          <button onClick={intentarEscribirProducto} className="bg-[#dbeeff] border-2 border-[#3b9eff] rounded-2xl p-3 text-center">
            <p className="text-[19px] font-medium leading-tight"><span className="text-[22px]">🌙</span> Farmacias de<br/>guardia</p>
            <p className="text-[16px] leading-tight mt-1">Solo guardias de hoy en Maps</p>
          </button>
          <button onClick={intentarEscribirProducto} className="bg-[#e6f9ec] border-2 border-[#00c853] rounded-2xl p-3 text-center">
            <p className="text-[19px] font-medium leading-tight">Farmacias cercanas</p>
            <p className="text-[16px] leading-tight mt-1">Cerca de ti en Maps</p>
            <p className="text-[28px]">📍</p>
          </button>
        </div>

        <h2 className="text-[22px] font-medium">Contacto Farmacerca24h:</h2>
        <div className="h-[2px] bg-[#00c853] w-full mb-3"></div>
        <div className="grid grid-cols-2 gap-3">
          <button className="bg-[#00c853] text-white rounded-2xl py-3.5 text-[20px] font-medium">← Volver al inicio</button>
          <button className="border-2 border-[#00c853] text-[#00a651] rounded-2xl py-3.5 text-[20px] font-medium">← Atrás</button>
        </div>
      </div>
    </main>
  );
}
