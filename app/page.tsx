"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Farmacia = { nombre: string; telefono: string; pueblo: string; ciudad?: string; };

// --- IA: QUITA TILDES, MINÚSCULAS Y PERDONA FALTAS ---
function normalizar(t: string) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}
// Distancia para intuir aunque lo pongas mal (ej: malga -> malaga)
function seParece(a: string, b: string) {
  const x = normalizar(a), y = normalizar(b);
  if (!x || !y) return false;
  if (y.includes(x) || x.includes(y)) return true;
  // Si comparten casi todas las letras aunque falte o sobre una
  let dif = 0, i = 0, j = 0;
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) { i++; j++; } else { dif++; if (x.length > y.length) i++; else if (y.length > x.length) j++; else { i++; j++; } }
    if (dif > 2) return false;
  }
  dif += Math.abs(x.length - y.length);
  return dif <= 2;
}

const CIUDADES_CONOCIDAS = ["Málaga", "Málaga - Centro", "Málaga - Este", "Málaga - Oeste", "Málaga - Norte", "Vélez-Málaga", "Torre del Mar", "Casarabonela", "Carratraca", "Alozaina", "Pizarra", "Álora", "Coín", "Cártama", "Alhaurín de la Torre", "Alhaurín el Grande", "Fuengirola", "Benalmádena", "Torremolinos", "Marbella", "Ronda", "Antequera", "Nerja", "Torremolinos", "Mijas"];
const PRODUCTOS_CONOCIDOS = ["Synalar", "Paracetamol", "Ibuprofeno", "Amoxicilina", "Omeprazol", "Aspirina", "Dalsy", "Apiretal", "Ventolín", "Enantyum", "Nolotil", "Loratadina", "Cetirizina", "Diazepam", "Augmentine", "Frenadol", "Couldina", "Gelocatil", "Efferalgan", "Bisolvon"];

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

  const anadirCiudad = (valor?: string) => {
    const c = (valor || ciudadInput).trim();
    if (c && !ciudades.includes(c)) setCiudades([...ciudades, c]);
    setCiudadInput("");
  };

  // IA - SUGERENCIAS DE CIUDAD AUNQUE LO PONGAS MAL
  const sugerenciasCiudad = ciudadInput.trim()
    ? CIUDADES_CONOCIDAS.filter((c) => seParece(ciudadInput, c)).filter((c) => !ciudades.includes(c)).slice(0, 5)
    : [];
  // IA - SUGERENCIAS DE PRODUCTO AUNQUE LO PONGAS MAL
  const sugerenciasProducto = producto.trim()
    ? PRODUCTOS_CONOCIDOS.filter((p) => seParece(producto, p)).slice(0, 5)
    : [];
  // IA - FARMACIAS AUNQUE LO PONGAS MAL
  const farmaciasFiltradas = farmacias.filter((f) => {
    if (ciudades.length === 0) return false;
    const zona = (f.pueblo || f.ciudad || "").toLowerCase();
    const coincideCiudad = ciudades.some((c) => zona.includes(c.toLowerCase()) || c.toLowerCase().includes(zona) || seParece(c, zona));
    if (!coincideCiudad) return false;
    if (!busquedaFarmacia.trim()) return true;
    return seParece(busquedaFarmacia, f.nombre) || seParece(busquedaFarmacia, f.pueblo);
  });

  return (
    <main className="min-h-screen bg-white pb-8">
      <div className="max-w-md mx-auto px-4 pt-2">

        {/* LOGO */}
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

        {/* 1º ELIGE - CON IA */}
        <h2 className="text-[22px] font-medium mb-2">1º Elige tu ciudad o pedanía:</h2>
        <div className="border-2 border-[#00c853] rounded-full flex items-center gap-1.5 px-3 py-2.5 mb-1 overflow-hidden">
          <span className="text-[20px] shrink-0">📌</span>
          <input
            value={ciudadInput}
            onChange={(e) => setCiudadInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") anadirCiudad(); }}
            placeholder="Escribe tu ciudad o pedanía:"
            className="flex-1 min-w-0 outline-none text-[17px] placeholder:text-[#555]"
          />
          <button onClick={() => anadirCiudad()} className="bg-[#e8e8e8] rounded-xl w-9 h-9 flex items-center justify-center text-[22px] shrink-0">+</button>
          <span className="text-black text-[10px] shrink-0">▼</span>
        </div>
        {/* IA - ¿QUERÍAS DECIR...? CIUDAD */}
        {sugerenciasCiudad.length > 0 && (
          <div className="bg-white border rounded-xl shadow mb-2 overflow-hidden">
            <p className="text-[12px] text-gray-500 px-3 pt-2">✨ IA - ¿Querías decir...?</p>
            {sugerenciasCiudad.map((s) => (
              <button key={s} onClick={() => anadirCiudad(s)} className="w-full text-left px-3 py-2 text-[17px] hover:bg-green-50 border-t">
                ✨ {s}
              </button>
            ))}
          </div>
        )}

        {ciudades.map((c, i) => (
          <div key={i} className="bg-[#f2f8f2] rounded-xl flex items-center justify-between px-4 py-2 mb-2">
            <span className="text-[18px]">{i + 1}. {c}</span>
            <button onClick={() => setCiudades(ciudades.filter((_, idx) => idx !== i))} className="text-red-500 text-[24px] font-bold">✕</button>
          </div>
        ))}
        {ciudades.length === 0 && (
          <p className="text-[14px] text-gray-500 mb-3">Elige una o varias ciudades para ver sus farmacias.</p>
        )}

        {/* LLAMAR */}
        <div className="flex items-center gap-3 mb-3">
          <span className="w-9 h-9 rounded-full border-2 border-black flex items-center justify-center shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#2563eb"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
          </span>
          <h2 className="text-[22px] font-medium">Llamar para consultar</h2>
        </div>

        <button onClick={() => setMostrarLista(!mostrarLista)} className="w-full border rounded-2xl flex items-center gap-3 px-3 py-2.5 mb-3">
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
                  className="w-full border rounded-xl p-2.5 text-sm mb-2"
                />
                {/* IA - SUGERENCIA EN BUSCADOR FARMACIA */}
                {busquedaFarmacia.trim() && farmaciasFiltradas.length === 0 && (
                  <p className="text-[13px] text-gray-500 mb-2">✨ IA: No lo encuentro tal cual, prueba con otra forma de escribirlo, que yo lo intuyo.</p>
                )}
                <p className="text-sm text-gray-500 mb-2">{farmaciasFiltradas.length} farmacias en: {ciudades.join(", ")}</p>
                <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto">
                  {farmaciasFiltradas.map((f, i) => (
                    <div key={i} className="border rounded-xl p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-[14px] truncate">{f.nombre}</p>
                        <p className="text-[12px] text-gray-500">{f.pueblo}</p>
                      </div>
                      <a href="tel:634467345" className="bg-green-600 text-white px-3 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0">📞 Llamar</a>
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

        {/* CHATS - CON IA */}
        <div className="flex items-center gap-2 mb-2">
          <span className="w-9 h-9 rounded-full border-2 border-black flex items-center justify-center text-[16px] shrink-0">•••</span>
          <h2 className="text-[22px] font-medium">Chats de consultas</h2>
        </div>

        <div className="border rounded-2xl flex items-center gap-1.5 px-2.5 py-1.5 mb-1 overflow-hidden">
          <span className="text-[20px] shrink-0">🔍</span>
          <input
            value={producto}
            onChange={(e) => setProducto(e.target.value)}
            placeholder="Escribe el producto"
            className="flex-1 min-w-0 outline-none text-[17px] placeholder:text-[#555]"
          />
          <button className="bg-[#e8e8e8] rounded-xl w-9 h-9 flex items-center justify-center text-[22px] shrink-0">+</button>
          <button onClick={() => { if (producto.trim()) { setLista([...lista, producto]); setProducto(""); } }} className="bg-[#00c853] text-white rounded-xl px-3 py-2 text-[17px] font-medium shrink-0">Listo</button>
        </div>
        {/* IA - ¿QUERÍAS DECIR...? PRODUCTO */}
        {sugerenciasProducto.length > 0 && (
          <div className="bg-white border rounded-xl shadow mb-2 overflow-hidden">
            <p className="text-[12px] text-gray-500 px-3 pt-2">✨ IA - ¿Querías decir...?</p>
            {sugerenciasProducto.map((s) => (
              <button key={s} onClick={() => { setProducto(s); }} className="w-full text-left px-3 py-2 text-[17px] hover:bg-green-50 border-t">
                ✨ {s}
              </button>
            ))}
          </div>
        )}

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
