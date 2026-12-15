"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Farmacia = { nombre: string; telefono: string; pueblo: string; ciudad?: string; direccion?: string; guardia?: any; notas?: string; };

export default function Home() {
  const [ciudadInput, setCiudadInput] = useState("");
  const [abiertoCiudad, setAbiertoCiudad] = useState(false);
  const [ciudades, setCiudades] = useState<string[]>([]);
  const [farmacias, setFarmacias] = useState<Farmacia[]>([]);
  const [producto, setProducto] = useState("");
  const [lista, setLista] = useState<string[]>([]);
  const [busquedaFarmacia, setBusquedaFarmacia] = useState("");
  const [mostrarFarmacias, setMostrarFarmacias] = useState(false);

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

  const ciudadesConConteo = useMemo(() => {
    const mapa = new Map<string, number>();
    farmacias.forEach((f) => {
      const c = f.pueblo || f.ciudad || "";
      if (!c) return;
      mapa.set(c, (mapa.get(c) || 0) + 1);
    });
    const base = ["Málaga", "Vélez-Málaga", "Torre del Mar", "Alameda", "Alhaurín de la Torre", "Alhaurín el Grande", "Almayate", "Antequera", "Archidona", "Ardales", "Álora", "Coín", "Cártama", "Fuengirola", "Benalmádena", "Torremolinos", "Marbella", "Ronda", "Nerja", "Mijas", "Casarabonela", "Carratraca", "Alozaina", "Pizarra"];
    base.forEach((c) => { if (!mapa.has(c)) mapa.set(c, 0); });
    return Array.from(mapa.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [farmacias]);

  const ciudadesFiltradas = ciudadInput.trim()
    ? ciudadesConConteo.filter(([c]) => c.toLowerCase().includes(ciudadInput.toLowerCase()))
    : ciudadesConConteo;

  const anadirCiudad = (c: string) => {
    if (!ciudades.includes(c)) setCiudades([...ciudades, c]);
    setCiudadInput("");
    setAbiertoCiudad(false);
  };

  const anadirProducto = () => {
    if (!producto.trim()) return;
    setLista([...lista, producto.trim()]);
    setProducto("");
  };

  const farmaciasDeCiudades = farmacias.filter((f) => {
    if (ciudades.length === 0) return false;
    const zona = (f.pueblo || f.ciudad || "").toLowerCase();
    return ciudades.some((c) => {
      const cc = c.toLowerCase();
      if (cc === "málaga") return zona.includes("málaga") || zona.includes("malaga");
      return zona.includes(cc) || cc.includes(zona);
    });
  });

  const farmaciasFiltradas = busquedaFarmacia.trim()
    ? farmaciasDeCiudades.filter((f) => f.nombre.toLowerCase().includes(busquedaFarmacia.toLowerCase()))
    : farmaciasDeCiudades;

  const totalFarmaciasCiudad = farmaciasDeCiudades.length;

  return (
    <main className="min-h-screen bg-white pb-8">
      <div className="max-w-md mx-auto px-4 pt-2">

        {/* TU LOGO DE TU FOTO */}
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

        {/* 1º ELIGE - COMO EN TU VIDEO */}
        <h2 className="text-[22px] font-medium mb-2">1º Elige tu ciudad o pedanía:</h2>
        <div className="relative">
          <div className="border-2 border-[#00b84f] rounded-full flex items-center gap-2 px-3 py-2.5 mb-2">
            <span className="text-[22px]">📌</span>
            <input value={ciudadInput} onChange={(e) => { setCiudadInput(e.target.value); setAbiertoCiudad(true); }} onFocus={() => setAbiertoCiudad(true)} placeholder="Escribe tu ciudad o pedanía:" className="flex-1 outline-none text-[19px] placeholder:text-[#555]" />
            <span className="text-[#00b84f] text-xl">▼</span>
          </div>
          {abiertoCiudad && (
            <div className="absolute left-0 right-0 top-full bg-white border rounded-2xl shadow-lg z-20 max-h-[260px] overflow-y-auto">
              {ciudadesFiltradas.map(([c, n]) => (
                <button key={c} onClick={() => anadirCiudad(c)} className="w-full text-left px-4 py-2.5 text-[18px] border-t hover:bg-green-50 flex justify-between">
                  <span>{c}</span><span className="text-gray-500">({n})</span>
                </button>
              ))}
              {ciudadesFiltradas.length === 0 && <p className="px-4 py-3 text-[15px] text-gray-500">No hay ciudades con ese nombre.</p>}
            </div>
          )}
        </div>

        {ciudades.map((c, i) => {
          const n = farmacias.filter((f) => (f.pueblo || f.ciudad || "").toLowerCase().includes(c.toLowerCase())).length;
          return (
            <div key={i} className="flex gap-2 mb-2">
              <div className="flex-1 border-2 border-[#00b84f] rounded-full flex items-center gap-2 px-3 py-2.5">
                <span className="text-[22px]">📌</span>
                <span className="flex-1 text-[19px]">{c}</span>
                <button onClick={() => setCiudades(ciudades.filter((_, idx) => idx !== i))} className="text-red-500 text-[20px] font-bold">✕</button>
              </div>
              <button onClick={() => setMostrarFarmacias(!mostrarFarmacias)} className="border-2 border-[#00b84f] rounded-full px-3 py-2.5 text-[15px] font-medium whitespace-nowrap">{n} farmacias</button>
            </div>
          );
        })}
        {ciudades.length === 0 && <p className="text-[14px] text-gray-500 mb-3">📍 Málaga, Andalucía</p>}
        {ciudades.length > 0 && (
          <button onClick={() => setMostrarFarmacias(!mostrarFarmacias)} className="w-full bg-[#00c853] text-white rounded-xl p-3 font-bold text-[18px] mb-2">Buscar</button>
        )}

        {/* LLAMAR PARA CONSULTAR */}
        <div className="flex items-center gap-3 mb-3 mt-2">
          <span className="text-[28px] leading-none">📞</span>
          <h2 className="text-[22px] font-medium">Llamar para consultar</h2>
        </div>
        <button onClick={() => setMostrarFarmacias(!mostrarFarmacias)} className="w-full border rounded-2xl flex items-center gap-3 px-3 py-2.5 mb-3">
          <span className="text-[#00c853] text-[28px] font-bold">+</span>
          <span className="flex-1 text-left text-[20px] text-[#444]">Farmacias</span>
          <span className="text-[#00c853] text-xl">{mostrarFarmacias ? "▲" : "▼"}</span>
        </button>
        {mostrarFarmacias && ciudades.length > 0 && (
          <div className="bg-white rounded-2xl border p-3 mb-3">
            <input value={busquedaFarmacia} onChange={(e) => setBusquedaFarmacia(e.target.value)} placeholder="Buscar farmacia..." className="w-full border rounded-xl p-2.5 text-sm mb-2" />
            <p className="text-sm text-gray-500 mb-2">{farmaciasFiltradas.length} farmacias en: {ciudades.join(", ")} - Total en Supabase: {farmacias.length}</p>
            <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto">
              {farmaciasFiltradas.map((f, i) => (
                <div key={i} className="border rounded-xl p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0"><p className="font-semibold text-[14px] truncate">{f.nombre}</p><p className="text-[12px] text-gray-500">{f.pueblo} {f.direccion ? `- ${f.direccion}` : ""}</p></div>
                  <a href="tel:634467345" className="bg-green-600 text-white px-3 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0">📞 Llamar</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CHATS */}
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
          <input value={producto} onChange={(e) => setProducto(e.target.value)} placeholder="Escribe el producto" className="flex-1 min-w-0 outline-none text-[17px] placeholder:text-[#555]" />
          <button className="bg-[#e8e8e8] rounded-xl w-9 h-9 flex items-center justify-center text-[22px] shrink-0">+</button>
          <button onClick={anadirProducto} className="bg-[#00c853] text-white rounded-xl px-3 py-2 text-[17px] font-medium shrink-0">Listo</button>
        </div>
        {lista.map((item, i) => (
          <div key={i} className="bg-[#f2f8f2] rounded-xl flex items-center justify-between px-4 py-2 mb-2">
            <span className="text-[20px]">{i + 1}. {item}</span>
            <button onClick={() => setLista(lista.filter((_, idx) => idx !== i))} className="text-red-500 text-[28px] font-bold">✕</button>
          </div>
        ))}
        {lista.length > 0 && ciudades.length > 0 && (
          <p className="text-center text-[14px] text-gray-600 mb-3">Listo. Ya puedes tocar Consultar en la farmacia que quieras.</p>
        )}

        {/* GUARDIAS HOY */}
        {ciudades.length > 0 && lista.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[22px]">🌙</span>
              <h2 className="text-[22px] font-medium">Guardias hoy</h2>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="border rounded-full px-3 py-1 text-[13px]">✓ En stock</span>
              <span className="border rounded-full px-3 py-1 text-[13px]">✕ Sin stock</span>
              <span className="border rounded-full px-3 py-1 text-[13px]">Otra marca</span>
              <span className="border rounded-full px-3 py-1 text-[13px]">Bajo pedido</span>
            </div>
            <button className="w-full text-left text-[14px] text-[#00a651] mb-3">+ Añadir manualmente otra farmacia de {ciudades.join(", ")} ({totalFarmaciasCiudad})</button>
            {farmaciasFiltradas.slice(0, 3).map((f, i) => (
              <div key={i} className="border-2 border-[#00b84f] rounded-2xl p-3 mb-3">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex gap-2">
                    <span className="text-[14px] font-bold">Productos</span>
                    <span className="bg-[#00b84f] text-white text-[12px] px-2 py-0.5 rounded-full">1</span>
                  </div>
                  <span className="bg-[#e6f9ec] text-[#00a651] text-[13px] font-bold px-2 py-0.5 rounded-full">Farmacia de Guardia 24h ✕</span>
                </div>
                <p className="font-bold text-[15px]">{f.nombre} - {f.pueblo}</p>
                <p className="text-[13px] text-gray-600">{f.direccion || "Dirección en Supabase"} - GUARDIAS TODO EL DÍA, DE 9:00 DE HOY A 9:00 DE MAÑANA</p>
                <div className="bg-gray-50 rounded-xl p-2 mt-2">
                  {lista.map((p, idx) => (
                    <p key={idx} className="text-[14px]">{idx + 1}. {p} <span className="text-gray-500 text-[12px]">Pendiente de consultar</span></p>
                  ))}
                </div>
                <button className="w-full bg-[#00c853] text-white rounded-xl py-3 font-bold text-[16px] mt-3">Consultar esta farmacia</button>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-4">
          <button className="bg-[#dbeeff] border-2 border-[#3b9eff] rounded-2xl p-3 text-center">
            <p className="text-[19px] font-medium leading-tight">🌙 Farmacias de<br/>guardia</p>
            <p className="text-[16px] leading-tight mt-1">Ver guardias de hoy</p>
          </button>
          <button className="bg-[#e6f9ec] border-2 border-[#00c853] rounded-2xl p-3 text-center">
            <p className="text-[19px] font-medium leading-tight">Farmacias diurnas</p>
            <p className="text-[16px] leading-tight mt-1">Listado completo por cercanía</p>
            <p className="text-[28px]">📍</p>
          </button>
        </div>

        <h2 className="text-[22px] font-medium">Contacto Farmacerca24h:</h2>
        <div className="h-[2px] bg-[#00c853] w-full mb-3"></div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <button className="border rounded-2xl py-2 text-[14px]">💬 Chat de ayuda</button>
          <button className="border rounded-2xl py-2 text-[14px]">📞 Farmacerca 24h</button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button className="bg-[#00c853] text-white rounded-2xl py-3.5 text-[20px] font-medium">← Volver al inicio</button>
          <button className="border-2 border-[#00c853] text-[#00a651] rounded-2xl py-3.5 text-[20px] font-medium">← Atrás</button>
        </div>
        <p className="text-center text-[11px] text-gray-400 mt-3">Aviso Legal • Privacidad • Términos • Cookies<br/>La venta y dispensación la realiza la farmacia autorizada.</p>
      </div>
    </main>
  );
}
