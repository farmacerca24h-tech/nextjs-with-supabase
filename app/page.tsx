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
  creada: number;
};

/* ---------- ESTILOS (paleta de la foto) ---------- */
const C = {
  teal: "#0fb9a3",
  tealDark: "#0b8f7e",
  tealSoft: "#e6f7f4",
  navy: "#0b2b3a",
  green: "#2ecc71",
  red: "#e74c3c",
  border: "#1f4e5a",
  muted: "#4b6b78",
};

const S: Record<string, React.CSSProperties> = {
  phone: { maxWidth: 430, width: "100%", margin: "0 auto", padding: "14px 14px 0", background: "#fff", fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif", color: C.navy, boxSizing: "border-box", overflowX: "hidden" },
  header: { display: "flex", flexDirection: "column", alignItems: "center", gap: 10 },
  brand: { display: "flex", alignItems: "center", gap: 10 },
  brandName: { fontSize: 32, fontWeight: 800, letterSpacing: "-.5px", color: C.navy, lineHeight: 1, display: "flex", alignItems: "center", gap: 6 },
  brand24: { background: C.teal, color: "#fff", fontSize: 17, fontWeight: 800, padding: "3px 10px", borderRadius: 999, border: "2px solid #d7f5ef", transform: "translateY(-4px)" },
  claim: { fontSize: 20, fontWeight: 600, color: C.navy, marginTop: 2 },
  actions: { display: "flex", gap: 14, width: "100%", justifyContent: "center", marginTop: 2 },
  btnOutline: { display: "inline-flex", alignItems: "center", gap: 8, border: `2px solid ${C.navy}`, background: "#fff", color: C.navy, fontSize: 15, fontWeight: 700, padding: "9px 22px", borderRadius: 999, cursor: "pointer" },
  stepTitle: { display: "flex", alignItems: "center", gap: 9, fontSize: 19, fontWeight: 800, color: C.navy, margin: "16px 0 8px" },
  stepNum: { width: 28, height: 28, borderRadius: "50%", background: C.teal, color: "#fff", fontSize: 15, fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto" },
  stepSub: { fontSize: 14, fontWeight: 500, color: C.muted, marginLeft: 4 },
  field: { display: "flex", alignItems: "center", gap: 10, border: `2px solid ${C.border}`, borderRadius: 16, padding: "10px 14px", background: "#fff" },
  input: { border: "none", outline: "none", flex: 1, fontSize: 15, color: C.navy, background: "transparent", minWidth: 0 },
  chev: { fontSize: 16, color: C.navy },
  card: { border: `2px solid ${C.border}`, borderRadius: 16, padding: 12, background: "#fff", marginTop: 4 },
  cardHead: { display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 800, color: C.navy, marginBottom: 10 },
  cardSub: { fontSize: 14, fontWeight: 500, color: C.muted },
  searchRow: { display: "flex", gap: 8, alignItems: "stretch" },
  pinBtn: { width: 46, border: `2px solid ${C.border}`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, background: "#fff", cursor: "pointer" },
  btnSolid: { background: C.teal, border: "none", color: "#fff", fontWeight: 800, fontSize: 15, padding: "0 18px", borderRadius: 12, cursor: "pointer", whiteSpace: "nowrap" },
  pharm: { display: "flex", alignItems: "center", gap: 10, padding: "10px 4px", borderBottom: "1px solid #e3eef0" },
  check: { width: 26, height: 26, border: `2px solid ${C.tealDark}`, borderRadius: 6, background: C.tealSoft, display: "flex", alignItems: "center", justifyContent: "center", color: C.tealDark, fontWeight: 900, fontSize: 16, flex: "0 0 auto", cursor: "pointer" },
  pharmInfo: { flex: 1, minWidth: 0 },
  pharmName: { fontSize: 15, fontWeight: 800, color: C.navy },
  pharmStatus: { fontSize: 13, color: C.muted, display: "flex", alignItems: "center", gap: 6, marginTop: 2 },
  callBtn: { display: "inline-flex", alignItems: "center", gap: 6, background: C.teal, color: "#fff", textDecoration: "none", fontSize: 13, fontWeight: 800, padding: "8px 12px", borderRadius: 10, whiteSpace: "nowrap" },
  email: { display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: C.navy, textDecoration: "none", lineHeight: 1.15, maxWidth: 92, flex: "0 0 auto" },
  sendRow: { display: "flex", gap: 8, alignItems: "stretch" },
  plusBtn: { width: 38, height: 38, border: `2px solid ${C.border}`, borderRadius: 10, background: "#fff", fontSize: 22, fontWeight: 700, color: C.navy, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" },
  sendBtn: { background: C.teal, border: "none", color: "#fff", fontWeight: 800, fontSize: 16, padding: "0 20px", borderRadius: 12, cursor: "pointer" },
  legend: { display: "flex", flexWrap: "wrap", gap: "10px 14px", fontSize: 13, color: C.navy, margin: "2px 0 10px" },
  consulta: { display: "flex", alignItems: "center", gap: 8, padding: "9px 0", borderBottom: "1px solid #e3eef0", fontSize: 13 },
  time: { fontSize: 11, color: C.muted, whiteSpace: "nowrap" },
  footer: { background: C.teal, color: "#fff", margin: "16px -14px 0", padding: "14px 14px 18px", textAlign: "center" },
  footerLinks: { fontSize: 12, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 10px", marginBottom: 8 },
  error: { margin: "6px 0 0", fontSize: 13, color: "#dc2626", fontWeight: 700 },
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
  const [busquedaFarmacia, setBusquedaFarmacia] = useState("");

  useEffect(() => { try { setUrlActual(window.location.href); } catch {} }, []);

  useEffect(() => {
    try {
      const g = localStorage.getItem("farmacerca_productos");
      if (g) setProductos(JSON.parse(g));
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem("farmacerca_productos", JSON.stringify(productos)); } catch {}
  }, [productos]);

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

  const filtradas = useMemo(() => {
    const base = listaActiva.filter((f) => !localidad || f.localidad === localidad);
    if (!busquedaFarmacia.trim()) return base;
    const q = normalizar(busquedaFarmacia);
    return base.filter(
      (f) =>
        normalizar(f.nombre).includes(q) ||
        normalizar(f.direccion).includes(q)
    );
  }, [listaActiva, localidad, busquedaFarmacia]);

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
    <main style={S.phone}>
      {/* HEADER */}
      <header style={S.header}>
        <div style={S.brand}>
          <img src="/logo.png" alt="FarmaCerca 24h" style={{ height: 84, width: "auto", maxWidth: "40%" }} />
          <div>
            <div style={S.brandName}>
              FarmaCerca <span style={S.brand24}>24h</span>
            </div>
            <div style={S.claim}>A un mensaje de ti</div>
          </div>
        </div>
        <div style={S.actions}>
          <button onClick={() => setMostrarCompartir(true)} style={S.btnOutline}>↗ Compartir</button>
          <button onClick={() => setMostrarDescargar(true)} style={S.btnOutline}>⬇ Descargar</button>
        </div>
        {compartido && (
          <p style={{ fontSize: 12, color: C.tealDark, fontWeight: 700, margin: 0 }}>
            Elige WhatsApp y mándalo.
          </p>
        )}
      </header>

      {/* Toggle cliente/farmacia */}
      <div style={{ display: "flex", gap: 8, margin: "10px 0 4px" }}>
        <button
          onClick={() => setVista("cliente")}
          style={{ ...S.btnOutline, padding: "6px 12px", fontSize: 13, background: vista === "cliente" ? C.tealSoft : "#fff", borderColor: vista === "cliente" ? C.teal : C.navy }}
        >
          👤 Soy CLIENTE
        </button>
        <button
          onClick={() => setVista("farmacia")}
          style={{ ...S.btnOutline, padding: "6px 12px", fontSize: 13, background: vista === "farmacia" ? "#e0f2fe" : "#fff", borderColor: vista === "farmacia" ? "#0ea5e9" : C.navy }}
        >
          🏪 Soy FARMACIA (Prueba)
        </button>
      </div>

      {vista === "cliente" && (
        <>
          {/* PASO 1 */}
          <h2 style={S.stepTitle}><span style={S.stepNum}>1</span> Elige tu ciudad o pedanía:</h2>
          <div style={{ position: "relative", width: "100%" }}>
            <div style={{ ...S.field, borderColor: errorCiudad && !localidad ? C.red : C.border }}>
              <span style={{ fontSize: 17 }}>📍</span>
              <input
                value={busquedaCiudad}
                onChange={(e) => {
                  setBusquedaCiudad(e.target.value);
                  setMostrarSugerencias(true);
                  setErrorCiudad(false);
                  if (!e.target.value) setLocalidad("");
                }}
                onFocus={() => setMostrarSugerencias(true)}
                placeholder="Buscar por ciudad o pedanía"
                style={S.input}
              />
              <button
                onClick={() => setMostrarSugerencias(!mostrarSugerencias)}
                style={{ background: "transparent", border: "none", color: C.navy, fontSize: 16, cursor: "pointer" }}
              >
                ⌄
              </button>
            </div>

            {mostrarSugerencias && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  zIndex: 30,
                  background: "#fff",
                  border: `2px solid ${C.border}`,
                  borderRadius: 12,
                  marginTop: 4,
                  maxHeight: 260,
                  overflowY: "auto",
                  boxShadow: "0 8px 20px rgba(0,0,0,.12)",
                }}
              >
                {sugerencias.length === 0 && (
                  <div style={{ padding: 12, fontSize: 14, color: C.muted }}>
                    No hay ninguna ciudad con ese nombre.
                  </div>
                )}
                {sugerencias.map((l) => (
                  <div
                    key={l}
                    onClick={() => elegirCiudad(l)}
                    style={{
                      padding: "12px 14px",
                      borderBottom: "1px solid #eee",
                      fontSize: 15,
                      cursor: "pointer",
                      background: localidad === l ? C.tealSoft : "#fff",
                      fontWeight: localidad === l ? 700 : 400,
                    }}
                  >
                    {l}{" "}
                    <span style={{ color: C.tealDark, fontSize: 13 }}>
                      ({listaActiva.filter((f) => f.localidad === l).length})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PASO 2 */}
          <h2 style={S.stepTitle}><span style={S.stepNum}>2</span> Selección de las farmacias:</h2>
          <div style={S.card}>
            <div style={S.cardHead}>
              <span style={{ fontSize: 20 }}>☰</span>
              Lista de farmacias:
              <span style={S.cardSub}>Para el chat o para llamar</span>
            </div>

            <div style={{ ...S.searchRow, marginBottom: 10 }}>
              <div style={{ ...S.field, flex: 1, padding: "9px 12px" }}>
                <span style={{ fontSize: 16 }}>🔍</span>
                <input
                  value={busquedaFarmacia}
                  onChange={(e) => setBusquedaFarmacia(e.target.value)}
                  placeholder="Buscar por farmacia, dirección, distrito o ubicación"
                  style={S.input}
                />
              </div>
              <button style={S.pinBtn} title="Usar mi ubicación">📍</button>
              <button style={S.btnSolid}>Listo</button>
            </div>

            {!localidad ? (
              <p style={{ fontSize: 14, textAlign: "center", color: C.muted }}>
                👆 Primero elige tu ciudad o pedanía arriba.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", maxHeight: 360, overflowY: "auto" }}>
                {filtradas.map((f) => {
                  const sel = seleccionadas.includes(f.key);
                  return (
                    <div key={f.key} style={S.pharm}>
                      <div
                        onClick={() => toggleSeleccion(f.key)}
                        style={{ ...S.check, background: sel ? C.teal : C.tealSoft, color: sel ? "#fff" : C.tealDark }}
                        aria-label="Seleccionar farmacia"
                      >
                        {sel ? "✓" : ""}
                      </div>
                      <div style={S.pharmInfo}>
                        <div style={S.pharmName}>{f.nombre}</div>
                        <div style={S.pharmStatus}>
                          <span
                            style={{
                              width: 9,
                              height: 9,
                              borderRadius: "50%",
                              display: "inline-block",
                              background: f.abierta ? C.green : C.red,
                            }}
                          />
                          {f.abierta
                            ? `Abierta${f.horario ? ` - ${f.horario}` : ""}`
                            : f.horario
                            ? `Guardia - ${f.horario}`
                            : "Cerrada"}
                        </div>
                        <div style={{ fontSize: 11, color: C.muted, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {f.direccion}
                        </div>
                      </div>
                      <a href={`tel:${TELEFONO_PRUEBA}`} style={S.callBtn}>📞 Llamar</a>
                      <a
                        href={`mailto:${EMAIL_CONTACTO}`}
                        style={S.email}
                        onClick={(e) => {
                          e.preventDefault();
                          contactoWhatsApp(f);
                        }}
                        title="Enviar WhatsApp"
                      >
                        <span style={{ fontSize: 16 }}>✉️</span>
                        <span style={{ textDecoration: "underline" }}>WhatsApp</span>
                      </a>
                    </div>
                  );
                })}
                {filtradas.length === 0 && (
                  <p style={{ fontSize: 13, color: C.muted, textAlign: "center", padding: 8 }}>
                    No hay farmacias en {localidad}.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* PASO 3 */}
          <h2 style={{ ...S.stepTitle, color: localidad ? C.navy : "#999" }}>
            <span style={{ ...S.stepNum, background: localidad ? C.teal : "#999" }}>3</span>
            Chats de consultas:
            <span style={S.stepSub}>Preguntar stock de productos en tienda</span>
          </h2>

          <div style={S.sendRow}>
            <div style={{ ...S.field, flex: 1, padding: "9px 10px 9px 12px" }}>
              <span style={{ fontSize: 16 }}>🔍</span>
              <input
                value={texto}
                onChange={(e) => { setTexto(e.target.value); setErrorProducto(""); }}
                onKeyDown={(e) => { if (e.key === "Enter") agregarProducto(); }}
                placeholder="Escribe un producto o añade otros productos"
                style={S.input}
              />
              <button onClick={agregarProducto} style={S.plusBtn} title="Añadir producto">+</button>
            </div>
            <button onClick={enviarConsulta} style={S.sendBtn}>Enviar</button>
          </div>

          {errorProducto && <p style={S.error}>⚠️ {errorProducto}</p>}

          {productos.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {productos.map((p, i) => (
                <span
                  key={i}
                  style={{
                    background: C.tealSoft,
                    border: `1px solid ${C.teal}`,
                    borderRadius: 999,
                    padding: "4px 10px",
                    fontSize: 13,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {p}
                  <button
                    onClick={() => setProductos(productos.filter((_, x) => x !== i))}
                    style={{ border: "none", background: "none", cursor: "pointer", fontSize: 14, color: C.navy }}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* RESPUESTAS */}
          <div style={{ ...S.card, marginTop: 12 }}>
            <div style={S.cardHead}>
              <span style={{ fontSize: 20 }}>💬</span>
              Respuestas de las farmacias:
              <span style={{ flex: 1 }} />
              <span style={S.chev}>⌄</span>
            </div>

            <div style={S.legend}>
              <span>✅ En stock</span>
              <span>❌ Sin stock</span>
              <span>👁️ Otra marca</span>
              <span>✏️ Bajo pedido</span>
            </div>

            <div style={{ ...S.field, marginBottom: 10 }}>
              <span style={{ fontSize: 15 }}>🔍</span>
              <input
                value={busquedaConsulta}
                onChange={(e) => setBusquedaConsulta(e.target.value)}
                placeholder="Buscar consultas por farmacias, productos o consulta"
                style={{ ...S.input, fontSize: 14 }}
              />
              <span style={S.chev}>⌄</span>
            </div>

            {consultasFiltradas.length === 0 && (
              <p style={{ fontSize: 13, color: C.muted, textAlign: "center", margin: "8px 0" }}>
                Aún no has enviado consultas. Añade productos y pulsa <b>Enviar</b>.
              </p>
            )}

            {consultasFiltradas.map((c) => (
              <div key={c.id} style={S.consulta}>
                <span style={{ fontWeight: 800, whiteSpace: "nowrap" }}>Consulta #{c.id}</span>
                <span style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  - <b>{c.farmaciaNombre}</b> - Señalar {iconoEstado(c.estado)}{" "}
                  <span>{textoEstado(c.estado)}</span>
                  {c.productos[0] && <span style={{ color: C.muted }}>({c.productos[0]}{c.productos.length > 1 ? ` +${c.productos.length - 1}` : ""})</span>}
                </span>
                <span style={S.time}>{tiempoRelativo(c.creada)}</span>
              </div>
            ))}
          </div>

          {/* Botones Maps */}
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button
              onClick={() => { if (!pedirCiudad()) return; window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("farmacia de guardia en " + localidad)}`, "_blank"); }}
              style={{ flex: 1, background: "#dbeafe", border:
