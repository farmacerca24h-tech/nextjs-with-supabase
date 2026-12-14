"use client";
import BarraLlamadasMalaga from "./components/BarraLlamadasMalaga";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Home() {
  const [ciudad, setCiudad] = useState("Málaga");
  const [mostrarLlamar, setMostrarLlamar] = useState(false);
  const [mostrarFarmaciasLlamar, setMostrarFarmaciasLlamar] = useState(false);
  const [mostrarChats, setMostrarChats] = useState(false);

  return (
    <main className="min-h-screen bg-gray-50 pb-10">
      <div className="max-w-md mx-auto px-4">

        {/* CABECERA */}
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-teal-700 rounded-xl flex items-center justify-center text-white text-2xl font-bold">✚</div>
            <div>
              <h1 className="font-bold text-lg leading-none">Farmacerca 24h</h1>
              <p className="text-xs text-gray-500">A un mensaje de ti</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="border rounded-full px-3 py-1 text-sm">↗ Compartir</button>
            <button className="border rounded-full px-3 py-1 text-sm">↓ Descargar</button>
          </div>
        </div>

        {/* SOY CLIENTE / SOY FARMACIA */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button className="bg-teal-700 text-white rounded-2xl p-4 text-left">
            <p className="text-2xl">👤</p>
            <p className="font-bold">Soy CLIENTE</p>
            <p className="text-xs opacity-80">Encuentra tu farmacia y escribe o llama</p>
          </button>
          <button className="bg-white border rounded-2xl p-4 text-left">
            <p className="text-2xl">🏥</p>
            <p className="font-bold">Soy FARMACIA</p>
            <p className="text-xs text-gray-500">Gestiona tu farmacia</p>
          </button>
        </div>

        <div className="bg-blue-50 text-blue-700 text-center text-sm rounded-xl py-2 mb-4">
          Cerca de ti, siempre abierta
        </div>

        {/* 1º ELIGE TU CIUDAD */}
        <div className="bg-white rounded-2xl shadow p-4 mb-4">
          <h2 className="font-bold mb-3">1º Elige tu ciudad o pedanía</h2>
          <label className="text-sm text-gray-500">Ciudad o pedanía</label>
          <select
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
            className="w-full border rounded-xl p-3 mt-1"
          >
            <option>Málaga</option>
            <option>Málaga - Centro</option>
            <option>Málaga - Este</option>
            <option>Málaga - Oeste</option>
          </select>
          <p className="text-sm text-gray-500 mt-2">📍 Málaga, Andalucía</p>
        </div>

        {/* LLAMAR PARA CONSULTAR */}
        <div className="bg-white rounded-2xl shadow p-4 mb-4">
          <button
            onClick={() => setMostrarLlamar(!mostrarLlamar)}
            className="w-full flex items-center justify-between font-bold text-left"
          >
            <span>📞 Llamar para consultar</span>
            <span>{mostrarLlamar ? "▲" : "▼"}</span>
          </button>

          {mostrarLlamar && (
            <div className="mt-3">
              <button
                onClick={() => setMostrarFarmaciasLlamar(!mostrarFarmaciasLlamar)}
                className="w-full flex items-center justify-between bg-gray-100 rounded-xl p-3 font-semibold"
              >
                <span>➕ Farmacias</span>
                <span>{mostrarFarmaciasLlamar ? "▲" : "▼"}</span>
              </button>

              {mostrarFarmaciasLlamar && (
                <div className="mt-3">
                  {/* AQUÍ VA LA BARRA - MÁLAGA Y PEDANÍAS - MODO PRUEBA 634467345 */}
                  <BarraLlamadasMalaga />
                </div>
              )}

              <button
                onClick={() => setMostrarChats(!mostrarChats)}
                className="w-full flex items-center justify-between bg-gray-100 rounded-xl p-3 font-semibold mt-2"
              >
                <span>💬 Chats de consultas</span>
                <span>{mostrarChats ? "▲" : "▼"}</span>
              </button>
              {mostrarChats && (
                <div className="mt-3 space-y-2">
                  <button className="w-full bg-green-100 text-green-800 rounded-xl p-3 font-semibold text-left">💬 Chat de consultas</button>
                  <button className="w-full bg-green-600 text-white rounded-xl p-3 font-semibold text-left">📞 952 000 000 - Llamar</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2º ELIGE UNA FARMACIA */}
        <div className="bg-white rounded-2xl shadow p-4 mb-4">
          <h2 className="font-bold mb-3">2º Elige una farmacia</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="bg-teal-700 text-white rounded-2xl p-4 text-left">
              <p className="text-2xl">🌙</p>
              <p className="font-bold">Farmacias de guardia</p>
              <p className="text-xs opacity-80">Abiertas ahora</p>
            </button>
            <button className="bg-white border rounded-2xl p-4 text-left">
              <p className="text-2xl">📍</p>
              <p className="font-bold">Farmacias cercanas</p>
              <p className="text-xs text-gray-500">Por distancia</p>
            </button>
          </div>
        </div>

        {/* 3º ESCRÍBELE O LLÁMALA */}
        <div className="bg-white rounded-2xl shadow p-4 mb-4">
          <h2 className="font-bold mb-1">3º Escríbele o llámala</h2>
          <p className="text-sm text-gray-500 mb-3">Te atenderá un farmacéutico de tu zona</p>
          <div className="grid grid-cols-2 gap-3">
            <button className="bg-green-600 text-white rounded-2xl p-4 font-bold">💬 WhatsApp</button>
            <button className="bg-white border rounded-2xl p-4 font-bold">📞 Llamar</button>
          </div>
        </div>

        {/* 4º FARMACIA HABITUAL */}
        <div className="bg-white rounded-2xl shadow p-4 mb-4">
          <h2 className="font-bold mb-1">4º Escoge tu farmacia habitual</h2>
          <p className="text-sm text-gray-500 mb-3">Te avisaremos cuando esté de guardia</p>
          <div className="border rounded-xl p-3 flex items-center justify-between">
            <span>🔍 Buscar farmacia habitual...</span>
            <span>🔔</span>
          </div>
          <button className="w-full bg-teal-700 text-white rounded-xl p-3 font-bold mt-3">
            Buscar farmacia
          </button>
        </div>

        {/* FARMACIAS DE GUARDIA HOY */}
        <div className="bg-white rounded-2xl shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold">Farmacias de guardia hoy</h2>
            <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">● Abiertas ahora</span>
          </div>
          <div className="flex gap-2 mb-3">
            <button className="bg-teal-700 text-white rounded-full px-4 py-1 text-sm">Guardia</button>
            <button className="border rounded-full px-4 py-1 text-sm">Cercanas</button>
            <button className="border rounded-full px-4 py-1 text-sm">Todas</button>
          </div>
          <p className="text-sm text-gray-500 text-center py-4">Selecciona tu ciudad o pedanía para ver las farmacias de guardia</p>
        </div>

      </div>
    </main>
  );
}
