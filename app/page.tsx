app/
  page.tsx                      → orquesta vista cliente/farmacia
components/
  Header.tsx                    → logo + claim + Compartir/Descargar
  StepCity.tsx                  → Paso 1 (selector + geolocalización)
  StepPharmacies.tsx            → Paso 2 (lista con checkbox, teléfono, email, estado abierto/cerrado)
  StepConsult.tsx               → Paso 3 (productos + Enviar)
  StepResponses.tsx             → Respuestas con iconos y "Hace X min"
  Footer.tsx                    → enlaces legales + aviso + pie verde
  Modals.tsx                    → Compartir y Descargar (QR)
lib/
  supabase.ts
  time.ts                       → getAhoraMadrid, getFechaGuardiaActivaMadrid
  festivos.ts
  types.ts
Código nuevo (versión integrada con la foto)
Aquí tienes una versión funcional en un solo archivo para que la pruebes rápido (luego la divides si quieres). Mantiene tu lógica de Supabase, festivos, guardias, WhatsApp, QR y vista farmacia, pero con el layout y flujo de la foto:

tsx
"use client";
import { useState, useEffect, useMemo } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type FarmaciaRow = {
  pharmacy_key: string;
  titular: string;
  direccion: string;
  codigo_postal: string;
  localidad: string;
  sector: string;
  horario_habitual: string;
  service_status: string;
};
type GuardiaRow = {
  id: number;
  fecha: string;
  localidad: string;
  sector: string;
  direccion: string;
  tipo_guardia: string;
  horario: string;
  titular: string;
};

const TELEFONO_PRUEBA = "34634467345";
const EMAIL_CONTACTO = "contacto@farmacerca24h.es";

const PALABRAS_NO_PRODUCTO = [
  "hola","gracias","adios","buenos dias","buenas tardes","buenas noches",
  "que tal","como estas","vale","ok","si","no","por favor","ayuda","duda",
  "prueba","test","asdf","123","xxx",
];

const FESTIVOS_LOCALES: Record<string, string[]> = {
  "Málaga": ["19/8", "8/9"],
  "Coín": ["4/5", "1/6"],
  // ... mantén tu lista completa aquí
};
const FESTIVOS_GENERALES = ["1/1","6/1","28/2","2/4","3/4","1/5","15/8","12/10","2/11","7/12","8/12","25/12"];

function getAhoraMadrid() {
  const ahora = new Date();
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(ahora);
  const get = (t: string) => partes.find((p) => p.type === t)?.value || "00";
  const horaDecimal = Number(get("hour")) + Number(get("minute")) / 60;
  const fecha = `${get("year")}-${get("month")}-${get("day")}`;
  const diaMes = `${Number(get("day"))}/${Number(get("month"))}`;
  return { fecha, horaDecimal, diaMes };
}

function getFechaGuardiaActivaMadrid() {
  const { fecha, horaDecimal } = getAhoraMadrid();
  if (horaDecimal < 9.5) {
    const d = new Date(fecha + "T12:00:00");
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  }
  return fecha;
}

const normalizar = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ");

type Consulta = {
  id: number;
  farmaciaKey: string;
  farmaciaNombre: string;
  productos: string[];
  estado: "pendiente" | "en_stock" | "sin_stock" | "otra_marca" | "bajo_pedido";
  creada: number; // timestamp
};

export default function Page() {
  const [vista, setVista] = useState<"cliente" | "farmacia">("cliente");
  const [localidad, setLocalidad] = useState("");
  const [busquedaCiudad, setBusquedaCiudad] = useState("");
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const [errorCiudad, setErrorCiudad] = useState(false);
  const [farmaciasDb, setFarmaciasDb] = useState<FarmaciaRow[]>([]);
  const [guardiasReales, setGuardiasReales] = useState<GuardiaRow[]>([]);
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);
  const [productos, setProductos] = useState<string[]>([]);
  const [texto, setTexto] = useState("");
  const [errorProducto, setErrorProducto] = useState("");
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [busquedaConsulta, setBusquedaConsulta] = useState("");
  const [mostrarCompartir, setMostrarCompartir] = useState(false);
  const [mostrarDescargar, setMostrarDescargar] = useState(false);
  const [compartido, setCompartido] = useState(false);
  const [urlActual, setUrlActual] = useState("");

  useEffect(() => { try { setUrlActual(window.location.href); } catch {} }, []);

  // Persistencia productos
  useEffect(() => {
    try {
      const g = localStorage.getItem("farmacerca_productos");
      if (g) setProductos(JSON.parse(g));
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem("farmacerca_productos", JSON.stringify(productos)); } catch {}
  }, [productos]);

  // Carga Supabase
  useEffect(() => {
    (async () => {
      const fechaActiva = getFechaGuardiaActivaMadrid();
      const [farmRes, guardRes] = await Promise.all([
        supabase.from("farmacias_malaga")
          .select("pharmacy_key, titular, direccion, codigo_postal, localidad, sector, horario_habitual, service_status")
          .order("localidad", { ascending: true }).range(0, 999),
        supabase.from("guardias_malaga")
          .select("id, fecha, localidad, sector, direccion, tipo_guardia, horario, titular")
          .eq("fecha", fechaActiva).order("tipo_guardia", { ascending: true }),
      ]);
      if (!farmRes.error && farmRes.data) setFarmaciasDb(farmRes.data as FarmaciaRow[]);
      if (!guardRes.error && guardRes.data) setGuardiasReales(guardRes.data as GuardiaRow[]);
    })();
  }, []);

  // Horario según hora/festivo
  const { horaDecimal, diaMes } = getAhoraMadrid();
  const festivosDeCiudad = FESTIVOS_LOCALES[localidad] || [];
  const esFestivo = FESTIVOS_GENERALES.includes(diaMes) || festivosDeCiudad.includes(diaMes);
  const diurno = !esFestivo && horaDecimal >= 9 && horaDecimal < 21.5;
  const guardia = esFestivo || !diurno;
  const modoSoloGuardia = guardia && !diurno;

  const farmaciasLista = farmaciasDb.map((f) => ({
    key: f.pharmacy_key,
    nombre: f.titular || "Farmacia",
    localidad: f.localidad,
    direccion: `${f.direccion}${f.codigo_postal ? ` - ${f.codigo_postal}` : ""}`,
    horario: f.service_status !== "STANDARD" ? f.horario_habitual : "",
    abierta: diurno && f.service_status === "STANDARD",
  }));

  const guardiasLista = guardiasReales.map((g) => ({
    key: `guardia-${g.id}`,
    nombre: g.titular || (g.tipo_guardia === "24H" ? "Farmacia de Guardia 24H" : "Farmacia Horario Ampliado"),
    localidad: g.localidad,
    direccion: `${g.direccion}${g.sector ? ` (${g.sector})` : ""}`,
    horario: g.horario,
    abierta: true,
  }));

  const listaActiva = modoSoloGuardia ? guardiasLista : farmaciasLista;
  const localidades = useMemo(
    () => Array.from(new Set(listaActiva.map((f) => f.localidad))).sort(),
    [listaActiva]
  );

  const filtradas = useMemo(
    () => listaActiva.filter((f) => !localidad || f.localidad === localidad),
    [listaActiva, localidad]
  );

  const sugerencias = busquedaCiudad.trim() === ""
    ? localidades
    : localidades.filter((l) => normalizar(l).includes(normalizar(busquedaCiudad)));

  const seleccionadasLista = filtradas.filter((f) => seleccionadas.includes(f.key));

  const elegirCiudad = (ciudad: string) => {
    setLocalidad(ciudad);
    setBusquedaCiudad(ciudad);
    setMostrarSugerencias(false);
    setErrorCiudad(false);
    const todas = listaActiva.filter((f) => f.localidad === ciudad).map((f) => f.key);
    setSeleccionadas(todas);
  };

  const pedirCiudad = () => {
    if (!localidad) {
      setErrorCiudad(true);
      setMostrarSugerencias(true);
      setTimeout(() => setErrorCiudad(false), 3000);
      return false;
    }
    return true;
  };

  const toggleSeleccion = (key: string) => {
    setSeleccionadas((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const esProductoValido = (txt: string) => {
    const n = normalizar(txt);
    if (n.length < 3) return false;
    if (PALABRAS_NO_PRODUCTO.includes(n)) return false;
    return true;
  };

  const agregarProducto = () => {
    if (!pedirCiudad()) return;
    const limpio = texto.trim();
    if (!limpio) return;
    if (productos.some((p) => normalizar(p) === normalizar(limpio))) {
      setErrorProducto("Ese producto ya lo has puesto, no se repite.");
      setTimeout(() => setErrorProducto(""), 3000);
      return;
    }
    if (!esProductoValido(limpio)) {
      setErrorProducto("Solo puedes escribir un producto de farmacia, por ejemplo: Paracetamol, Ibuprofeno, Synalar...");
      setTimeout(() => setErrorProducto(""), 4000);
      return;
    }
    setErrorProducto("");
    setProductos([...productos, limpio]);
    setTexto("");
  };

  const enviarConsulta = () => {
    if (!pedirCiudad()) return;
    if (productos.length === 0) {
      setErrorProducto("Añade al menos un producto antes de enviar.");
      setTimeout(() => setErrorProducto(""), 3000);
      return;
    }
    const nuevas: Consulta[] = seleccionadasLista.map((f, i) => ({
      id: 1024 + consultas.length + i,
      farmaciaKey: f.key,
      farmaciaNombre: f.nombre,
      productos: [...productos],
      estado: "pendiente",
      creada: Date.now(),
    }));
    setConsultas((prev) => [...nuevas, ...prev]);
  };

  const responderConsulta = (id: number, estado: Consulta["estado"]) => {
    setConsultas((prev) => prev.map((c) => (c.id === id ? { ...c, estado } : c)));
  };

  const contactoWhatsApp = (f: { nombre: string; localidad: string }) => {
    if (!pedirCiudad()) return;
    const textoPlano = `Hola ${f.nombre}, soy cliente de FarmaCerca 24h de ${localidad || f.localidad}. Necesito: ${
      productos.map((p, i) => `${i + 1}. ${p}`).join(", ") || "Consulta general"
    }. ¿Lo tenéis en stock? Gracias.`;
    window.open(`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(textoPlano)}`, "_blank");
  };

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=16a34a&data=${encodeURIComponent(urlActual || "https://farmacerca24h.es")}`;

  const consultasFiltradas = consultas.filter((c) => {
    if (!busquedaConsulta.trim()) return true;
    const q = normalizar(busquedaConsulta);
    return (
      normalizar(c.farmaciaNombre).includes(q) ||
      c.productos.some((p) => normalizar(p).includes(q)) ||
      `#${c.id}`.includes(q)
    );
  });

  const iconoEstado = (estado: Consulta["estado"]) => {
    switch (estado) {
      case "en_stock": return "✅";
      case "sin_stock": return "❌";
      case "otra_marca": return "👁️";
      case "bajo_pedido": return "✏️";
      default: return "⏳";
    }
  };
  const textoEstado = (estado: Consulta["estado"]) => {
    switch (estado) {
      case "en_stock": return "En stock";
      case "sin_stock": return "Sin stock";
      case "otra_marca": return "Otra marca";
      case "bajo_pedido": return "Bajo pedido";
      default: return "Pendiente";
    }
  };
  const tiempoRelativo = (ts: number) => {
    const min = Math.floor((Date.now() - ts) / 60000);
    if (min < 1) return "Hace un momento";
    if (min < 60) return `Hace ${min} min`;
    const h = Math.floor(min / 60);
    return `Hace ${h} h`;
  };

  return (
    <main style={{ maxWidth: 480, width: "100%", margin: "0 auto", padding: 12, fontFamily: "system-ui, sans-serif", background: "#fff", boxSizing: "border-box", overflowX: "hidden" }}>
      {/* HEADER */}
      <header style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "6px 0 10px" }}>
        <img src="/logo.png" alt="FarmaCerca 24h" style={{ height: 110, width: "auto", maxWidth: "100%" }} />
        <p style={{ margin: 0, fontSize: 22, fontWeight: "bold", color: "#111", textAlign: "center" }}>A un mensaje de ti</p>
        <div style={{ display: "flex", gap: 8, width: "100%" }}>
          <button onClick={() => setMostrarCompartir(true)} style={btnSecundario}>↗️ Compartir</button>
          <button onClick={() => setMostrarDescargar(true)} style={btnSecundario}>⬇️ Descargar</button>
        </div>
        {compartido && <p style={{ fontSize: 12, color: "#16a34a", fontWeight: "bold", margin: 0 }}>Elige WhatsApp y mándalo.</p>}
      </header>

      {/* Toggle cliente/farmacia */}
      <div style={{ display: "flex", gap: 8, margin: "4px 0 12px" }}>
        <button onClick={() => setVista("cliente")} style={btnToggle(vista === "cliente", "#16a34a")}>👤 Soy CLIENTE</button>
        <button onClick={() => setVista("farmacia")} style={btnToggle(vista === "farmacia", "#0ea5e9")}>🏪 Soy FARMACIA (Prueba)</button>
      </div>

      {vista === "cliente" && (
        <>
          {/* PASO 1 */}
          <h2 style={tituloPaso}><span style={circuloPaso}>1</span> Elige tu ciudad o pedanía:</h2>
          <div style={{ position: "relative", width: "100%" }}>
            <span style={{ position: "absolute", left: 12, top: 13, fontSize: 18, zIndex: 2 }}>📍</span>
            <input
              value={busquedaCiudad}
              onChange={(e) => { setBusquedaCiudad(e.target.value); setMostrarSugerencias(true); setErrorCiudad(false); if (!e.target.value) setLocalidad(""); }}
              onFocus={() => setMostrarSugerencias(true)}
              placeholder="Buscar por ciudad o pedanía"
              style={{ ...inputStyle, borderColor: errorCiudad && !localidad ? "#dc2626" : "#16a34a", background: errorCiudad && !localidad ? "#fee2e2" : "#f0fdf4" }}
            />
            <button onClick={() => setMostrarSugerencias(!mostrarSugerencias)} style={{ position: "absolute", right: 12, top: 13, background: "transparent", border: "none", color: "#16a34a", fontSize: 14, fontWeight: "bold" }}>▼</button>
            {mostrarSugerencias && (
              <div style={dropdownStyle}>
                {sugerencias.length === 0 && <div style={{ padding: 12, fontSize: 14, color: "#666" }}>No hay ninguna ciudad con ese nombre.</div>}
                {sugerencias.map((l) => (
                  <div key={l} onClick={() => elegirCiudad(l)} style={{ padding: "12px 14px", borderBottom: "1px solid #eee", fontSize: 16, cursor: "pointer", background: localidad === l ? "#f0fdf4" : "#fff", fontWeight: localidad === l ? "bold" : "normal" }}>
                    {l} <span style={{ color: "#16a34a", fontSize: 13 }}>({listaActiva.filter((f) => f.localidad === l).length})</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PASO 2 */}
          <h2 style={tituloPaso}><span style={circuloPaso}>2</span> Selección de las farmacias:</h2>
          <div style={tarjetaPaso}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 20 }}>☰</span>
              <b style={{ flex: 1, fontSize: 16 }}>Lista de farmacias:</b>
              <span style={{ fontSize: 13, color: "#666" }}>Para el chat o para llamar</span>
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
              <div style={{ position: "relative", flex: 1 }}>
                <span style={{ position: "absolute", left: 10, top: 10, fontSize: 16 }}>🔍</span>
                <input placeholder="Buscar por farmacia, dirección, distrito o ubicación" style={{ ...inputStyle, paddingLeft: 34, fontSize: 14 }} />
              </div>
              <button style={{ ...btnPrimario, padding: "0 14px" }}>Listo</button>
            </div>
            {!localidad ? (
              <p style={{ fontSize: 14, textAlign: "center", color: "#666" }}>👆 Primero elige tu ciudad o pedanía arriba.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 360, overflowY: "auto" }}>
                {filtradas.map((f) => {
                  const sel = seleccionadas.includes(f.key);
                  return (
                    <div key={f.key} style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 10, display: "flex", alignItems: "center", gap: 10 }}>
                      <input type="checkbox" checked={sel} onChange={() => toggleSeleccion(f.key)} style={{ width: 22, height: 22, accentColor: "#16a34a" }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <b style={{ fontSize: 15, display: "block" }}>{f.nombre}</b>
                        <span style={{ fontSize: 12, color: "#666", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.direccion}</span>
                        <span style={{ fontSize: 12, color: f.abierta ? "#16a34a" : "#dc2626", fontWeight: "bold" }}>
                          ● {f.abierta ? `Abierta${f.horario ? ` - ${f.horario}` : ""}` : f.horario ? `Guardia - ${f.horario}` : "Cerrada"}
                        </span>
                      </div>
                      <a href={`tel:${TELEFONO_PRUEBA}`} style={{ background: "#0d9488", color: "#fff", padding: "8px 10px", borderRadius: 8, fontSize: 13, fontWeight: "bold", textDecoration: "none", whiteSpace: "nowrap" }}>📞 Llamar</a>
                      <a href={`mailto:${EMAIL_CONTACTO}`} style={{ color: "#0d9488", fontSize: 20, textDecoration: "none" }} title="Email">✉️</a>
                    </div>
                  );
                })}
                {filtradas.length === 0 && <p style={{ fontSize: 13, color: "#666", textAlign: "center" }}>No hay farmacias en {localidad}.</p>}
              </div>
            )}
          </div>

          {/* PASO 3 */}
          <h2 style={{ ...tituloPaso, color: localidad ? "#16a34a" : "#999" }}>
            <span style={{ ...circuloPaso, background: localidad ? "#16a34a" : "#999" }}>3</span> Chats de consultas:
            <span style={{ fontSize: 13, fontWeight: "normal", color: "#666", marginLeft: 6 }}>Preguntar stock de productos en tienda</span>
          </h2>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <span style={{ position: "absolute", left: 10, top: 13, fontSize: 16 }}>🔍</span>
              <input
                value={texto}
                onChange={(e) => { setTexto(e.target.value); setErrorProducto(""); }}
                onKeyDown={(e) => { if (e.key === "Enter") agregarProducto(); }}
                placeholder="Escribe un producto o añade otros productos"
                style={{ ...inputStyle, paddingLeft: 34, paddingRight: 40 }}
              />
              <button onClick={agregarProducto} style={{ position: "absolute", right: 6, top: 6, background: "#e5e7eb", border: "1px solid #d1d5db", borderRadius: 8, width: 34, height: 34, fontSize: 22, fontWeight: "bold", lineHeight: 1 }}>+</button>
            </div>
            <button onClick={enviarConsulta} style={{ ...btnPrimario, padding: "0 16px", height: 46 }}>Enviar</button>
          </div>
          {errorProducto && <p style={errorStyle}>⚠️ {errorProducto}</p>}
          {productos.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {productos.map((p, i) => (
                <span key={i} style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 999, padding: "4px 10px", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 6 }}>
                  {p}
                  <button onClick={() => setProductos(productos.filter((_, x) => x !== i))} style={{ border: "none", background: "none", cursor: "pointer", fontSize: 14 }}>✕</button>
                </span>
              ))}
            </div>
          )}

          {/* RESPUESTAS */}
          <div style={tarjetaPaso}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 22 }}>💬</span>
              <b style={{ flex: 1, fontSize: 16 }}>Respuestas de las farmacias:</b>
              <span style={{ fontSize: 13, color: "#16a34a" }}>▼</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#555", marginBottom: 8, gap: 4, flexWrap: "wrap" }}>
              <span>✅ En stock</span>
              <span>❌ Sin stock</span>
              <span>👁️ Otra marca</span>
              <span>✏️ Bajo pedido</span>
            </div>
            <div style={{ position: "relative", marginBottom: 10 }}>
              <span style={{ position: "absolute", left: 10, top: 10, fontSize: 15 }}>🔍</span>
              <input
                value={busquedaConsulta}
                onChange={(e) => setBusquedaConsulta(e.target.value)}
                placeholder="Buscar consultas por farmacias, productos o consulta"
                style={{ ...inputStyle, paddingLeft: 32, fontSize: 14 }}
              />
            </div>
            {consultasFiltradas.length === 0 && (
              <p style={{ fontSize: 13, color: "#666", textAlign: "center", margin: "8px 0" }}>
                Aún no has enviado consultas. Añade productos y pulsa <b>Enviar</b>.
              </p>
            )}
            {consultasFiltradas.map((c) => (
              <div key={c.id} style={{ borderBottom: "1px solid #eee", padding: "8px 0", display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                <span style={{ fontWeight: "bold" }}>Consulta #{c.id}</span>
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  - {c.farmaciaNombre} - Señalar {iconoEstado(c.estado)} {c.productos[0]}{c.productos.length > 1 ? ` +${c.productos.length - 1}` : ""}
                </span>
                <span style={{ fontSize: 11, color: "#666", whiteSpace: "nowrap" }}>{tiempoRelativo(c.creada)}</span>
              </div>
            ))}
          </div>

          {/* Botones Maps */}
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => { if (!pedirCiudad()) return; window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("farmacia de guardia en " + localidad)}`, "_blank"); }} style={btnMaps("#dbeafe", "#0090ff")}>🌙 Farmacias de guardia →</button>
            <button onClick={() => { if (!pedirCiudad()) return; window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("farmacias en " + localidad)}`, "_blank"); }} style={btnMaps("#e6f7ee", "#16a34a")}>Farmacias cercanas →</button>
          </div>

          {/* Ayuda */}
          <div style={{ background: "#e6f7ee", border: "1.5px solid #16a34a", borderRadius: 10, padding: 8, marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: "0 0 45%" }}>
              <button onClick={() => window.open(`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent("Hola FarmaCerca 24h, tengo una duda, ¿me ayudáis?")}`, "_blank")} style={{ ...btnSecundario, fontSize: 12, padding: "8px 4px" }}>💬 Chat de ayuda →</button>
              <a href={`mailto:${EMAIL_CONTACTO}`} style={{ ...btnSecundario, fontSize: 11, padding: "8px 4px", textDecoration: "none", display: "block", textAlign: "center" }}>✉️ {EMAIL_CONTACTO}</a>
            </div>
            <img src="/logo.png" alt="FarmaCerca 24h" style={{ flex: 1, minWidth: 0, height: 78, objectFit: "contain" }} />
          </div>
        </>
      )}

      {vista === "farmacia" && (
        <div>
          <p style={{ background: "#e0f2fe", padding: 10, borderRadius: 10 }}>
            🏪 <b>Vista FARMACIA - Prueba</b><br />Simula las respuestas a las consultas enviadas.
          </p>
          {consultas.length === 0 && <p style={{ fontSize: 14, color: "#666" }}>No hay consultas todavía. Envía una desde la vista cliente.</p>}
          {consultas.map((c) => (
            <div key={c.id} style={{ border: "1px solid #ccc", borderRadius: 12, padding: 10, marginTop: 10 }}>
              <b>#{c.id} - {c.farmaciaNombre}</b>
              <div style={{ fontSize: 13, margin: "6px 0" }}>{c.productos.map((p, i) => <div key={i}>{i + 1}. {p}</div>)}</div>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => responderConsulta(c.id, "en_stock")} style={btnResp("#16a34a")}>✅ TENGO</button>
                <button onClick={() => responderConsulta(c.id, "sin_stock")} style={btnResp("#ef4444")}>❌ NO TENGO</button>
                <button onClick={() => responderConsulta(c.id, "bajo_pedido")} style={btnResp("#f59e0b")}>✏️ PEDIDO</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FOOTER */}
      <footer style={{ textAlign: "center", padding: "12px 0 6px" }}>
        <div style={{ background: "#e6f7ee", border: "1.5px solid #16a34a", borderRadius: 16, padding: 8, margin: "8px 0", fontWeight: "bold", fontSize: 13 }}>
          Aviso Legal &nbsp;•&nbsp; Privacidad &nbsp;•&nbsp; Términos &nbsp;•&nbsp; Cookies
        </div>
        <p style={{ fontSize: 12 }}>Farmacerca 24 h solo informa de disponibilidad.<br />La venta y dispensación la realiza la farmacia autorizada.</p>
        <p style={{ fontSize: 11, color: "#666" }}>{farmaciasLista.length} farmacias • {localidades.length} ciudades y pedanías</p>
      </footer>
      <div style={{ background: "#00bfa6", color: "#fff", textAlign: "center", padding: "18px 12px 22px", margin: "0 -12px -12px" }}>
        <p style={{ margin: 0, fontSize: 15, fontWeight: "bold" }}>Farmacerca24h, tu buscador de farmacias en Málaga</p>
        <p style={{ margin: "6px 0 0", fontSize: 12, opacity: 0.95 }}>Solo informamos de su localización y stock. No vendemos.</p>
      </div>

      {/* MODAL COMPARTIR */}
      {mostrarCompartir && (
        <div onClick={() => setMostrarCompartir(false)} style={modalOverlay}>
          <div onClick={(e) => e.stopPropagation()}
