"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Farmacia = { nombre: string; telefono: string; pueblo: string; ciudad?: string; };

export default function Home() {
  const [ciudadInput, setCiudadInput] = useState("");
  const [ciudades, setCiudades] = useState<string[]>([]);
  const [mostrarLista, setMostrarLista] = useState(false);
  const [producto, setProducto] = useState("");
  const [lista, setLista] = useState(["Synalar"]);
  const [farmacias, setFarmacias] = useState<Farmacia[]>([]);
  const [busquedaFarmacia, setBusquedaFarmacia] = useState("");

  useEffect(() => {
    const cargar = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.from("farmacias").select("*").limit(500);
        if (data) setFarmacias(data as Farmacia[]);
      } catch (e) {}
    };
    cargar();
  }, []);

  const anadirCiudad = () => {
    const c = ciudadInput.trim();
    if (c && !ciudades.includes(c)) {
      setCiudades([...ciudades, c]);
    }
    setCiudadInput("");
  };

  const farmaciasFiltradas = farmacias.filter((f) => {
    if (ciudades.length === 0) return false;
    const zona = (f.pueblo || f.ciudad || "").toLowerCase();
    const coincideCiudad = ciudades.some((c) => zona.includes(c.toLowerCase()) || c.toLowerCase().includes(zona));
    const coincideBusqueda = !busquedaFarmacia || f.nombre.toLowerCase().includes(busquedaFarmacia.toLowerCase()) || zona.includes(busquedaFarmacia.toLowerCase());
    return coincideCiudad && coincideBusqueda;
  });

  return (
    <main className="min-h-screen bg-white pb-8">
      <div className="max-w-md mx-auto px-4 pt-2">

        {/* LOGO - TU PRESENTACIÓN */}
        <div className="flex items-start gap-2 justify-center mb-3">
          <div className="relative w-14 h-14 shrink-0">
            <div className="w-14 h-14 bg-[#00c853] rounded-full flex items-center justify-center">
              <span className="text-white text-4xl font-bold leading-none">+</span>
            </div>
            <div className="absolute -bottom-1 -right-1 bg-white border-2 border-[#00c853] rounded-[4px] w-6 h-6 flex items-center justify-center text-[#00c853] font-bold">✓</div>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="text-[32px] font-bold leading-none text-[#1a3a2a]">Farmacerca</span>
              <span className="bg-[#00c853] text-white text-[32px] font-bold px-2 rounded-full leading-none py-1">24h</span>
            </div>
            <p className="text-[20px] font-semibold text-[#1a3a2a] leading-tight">A un mensaje de ti</p>
          </div>
        </div>

        {/* COMPARTIR / DESCARGAR */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <button className="border-2 border-[#00c853] rounded-2xl py-2 flex items-center justify-center gap-2 text-[#00a651] font-medium text-[19px]">
            <span className="bg-[#00c853] text-white w-7 h-7 flex items-center justify-center rounded-[5px] text-sm">↗</span> Compartir
          </button>
          <button className="border-2 border-[#00c853] rounded-2xl py-2 flex items-center justify-center gap-2 text-[#00a651] font-medium text-[19px]">
            <span className="bg-[#00c853] text-white w-7 h-7 flex items-center justify-center rounded-[5px] text-sm">↓</span> Descargar
          </button>
        </div>

        {/* SOY CLIENTE / SOY FARMACIA */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button className="bg-[#00c853] rounded-2xl py-4 flex items-center justify-center gap-2">
            <span className="text-[28px]">👤</span>
            <span className="text-white font-medium text-[21px] leading-tight">Soy<br/>CLIENTE</span>
          </button>
          <button className="bg-[#efefef] rounded-2xl py-3 flex items-center justify-center gap-2">
            <span className="text-[28px]">🏪</span>
            <span className="text-black font-medium text-[21px] leading-tight text-left">Soy FARMACIA<br/>(Prueba)</span>
          </button>
        </div>

        {/* 1º ELIGE - VARIAS CIUDADES CON + */}
        <h2 className="text-[22px] font-medium mb-2">1º Elige tu ciudad o pedanía:</h2>
        <div className="border-2 border-[#00c853] rounded-full flex items-center gap-2 px-3 py-2.5 mb-2">
          <span className="text-[22px]">📌</span>
          <input
            value={ciudadInput}
            onChange={(e) => setCiudadInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") anadirCiudad(); }}
            placeholder="Escribe tu ciudad o pedanía:"
            className="flex-1 outline-none text-[19px] placeholder:text-[#555]"
          />
          <button onClick={anadirCiudad} className="bg-[#e8e8e8] rounded-xl w-10 h-10 flex items-center justify-center text-[26px] shrink-0">+</button>
          <span className="text-black text-[12px]">▼</span>
        </div>

        {ciudades.map((c, i) => (
          <div key={i} className="bg-[#f2f8f2] rounded-xl flex items-center justify-between px-4 py-2 mb-2">
            <span className="text-[18px]">{i + 1}. {c}</span>
            <button onClick={() => setCiudades(ciudades.filter((_, idx) => idx !== i))} className="text-red-500 text-[24px] font-bold">✕</button>
          </div>
        ))}
        {ciudades.length === 0 && (
          <p className="text-[14px] text-gray-500 mb-3">Elige una o varias ciudades para ver sus farmacias.</p>
        )}

        {/* LLAMAR PARA CONSULTAR - TELEFONO PEQUEÑO AZUL CON CIRCULO NEGRO */}
        <div className="flex items-center gap-3 mb-3">
          <span className="w-9 h-9 rounded-full border-2 border-black flex items-center justify-center text-[18px] text-blue-600 shrink-0">📞</span>
          <h2 className="text-[22px] font-medium">Llamar para consultar</h2>
        </div>

        {/* LISTA DE FARMACIAS - 3 LINEAS, FLECHA PEQUEÑA NEGRA */}
        <button
          onClick={() => setMostrarLista(!mostrarLista)}
          className="w-full border rounded-2xl flex items-center gap-3 px-3 py-2.5 mb-3"
        >
          <span className="text-black text-[22px] leading-none">☰</span>
          <span className="flex-1 text-left text-[20px] text-[#444]">Lista de farmacias</span>
          <span className="text-black text-[12px]">{mostrarLista ? "▲" : "▼"}</span>
        </button>

        {mostrarLista && (
          <div className="mb-3">
            {ciudades.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-center text-[15px]">
                👆 Primero elige tu ciudad o pedanía arriba para ver sus farmacias.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border p-3">
                <div className="bg-yellow-100 border border-yellow-300 rounded-xl p-2 text-center text-[13px] font-bold mb-3">
                  ⚠️ MODO PRUEBA - Todos los botones llaman a tu número 634467345 para probar. Los reales están a salvo en Supabase.
                </div>
                <input
                  value={busquedaFarmacia}
                  onChange={(e) => setBusquedaFarmacia(e.target.value)}
                  placeholder="Buscar farmacia en tus ciudades..."
                  className="w-full border rounded-xl p-2.5 text-sm mb-3"
                />
                <p className="text-sm text-gray-500 mb-2">{farmaciasFiltradas.length} farmacias en: {ciudades.join(", ")}</p>
                <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto">
                  {farmaciasFiltradas.map((f, i) => (
                    <div key={i} className="border rounded-xl p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-[14px] truncate">{f.nombre}</p>
                        <p className="text-[12px] text-gray-500">{f.pueblo}</p>
                      </div>
                      <a href="tel:634467345" className="bg-green-600 text-white px-3 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0">
                        📞 Llamar
                      </a>
                    </div>
                  ))}
                  {farmaciasFiltradas.length === 0 && (
                    <p className="text-center text-sm text-gray-500 py-4">No hay farmacias en esas ciudades. Prueba con otra ciudad.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* CHATS */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[28px]">💬</span>
          <h2 className="text-[22px] font-medium">Chats de consultas</h2>
        </div>

        <div className="border rounded-2xl flex items-center gap-2 px-3 py-1.5 mb-3">
          <span className="text-[22px]">🔍</span>
          <input
            value={producto}
            onChange={(e) => setProducto(e.target.value)}
            placeholder="Escribe el producto"
            className="flex-1 outline-none text-[19px] placeholder:text-[#555]"
          />
          <button className="bg-[#e8e8e8] rounded-xl w-11 h-11 flex items-center justify-center text-[28px]">+</button>
          <button onClick={() => { if (producto.trim()) { setLista([...lista, producto]); setProducto(""); } }} className="bg-[#00c853] text-white rounded-xl px-4 py-2.5 text-[20px] font-medium">Listo</button>
        </div>

        {lista.map((item, i) => (
          <div key={i} className="bg-[#f2f8f2] rounded-xl flex items-center justify-between px-4 py-2 mb-4">
            <span className="text-[20px]">{i + 1}. {item}</span>
            <button onClick={() => setLista(lista.filter((_, idx) => idx !== i))} className="text-red-500 text-[28px] font-bold">✕</button>
          </div>
        ))}

        {/* FARMACIAS DE GUARDIA / CERCANAS */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button className="bg-[#dbeeff] border-2 border-[#3b9eff] rounded-2xl p-3 text-center">
            <p className="text-[19px] font-medium leading-tight">🌙 Farmacias de<br/>guardia</p>
            <p className="text-[16px] leading-tight mt-1">Solo guardias de hoy en Maps</p>
          </button>
          <button className="bg-[#e6f9ec] border-2 border-[#00c853] rounded-2xl p-3 text-center">
            <p className="text-[19px] font-medium leading-tight">Farmacias cercanas</p>
            <p className="text-[16px] leading-tight mt-1">Cerca de ti en Maps</p>
            <p className="text-[28px]">📍</p>
          </button>
        </div>

        {/* CONTACTO */}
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
