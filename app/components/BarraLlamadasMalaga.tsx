"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// ============================================
// INTERRUPTOR DE PRUEBA
// true = todos los botones llaman a TU número para probar
// false = cada botón llama a su farmacia real
// NUNCA borra ni cambia nada en Supabase, solo lee
// ============================================
const MODO_PRUEBA = true;

// TU número para probar - no se guarda en la base de datos
const MI_NUMERO_PRUEBA = "634467345";

type FarmaciaMalaga = {
  pharmacy_key: string;
  titular: string;
  direccion: string;
  lat: number;
  lng: number;
};

// Teléfono real sacado de MALAGA-29002-952339434 -> 952339434
function telefonoRealDe(key: string) {
  const partes = key.split("-");
  return partes[partes.length - 1];
}

function zonaDe(key: string) {
  const partes = key.split("-");
  return partes[1] || "Málaga";
}

export default function BarraLlamadasMalaga() {
  const [todas, setTodas] = useState<FarmaciaMalaga[]>([]);
  const [zona, setZona] = useState("Todas");

  useEffect(() => {
    const cargar = async () => {
      const supabase = createClient();
      // SOLO LEE, nunca borra ni cambia nada
      const { data } = await supabase
        .from("farmacias_malaga")
        .select("pharmacy_key, titular, direccion, lat, lng")
        .order("titular");
      if (data) setTodas(data as FarmaciaMalaga[]);
    };
    cargar();
  }, []);

  const zonas = ["Todas", ...Array.from(new Set(todas.map((f) => zonaDe(f.pharmacy_key)))).sort()];

  const filtradas = todas.filter((f) => zona === "Todas" || zonaDe(f.pharmacy_key) === zona);

  return (
    <div className="w-full bg-white rounded-2xl shadow p-4">
      {MODO_PRUEBA && (
        <p className="bg-yellow-100 text-yellow-800 text-sm font-bold p-2 rounded-lg mb-3 text-center">
          ⚠️ MODO PRUEBA - Todos los botones llaman a tu número 634467345 para probar. Los reales están a salvo en Supabase.
        </p>
      )}

      <h2 className="font-bold text-lg mb-2">
        Llamar a farmacia - Málaga y pedanías ({filtradas.length})
      </h2>

      <select
        value={zona}
        onChange={(e) => setZona(e.target.value)}
        className="w-full border rounded-xl p-3 mb-3"
      >
        {zonas.map((z) => (
          <option key={z} value={z}>
            {z === "Todas" ? "Todas las zonas - Málaga" : `Zona ${z}`}
          </option>
        ))}
      </select>

      <div className="flex flex-col gap-2 max-h-[400px] overflow-auto">
        {filtradas.map((f) => {
          // En prueba: siempre tu número. En real: el teléfono de cada farmacia.
          const telefono = MODO_PRUEBA ? MI_NUMERO_PRUEBA : telefonoRealDe(f.pharmacy_key);

          return (
            <div key={f.pharmacy_key} className="flex items-center justify-between border rounded-xl p-3">
              <div>
                <p className="font-semibold">{f.titular}</p>
                <p className="text-sm text-gray-500">
                  {f.direccion} - CP {zonaDe(f.pharmacy_key)}
                </p>
              </div>
              <a
                href={`tel:${telefono}`}
                className="bg-green-600 text-white px-4 py-2 rounded-full font-bold whitespace-nowrap"
              >
                📞 {telefono}
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
