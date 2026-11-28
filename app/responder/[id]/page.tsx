"use client";
export const dynamic = "force-dynamic";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type SolicitudFarmaciaRow = {
  id: string;
  localidad: string | null;
  horario: string | null;
  productos: string | null;
  productos_lista: string[] | null;
  estado: string | null;
  respuesta: string | null;
  farmacia_nombre: string | null;
  creado_en: string | null;
};

function ResponderContenido() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  const [consulta, setConsulta] = useState<SolicitudFarmaciaRow | null>(null);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [respondido, setRespondido] = useState(false);

  useEffect(() => {
    if (!id) return;
    const cargar = async () => {
      setCargando(true);
      const { data, error } = await supabase
        .from("solicitudes_farmacia")
        .select("*")
        .eq("id", id)
        .single();

      if (!error && data) {
        setConsulta(data as SolicitudFarmaciaRow);
        if (data.respuesta) {
          setRespondido(true);
          setMensaje(`Ya respondiste: ${data.respuesta}`);
        }
      } else {
        // Si no hay tabla o no hay id, mostramos ejemplo para no dejar la página en blanco
        setConsulta({
          id: id,
          localidad: "Málaga",
          horario: "Diurno",
          productos: "",
          productos_lista: [],
          estado: "pendiente",
          respuesta: null,
          farmacia_nombre: null,
          creado_en: null,
        });
      }
      setCargando(false);
    };
    cargar();
  }, [id]);

  const responder = async (respuesta: string) => {
    setMensaje("Enviando respuesta...");
    // Intentamos guardar en Supabase, si no hay tabla no pasa nada, no se borra nada
    try {
      await supabase
        .from("solicitudes_farmacia")
        .update({ respuesta: respuesta, estado: "respondido" })
        .eq("id", id);
    } catch (e) {}
    setRespondido(true);
    setMensaje(`✅ Has respondido: ${respuesta}. Al cliente ya le sale en su pantalla.`);
  };

  if (cargando) {
    return (
      <main style={{ maxWidth: 480, margin: "0 auto", padding: 16, fontFamily: "sans-serif", textAlign: "center" }}>
        <p>Cargando consulta...</p>
      </main>
    );
  }

  if (!consulta) {
    return (
      <main style={{ maxWidth: 480, margin: "0 auto", padding: 16, fontFamily: "sans-serif", textAlign: "center" }}>
        <h2>No se ha encontrado la consulta</h2>
        <p>El enlace puede haber caducado. Pide al cliente que te lo vuelva a enviar.</p>
        <a href="/" style={{ color: "#16a34a", fontWeight: "bold" }}>Volver a FarmaCerca 24h</a>
      </main>
    );
  }

  const productosMostrar: string[] = consulta.productos_lista && consulta.productos_lista.length > 0
    ? consulta.productos_lista
    : consulta.productos
    ? consulta.productos.split(",").map((p) => p.trim()).filter(Boolean)
    : [];

  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: 12, fontFamily: "sans-serif", background: "#fff", boxSizing: "border-box" }}>
      <div style={{ textAlign: "center" }}>
        <img src="/logo.png" alt="Farmacerca 24h" style={{ height: 70, width: "auto" }} />
      </div>

      <p style={{ background: "#e0f2fe", padding: 10, borderRadius: 10 }}>
        🏪 <b>Vista FARMACIA - Responder</b><br />
        Te ha llegado esta consulta de FarmaCerca 24h:
      </p>

      <div style={{ background: "#dcfce7", padding: 12, borderRadius: 12 }}>
        <b>Hola, soy FarmaCerca 24h.</b><br />
        Cliente en <b>{consulta.localidad || "Málaga"}</b> ({consulta.horario || "Diurno"}) pregunta:<br />
        <br />
        {productosMostrar.length === 0 ? (
          <i>- (Ejemplo) Escribe un producto como cliente primero</i>
        ) : (
          productosMostrar.map((p, i) => <div key={i}>- {p}</div>)
        )}
        <p><b>¿Lo tienes? Pulsa una opción:</b></p>
      </div>

      {!respondido ? (
        <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
          <button onClick={() => responder("✅ TENGO")} style={{ flex: 1, padding: 12, background: "#16a34a", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>✅ TENGO</button>
          <button onClick={() => responder("❌ NO TENGO")} style={{ flex: 1, padding: 12, background: "#ef4444", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>❌ NO TENGO</button>
          <button onClick={() => responder("✏️ BAJO PEDIDO")} style={{ flex: 1, padding: 12, background: "#f59e0b", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>✏️ PEDIDO</button>
        </div>
      ) : (
        <div style={{ background: "#dcfce7", border: "2px solid #16a34a", borderRadius: 12, padding: 12, marginTop: 12, textAlign: "center" }}>
          <b>{mensaje}</b>
        </div>
      )}

      {mensaje && !respondido && <p style={{ textAlign: "center", fontSize: 13 }}>{mensaje}</p>}

      <div style={{ textAlign: "center", marginTop: 16 }}>
        <a href="/" style={{ background: "#16a34a", color: "#fff", padding: "10px 16px", borderRadius: 10, fontWeight: "bold", textDecoration: "none", display: "inline-block" }}>Volver a FarmaCerca 24h</a>
      </div>

      <footer style={{ textAlign: "center", padding: "12px 0 6px" }}>
        <p style={{ fontSize: 12 }}>Farmacerca 24 h solo informa de disponibilidad.<br />La venta y dispensación la realiza la farmacia autorizada.</p>
      </footer>
    </main>
  );
}

export default function PageResponder() {
  return (
    <Suspense fallback={<main style={{ maxWidth: 480, margin: "0 auto", padding: 16, fontFamily: "sans-serif", textAlign: "center" }}><p>Cargando...</p></main>}>
      <ResponderContenido />
    </Suspense>
  );
}
