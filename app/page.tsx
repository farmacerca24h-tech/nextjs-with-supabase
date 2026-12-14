"use client";
import BarraLlamadasMalaga from "./components/BarraLlamadasMalaga";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, MapPin, Phone, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Farmacia = {
  id?: number;
  nombre: string;
  telefono: string;
  pueblo: string;
  direccion?: string;
  horario?: string;
  latitud?: number;
  longitud?: number;
  distancia_km?: number;
  distancia_metros?: number;
};

const farmaciasEjemplo: Farmacia[] = [
  {
    nombre: "Farmacia de guardia - Casarabonela",
    telefono: "952 87 50 00",
    pueblo: "Casarabonela",
    direccion: "Casarabonela",
    horario: "24 horas",
  },
  {
    nombre: "Farmacia de guardia - Carratraca",
    telefono: "952 48 90 00",
    pueblo: "Carratraca",
    direccion: "Carratraca",
    horario: "24 horas",
  },
  {
    nombre: "Farmacia de guardia - Alozaina",
    telefono: "952 48 00 00",
    pueblo: "Alozaina",
    direccion: "Alozaina",
    horario: "24 horas",
  },
  {
    nombre: "Farmacia de guardia - Pizarra",
    telefono: "952 48 40 00",
    pueblo: "Pizarra",
    direccion: "Pizarra",
    horario: "24 horas",
  },
];

export default function Home() {
  const [farmacias, setFarmacias] = useState<Farmacia[]>(farmaciasEjemplo);
  const [busqueda, setBusqueda] = useState("");
  const [pueblo, setPueblo] = useState("Todos");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.from("farmacias").select("*").limit(100);
        if (data && data.length > 0) {
          setFarmacias(data as Farmacia[]);
        }
      } catch (e) {
        // Si falla Supabase, se quedan las de ejemplo
      }
    };
    cargar();
  }, []);

  const pueblos = ["Todos", ...Array.from(new Set(farmacias.map((f) => f.pueblo).filter(Boolean)))].sort();

  const filtradas = farmacias.filter((f) => {
    const coincidePueblo = pueblo === "Todos" || f.pueblo === pueblo;
    const texto = busqueda.toLowerCase();
    const coincideBusqueda =
      !texto ||
      f.nombre.toLowerCase().includes(texto) ||
      f.pueblo.toLowerCase().includes(texto);
    return coincidePueblo && coincideBusqueda;
  });

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-center mb-1">FarmaCerca 24h</h1>
        <p className="text-center text-gray-500 mb-4">Farmacias de guardia cerca de ti</p>

        {/* BARRA DE LLAMADAS - MÁLAGA Y PEDANÍAS - MODO PRUEBA 634467345 */}
        <BarraLlamadasMalaga />

        <div className="bg-white rounded-2xl shadow p-4 mt-4">
          <div className="flex gap-2 mb-3">
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar farmacia o pueblo..."
              className="flex-1 border rounded-xl p-3"
            />
          </div>

          <select
            value={pueblo}
            onChange={(e) => setPueblo(e.target.value)}
            className="w-full border rounded-xl p-3 mb-3"
          >
            {pueblos.map((p) => (
              <option key={p} value={p}>
                {p === "Todos" ? "Todos los pueblos" : p}
              </option>
            ))}
          </select>

          <p className="text-sm text-gray-500 mb-3">{filtradas.length} farmacias</p>

          <div className="flex flex-col gap-3">
            {filtradas.map((f, i) => (
              <div key={i} className="border rounded-xl p-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{f.nombre}</p>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin size={14} /> {f.pueblo} {f.direccion ? `- ${f.direccion}` : ""}
                  </p>
                  {f.horario && (
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock size={14} /> {f.horario}
                    </p>
                  )}
                </div>
                <a
                  href={`tel:${f.telefono.replace(/\s/g, "")}`}
                  className="bg-green-600 text-white px-4 py-2 rounded-full font-bold whitespace-nowrap flex items-center gap-1"
                >
                  <Phone size={16} /> {f.telefono}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
