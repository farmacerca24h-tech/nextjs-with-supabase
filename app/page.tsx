"use client";
import BarraLlamadasMalaga from "./components/BarraLlamadasMalaga";
import { useState } from "react";

export default function Home() {
  const [ciudad, setCiudad] = useState("");
  const [mostrarLlamar, setMostrarLlamar] = useState(false);
  const [mostrarFarmacias, setMostrarFarmacias] = useState(false);
  const [mostrarChats, setMostrarChats] = useState(false);
  const [producto, setProducto] = useState("");

  return (
    <main className="min-h-screen bg-[#f6f8f7] pb-10">
      <div className="max-w-md mx-auto px-4">

        {/* CABECERA - TU LOGO */}
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-2">
            <div className="w-11 h-11 bg-[#0f7a5f] rounded-full flex items-center justify-center relative">
              <span className="text-white text-2xl font-bold leading-none">+</span>
              <span className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] text-[#0f7a5f] font-bold">✓</span>
            </div>
            <div>
              <h1 className="font-bold text-[17px] leading-none">Farmacerca 24h</h1>
              <p className="text-[12px] text-gray-500">A un mensaje de ti</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="border border-[#0f7a5f] text-[#0f7a5f] rounded-full px-3 py-1 text-[12px] font-semibold">↗ Compartir</button>
            <button className="border border-[#0f7a5f] text-[#0f7a5f] rounded-full px-3 py-1 text-[12px] font-semibold">↓ Descargar</button>
          </div>
        </div>

        {/* SOY CLIENTE / SOY FARMACIA */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <button className="bg-[#0f7a5f] text-white rounded-2xl p-4 text-left shadow">
            <p className="text-2xl mb-1">👤</p>
            <p className="font-bold text-[15px]">Soy CLIENTE</p>
            <p className="text-[11px] leading-tight opacity-90">Encuentra tu farmacia y escribe o llama</p>
          </button>
          <button className="bg-white rounded-2xl p-4 text-left border shadow-sm">
            <p className="text-2xl mb-1">🏥</p>
            <p className="font-bold text-[15px]">Soy FARMACIA <span className="text-[11px] font-normal text-gray-500">(Prueba)</span></p>
            <p className="text-[11px] leading-tight text-gray-500">Gestiona tu farmacia</p>
          </button>
        </div>

        <div className="bg-[#e6f4ef] text-[#0f7a5f] text-center text-[13px] rounded-xl py-2 mb-3 font-medium">
          Cerca de ti, siempre abierta
        </div>

        {/* 1º ELIGE TU CIUDAD */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-3">
          <h2 className="font-bold text-[15px] mb-3">1º Elige tu ciudad o pedanía:</h2>
          <label className="text-[13px] text-gray-600">Escribe tu ciudad o pedanía:</label>
          <input
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
            placeholder="Escribe tu ciudad o pedanía:"
            className="w-full border rounded-xl p-3 mt-1 text-sm"
          />
          <button className="w-full bg-[#0f7a5f] text-white rounded-xl p-3 font-bold mt-3">Buscar</button>
          <p className="text-[13px] text-gray-600 mt-3">📍 Málaga, Andalucía</p>
        </div>

        {/* LLAMAR PARA CONSULTAR */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-3">
          <button onClick={() => setMostrarLlamar(!mostrarLlamar)} className="w-full flex items-center justify-between font-bold text-[15px] text-left">
            <span>📞 Llamar para consultar</span>
            <span>{mostrarLlamar ? "▲" : "▼"}</span>
          </button>

          {mostrarLlamar && (
            <div className="mt-3 space-y-2">
              <button onClick={() => setMostrarFarmacias(!mostrarFarmacias)} className="w-full flex items-center justify-between bg-[#f2f2f2] rounded-xl p-3 font-semibold text-sm">
                <span>➕ Farmacias</span>
                <span>{mostrarFarmacias ? "▲" : "▼"}</span>
              </button>

              {mostrarFarmacias && (
                <div className="pt-1">
                  <BarraLlamadasMalaga />
                </div>
              )}

              <button onClick={() => setMostrarChats(!mostrarChats)} className="w-full flex items-center justify-between bg-[#f2f2f2] rounded-xl p-3 font-semibold text-sm">
                <span>💬 Chats de consultas</span>
                <span>{mostrarChats ? "▲" : "▼"}</span>
              </button>

              {mostrarChats && (
                <div className="pt-1">
                  <label className="text-[13px] text-gray-600">Escribe el producto:</label>
                  <input
                    value={producto}
                    onChange={(e) => setProducto(e.target.value)}
                    placeholder="Escribe el producto:"
                    className="w-full border rounded-xl p-3 mt-1 text-sm"
                  />
                  <button className="w-full bg-[#0f7a5f] text-white rounded-xl p-3 font-bold mt-2">Listo</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2º ELIGE UNA FARMACIA */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-3">
          <h2 className="font-bold text-[15px] mb-3">2º Elige una farmacia</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="bg-[#1a4a8a] text-white rounded-2xl p-4 text-left">
              <p className="text-2xl mb-1">🌙</p>
              <p className="font-bold text-[14px] leading-tight">Farmacias de guardia</p>
              <p className="text-[11px] opacity-90">Abiertas ahora</p>
            </button>
            <button className="bg-[#e6f4ef] rounded-2xl p-4 text-left">
              <p className="text-2xl mb-1">📍</p>
              <p className="font-bold text-[14px] leading-tight">Farmacias cercanas</p>
              <p className="text-[11px] text-gray-600">Por distancia</p>
            </button>
          </div>
        </div>

        {/* 3º ESCRÍBELE O LLÁMALA */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-3">
          <h2 className="font-bold text-[15px]">3º Escríbele o llámala</h2>
          <p className="text-[12px] text-gray-500 mb-3">Te atenderá un farmacéutico de tu zona</p>
          <div className="grid grid-cols-2 gap-3">
            <button className="bg-[#25d366] text-white rounded-2xl p-4 font-bold">💬 WhatsApp</button>
            <button className="bg-white border rounded-2xl p-4 font-bold">📞 Llamar</button>
          </div>
        </div>

        {/* 4º FARMACIA HABITUAL */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-3">
          <h2 className="font-bold text-[15px]">4º Escoge tu farmacia habitual</h2>
          <p className="text-[12px] text-gray-500 mb-3">Te avisaremos cuando esté de guardia</p>
          <div className="border rounded-xl p-3 flex items-center justify-between text-sm text-gray-500">
            <span>🔍 Buscar farmacia habitual...</span>
            <span>🔔</span>
          </div>
          <button className="w-full bg-[#0f7a5f] text-white rounded-xl p-3 font-bold mt-3">Buscar farmacia</button>
        </div>

        {/* FARMACIAS DE GUARDIA HOY */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[15px]">Farmacias de guardia hoy</h2>
            <span className="bg-[#e6f4ef] text-[#0f7a5f] text-[11px] font-bold px-2 py-1 rounded-full">● Abiertas ahora</span>
          </div>
          <div className="flex gap-2 mb-3">
            <button className="bg-[#0f7a5f] text-white rounded-full px-4 py-1.5 text-[13px]">Guardia</button>
            <button className="border rounded-full px-4 py-1.5 text-[13px]">Cercanas</button>
            <button className="border rounded-full px-4 py-1.5 text-[13px]">Todas</button>
          </div>
          <p className="text-[13px] text-gray-500 text-center py-3">Selecciona tu ciudad o pedanía para ver las farmacias de guardia</p>
        </div>

        {/* CONTACTO */}
        <div className="bg-[#e6f4ef] rounded-2xl p-4 mb-3">
          <h2 className="font-bold text-[15px] mb-1">Contacto Farmacerca24h:</h2>
          <p className="text-[13px] text-gray-600">¿Dudas? Escríbenos a info@farmacerca24h.com</p>
          <button className="w-full bg-[#0f7a5f] text-white rounded-xl p-3 font-bold mt-3">📱 Descargar app</button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button className="bg-[#0f7a5f] text-white rounded-xl p-3 font-bold">Volver al inicio</button>
          <button className="bg-white border rounded-xl p-3 font-bold">← Atrás</button>
        </div>

      </div>
    </main>
  );
}
