"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const TIMEOUT_MINUTOS = 15;

type EstadoProducto = "en_stock" | "sin_stock" | "otra_marca" | "bajo_pedido";

type SolicitudFarmaciaRow = {
  id: string;
  consulta_grupo_id: string | null;
  localidad: string | null;
  horario: string | null;
  farmacia_key: string | null;
  farmacia_nombre: string | null;
  farmacia_direccion: string | null;
  productos: string[] | null;
  respuestas: Record<string, EstadoProducto> | null;
  nota_farmacia: string | null;
  estado: string | null;
  created_at: string;
  responded_at: string | null;
};

const OPCIONES: {
  valor: EstadoProducto;
  etiqueta: string;
  colorActivo: string;
  fondoActivo: string;
}[] = [
  { valor: "en_stock", etiqueta: "✓ En stock", colorActivo: "#166534", fondoActivo: "#dcfce7" },
  { valor: "otra_marca", etiqueta: "👁️ Otra marca", colorActivo: "#0369a1", fondoActivo: "#e0f2fe" },
  { valor: "bajo_pedido", etiqueta: "✏️ Bajo pedido", colorActivo: "#92400e", fondoActivo: "#fef3c7" },
  { valor: "sin_stock", etiqueta: "✗ Sin stock", colorActivo: "#991b1b", fondoActivo: "#fee2e2" },
];

function formatearRestante(ms: number): string {
  const totalSeg = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSeg / 60);
  const seg = totalSeg % 60;
  return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
}

function ResponderContenido() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  const [consulta, setConsulta] = useState<SolicitudFarmaciaRow | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);

  const [seleccion, setSeleccion] = useState<Record<string, EstadoProducto>>({});
  const [nota, setNota] = useState("");
  const [ahoraMs, setAhoraMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setAhoraMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!id) {
      setErrorCarga("Identificador de consulta no válido.");
      setCargando(false);
      return;
    }

    const cargar = async () => {
      setCargando(true);
      setErrorCarga("");
      const { data, error } = await supabase
        .from("solicitudes_farmacias")
        .select(
          "id, consulta_grupo_id, localidad, horario, farmacia_key, farmacia_nombre, farmacia_direccion, productos, respuestas, nota_farmacia, estado, created_at, responded_at"
        )
        .eq("id", id)
        .single();

      if (error || !data) {
        setErrorCarga(error?.message || "No se encontró la consulta.");
        setConsulta(null);
      } else {
        const fila = data as SolicitudFarmaciaRow;
        setConsulta(fila);
        if (fila.respuestas && typeof fila.respuestas === "object") {
          setSeleccion(fila.respuestas);
        }
        if (fila.nota_farmacia) {
          setNota(fila.nota_farmacia);
        }
      }
      setCargando(false);
    };

    cargar();
  }, [id]);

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
        <p style={{ color: "#991b1b", fontSize: 13 }}>{errorCarga}</p>
        <a href="/" style={{ color: "#16a34a", fontWeight: "bold" }}>
          Volver a FarmaCerca 24h
        </a>
      </main>
    );
  }

  const productosLista = Array.isArray(consulta.productos) ? consulta.productos : [];
  const expiraMs = new Date(consulta.created_at).getTime() + TIMEOUT_MINUTOS * 60 * 1000;
  const restanteMs = expiraMs - ahoraMs;
  const yaRespondida = consulta.estado === "respondido" || Boolean(consulta.responded_at);
  const caducada = !yaRespondida && restanteMs <= 0;

  const todosMarcados =
    productosLista.length > 0 && productosLista.every((p) => Boolean(seleccion[p]));

  const guardarRespuesta = async (respuestasFinales: Record<string, EstadoProducto>) => {
    if (Date.now() > expiraMs) {
      setErrorEnvio("Esta consulta ha superado el tiempo límite de 15 minutos.");
      return;
    }

    setEnviando(true);
    setErrorEnvio("");
    const ahoraIso = new Date().toISOString();

    const { error } = await supabase
      .from("solicitudes_farmacias")
      .update({
        respuestas: respuestasFinales,
        nota_farmacia: nota.trim() || null,
        estado: "respondido",
        responded_at: ahoraIso,
      })
      .eq("id", consulta.id);

    setEnviando(false);

    if (error) {
      setErrorEnvio(`No se pudo guardar la respuesta: ${error.message}`);
      return;
    }

    setConsulta({
      ...consulta,
      respuestas: respuestasFinales,
      nota_farmacia: nota.trim() || null,
      estado: "respondido",
      responded_at: ahoraIso,
    });
  };

  const marcarNinguno = () => {
    const todosSinStock: Record<string, EstadoProducto> = {};
    for (const prod of productosLista) {
      todosSinStock[prod] = "sin_stock";
    }
    setSeleccion(todosSinStock);
    guardarRespuesta(todosSinStock);
  };

  return (
    <main
      style={{
        maxWidth: 480,
        margin: "0 auto",
        padding: 12,
        fontFamily: "sans-serif",
        background: "#fff",
        boxSizing: "border-box",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 8 }}>
        <img src="/logo.png" alt="FarmaCerca 24h" style={{ height: 70, width: "auto" }} />
      </div>

      <div
        style={{
          background: "#e0f2fe",
          border: "1.5px solid #0369a1",
          padding: 10,
          borderRadius: 10,
          marginBottom: 10,
          fontSize: 13,
        }}
      >
        <b>🏪 {consulta.farmacia_nombre || "Farmacia"}</b>
        {consulta.farmacia_direccion && (
          <div style={{ color: "#334155", marginTop: 2 }}>{consulta.farmacia_direccion}</div>
        )}
        <div style={{ marginTop: 4 }}>
          Cliente en <b>{consulta.localidad || "Málaga"}</b> ({consulta.horario || "Diurno"})
        </div>
      </div>

      {!yaRespondida && !caducada && (
        <div
          style={{
            background: "#fef3c7",
            border: "1.5px solid #f59e0b",
            borderRadius: 10,
            padding: 8,
            textAlign: "center",
            fontWeight: "bold",
            fontSize: 13,
            marginBottom: 10,
          }}
        >
          ⏳ Tiempo restante para responder: {formatearRestante(restanteMs)}
        </div>
      )}

      {caducada && (
        <div
          style={{
            background: "#fee2e2",
            border: "1.5px solid #dc2626",
            borderRadius: 10,
            padding: 12,
            textAlign: "center",
            color: "#991b1b",
            fontWeight: "bold",
            marginBottom: 10,
          }}
        >
          ⏰ Han pasado más de {TIMEOUT_MINUTOS} minutos. Esta consulta ya ha caducado y se ha cerrado como sin respuesta.
        </div>
      )}

      {yaRespondida && (
        <div
          style={{
            background: "#dcfce7",
            border: "2px solid #16a34a",
            borderRadius: 12,
            padding: 12,
            marginBottom: 12,
            textAlign: "center",
          }}
        >
          <b>✅ Respuesta enviada al cliente.</b>
          <div style={{ fontSize: 12, marginTop: 4, color: "#166534" }}>
            Si confirmaste disponibilidad en algún producto, el cliente podrá escribirte ahora por WhatsApp.
          </div>
        </div>
      )}

      <p style={{ fontWeight: "bold", fontSize: 15, margin: "8px 0" }}>
        Marca la disponibilidad de cada producto:
      </p>

      {productosLista.map((prod, idx) => {
        const estadoActual = seleccion[prod];
        return (
          <div
            key={`${prod}-${idx}`}
            style={{
              border: "1.5px solid #bbf7d0",
              background: "#f0fdf4",
              borderRadius: 12,
              padding: 10,
              marginBottom: 10,
            }}
          >
            <div style={{ fontWeight: "bold", fontSize: 15, marginBottom: 8 }}>
              {idx + 1}. {prod}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {OPCIONES.map((op) => {
                const activo = estadoActual === op.valor;
                return (
                  <button
                    key={op.valor}
                    type="button"
                    disabled={yaRespondida || caducada || enviando}
                    onClick={() => setSeleccion((prev) => ({ ...prev, [prod]: op.valor }))}
                    style={{
                      padding: "9px 6px",
                      borderRadius: 8,
                      border: activo ? `2px solid ${op.colorActivo}` : "1px solid #d1d5db",
                      background: activo ? op.fondoActivo : "#fff",
                      color: activo ? op.colorActivo : "#374151",
                      fontWeight: activo ? "bold" : "normal",
                      fontSize: 12,
                      cursor: yaRespondida || caducada ? "default" : "pointer",
                    }}
                  >
                    {op.etiqueta}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {!yaRespondida && !caducada && (
        <>
          <textarea
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder="Nota opcional (ej. tengo genérico equivalente o llega mañana a las 10:00)"
            rows={2}
            style={{
              width: "100%",
              padding: 10,
              borderRadius: 10,
              border: "1.5px solid #d1d5db",
              fontSize: 13,
              boxSizing: "border-box",
              marginBottom: 10,
            }}
          />

          {errorEnvio && (
            <p
              style={{
                background: "#fee2e2",
                border: "1px solid #dc2626",
                color: "#991b1b",
                padding: 8,
                borderRadius: 8,
                fontSize: 12,
                fontWeight: "bold",
                marginBottom: 10,
              }}
            >
              ⚠️ {errorEnvio}
            </p>
          )}

          <button
            type="button"
            disabled={!todosMarcados || enviando}
            onClick={() => guardarRespuesta(seleccion)}
            style={{
              width: "100%",
              padding: 13,
              borderRadius: 10,
              border: "none",
              background: todosMarcados ? "#16a34a" : "#9ca3af",
              color: "#fff",
              fontWeight: "bold",
              fontSize: 15,
              cursor: todosMarcados && !enviando ? "pointer" : "not-allowed",
              marginBottom: 8,
            }}
          >
            {enviando ? "Enviando..." : "✅ Enviar respuesta"}
          </button>

          <button
            type="button"
            disabled={enviando}
            onClick={marcarNinguno}
            style={{
              width: "100%",
              padding: 11,
              borderRadius: 10,
              border: "1.5px solid #dc2626",
              background: "#fff",
              color: "#dc2626",
              fontWeight: "bold",
              fontSize: 14,
              cursor: enviando ? "not-allowed" : "pointer",
            }}
          >
            ❌ No tengo ninguno
          </button>
        </>
      )}

      <footer style={{ textAlign: "center", padding: "16px 0 6px" }}>
        <p style={{ fontSize: 12, color: "#555" }}>
          FarmaCerca 24h solo informa de disponibilidad.
          <br />
          La venta y dispensación la realiza la farmacia autorizada.
        </p>
      </footer>
    </main>
  );
}

export default function PageResponder() {
  return (
    <Suspense
      fallback={
        <main style={{ maxWidth: 480, margin: "0 auto", padding: 16, fontFamily: "sans-serif", textAlign: "center" }}>
          <p>Cargando...</p>
        </main>
      }
    >
      <ResponderContenido />
    </Suspense>
  );
}
