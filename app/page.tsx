"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
type FarmaciaRow = { pharmacy_key: string; titular: string; direccion: string; codigo_postal: string; localidad: string; sector: string; horario_habitual: string; service_status: string; };
type GuardiaRow = { id: number; fecha: string; localidad: string; sector: string; direccion: string; tipo_guardia: string; horario: string; titular: string; };
const PALABRAS_NO_PRODUCTO = ["hola","gracias","adios","buenos dias","buenas tardes","buenas noches","que tal","como estas","casa","coche","perro","gato","hijo","hija","marido","mujer","novio","novia","amigo","amiga","quiero","necesito","me hace falta","tengo","tienes","vale","ok","si","no","por favor","ayuda","duda","cuanto vale","cuanto cuesta","donde estas","donde esta","abierto","cerrado","horario","telefono","direccion","cuando","porque","para que","jajaja","jeje","prueba","test","asdf","123","xxx"];
function getAhoraMadrid(): { fecha: string; horaDecimal: number; diaMes: string } {
  const ahora = new Date();
  const partes = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(ahora);
  const getPart = (t: string) => partes.find((p) => p.type === t)?.value || "00";
  const horaDecimal = Number(getPart("hour")) + Number(getPart("minute")) / 60;
  const fecha = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
  const diaMes = `${Number(getPart("day"))}/${Number(getPart("month"))}`;
  return { fecha, horaDecimal, diaMes };
}
function getFechaGuardiaActivaMadrid(): string {
  const { fecha, horaDecimal } = getAhoraMadrid();
  if (horaDecimal < 9.5) { const d = new Date(fecha + "T12:00:00"); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10); }
  return fecha;
}
const TELEFONO_PRUEBA = "34634467345";
const EMAIL_CONTACTO = "contacto@farmacerca24h.es";
const FESTIVOS_LOCALES: { [key: string]: string[] } = { "Málaga": ["19/8", "8/9"], "Coín": ["4/5", "1/6"], "Guaro": ["18/5", "31/8"], "Alhaurín de la Torre": ["20/1", "24/6"], "Alhaurín el Grande": ["29/5", "1/6"], "Comares": ["12/1", "25/5"], "Antequera": ["21/8", "8/9"], "Villanueva de Algaidas": ["15/5", "8/9"], "Campillos": ["10/7", "17/8"], "Jimera de Líbar": ["7/8", "10/8"], "Ronda": ["24/1", "3/9"], "Yunquera": ["4/6", "7/10"], "Montecorto": ["16/7", "16/10"], "Pujerra": ["13/6", "3/11"], "Faraján": ["10/8", "9/12"], "Júzcar": ["19/3", "6/4"], "Benadalid": ["27/4", "7/10"], "Carratraca": ["17/8", "7/9"], "Marbella": ["11/6", "19/10"], "Torremolinos": ["16/7", "29/9"], "Benalmádena": ["24/6", "16/7"], "Benalmádena Costa": ["24/6", "16/7"], "Arroyo de la Miel": ["24/6", "16/7"], "Fuengirola": ["16/7", "7/10"], "Mijas": ["8/9", "15/10"], "Mijas Costa": ["8/9", "15/10"], "Las Lagunas": ["8/9", "15/10"], "Vélez-Málaga": ["24/6", "29/9"], "Torre del Mar": ["24/6", "29/9"], "Caleta de Vélez": ["24/6", "29/9"], "Almayate": ["24/6", "29/9"], "Benajarafe": ["24/6", "29/9"], "Torre de Benagalbón": ["24/6", "29/9"], "Almáchar": ["4/5", "27/7"], "Torrox": ["5/8", "2/10"], "Nerja": ["15/5", "24/6"], "Rincón de la Victoria": ["2/2", "16/7"], "Cuevas del Becerro": ["7/1", "31/8"], "Pizarra": ["15/5", "19/8"], "Campanillas": ["19/8", "8/9"], "Álora": ["7/8", "8/9"], "Estepona": ["15/5", "16/7"], "San Pedro Alcántara": ["11/6", "19/10"], "Benahavís": ["17/8", "7/10"], "El Burgo": ["6/4", "28/8"] };
const FESTIVOS_GENERALES = ["1/1", "6/1", "28/2", "2/4", "3/4", "1/5", "15/8", "12/10", "2/11", "7/12", "8/12", "25/12"];
export default function Page() {
  const [vista, setVista] = useState<"cliente" | "farmacia">("cliente");
  const [localidad, setLocalidad] = useState("");
  const [busquedaCiudad, setBusquedaCiudad] = useState("");
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const [ciudadFijada, setCiudadFijada] = useState(false);
  const [diurno, setDiurno] = useState(true);
  const [guardia, setGuardia] = useState(false);
  const [festivo, setFestivo] = useState(false);
  const [texto, setTexto] = useState("");
  const [productos, setProductos] = useState<string[]>([]);
  const [errorProducto, setErrorProducto] = useState("");
  const [respuestas, setRespuestas] = useState<{ [key: number]: string }>({});
  const [farmaciasDb, setFarmaciasDb] = useState<FarmaciaRow[]>([]);
  const [guardiasReales, setGuardiasReales] = useState<GuardiaRow[]>([]);
  const [errorCiudad, setErrorCiudad] = useState(false);
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);
  const [enviadasA, setEnviadasA] = useState<string[]>([]);
  const [terminado, setTerminado] = useState(false);
  const [compartido, setCompartido] = useState(false);
  const [mostrarCompartir, setMostrarCompartir] = useState(false);
  const [mostrarDescargar, setMostrarDescargar] = useState(false);
  const [urlActual, setUrlActual] = useState("");
  const [mostrarLlamar, setMostrarLlamar] = useState(true);
  const [busquedaFarmacia, setBusquedaFarmacia] = useState("");
  const [listaLista, setListaLista] = useState(false);
  useEffect(() => { try { setUrlActual(window.location.href); } catch (e) {} }, []);
  useEffect(() => { try { const guardados = localStorage.getItem("farmacerca_productos"); if (guardados) setProductos(JSON.parse(guardados)); } catch (e) {} }, []);
  useEffect(() => { try { localStorage.setItem("farmacerca_productos", JSON.stringify(productos)); } catch (e) {} }, [productos]);
  useEffect(() => {
    const cargarDatos = async () => {
      const fechaActiva = getFechaGuardiaActivaMadrid();
      const [farmRes, guardRes] = await Promise.all([
        supabase.from("farmacias_malaga").select("pharmacy_key, titular, direccion, codigo_postal, localidad, sector, horario_habitual, service_status").order("localidad", { ascending: true }).range(0, 999),
        supabase.from("guardias_malaga").select("id, fecha, localidad, sector, direccion, tipo_guardia, horario, titular").eq("fecha", fechaActiva).order("tipo_guardia", { ascending: true }),
      ]);
      if (!farmRes.error && farmRes.data) setFarmaciasDb(farmRes.data as FarmaciaRow[]);
      if (!guardRes.error && guardRes.data) setGuardiasReales(guardRes.data as GuardiaRow[]);
    };
    cargarDatos();
  }, []);
  useEffect(() => {
    const { horaDecimal, diaMes } = getAhoraMadrid();
    const festivosDeEsaCiudad = FESTIVOS_LOCALES[localidad] || [];
    const esFestivo = FESTIVOS_GENERALES.includes(diaMes) || festivosDeEsaCiudad.includes(diaMes);
    if (esFestivo) { setFestivo(true); setDiurno(false); setGuardia(true); }
    else if (horaDecimal >= 9 && horaDecimal < 21.5) { setDiurno(true); setGuardia(false); setFestivo(false); }
    else { setDiurno(false); setGuardia(true); setFestivo(false); }
  }, [localidad]);
  const modoSoloGuardia = guardia && !diurno;
  const farmaciasLista: string[][] = farmaciasDb.map((f) => [f.titular || "Farmacia", f.localidad, `${f.direccion}${f.codigo_postal ? ` - ${f.codigo_postal}` : ""}`, f.service_status !== "STANDARD" ? f.horario_habitual : "", f.pharmacy_key]);
  const guardiasLista: string[][] = guardiasReales.map((g) => [g.titular || (g.tipo_guardia === "24H" ? "Farmacia de Guardia 24H" : "Farmacia Horario Ampliado"), g.localidad, `${g.direccion}${g.sector ? ` (${g.sector})` : ""}`, g.horario, `guardia-${g.id}`]);
  const listaActiva = modoSoloGuardia ? guardiasLista : farmaciasLista;
  const localidades = Array.from(new Set([...farmaciasLista.map((f) => f[1]), ...guardiasLista.map((g) => g[1])])).sort();
  const horario = [diurno ? "Diurno" : "", guardia ? "De guardia" : "", festivo ? "Festivo" : ""].filter(Boolean).join(", ") || "Diurno";
  const filtradas = listaActiva.filter((f) => !localidad || f[1] === localidad);
  const tres = filtradas;
  const normalizar = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ");
  const ciudadYaElegida = localidad !== "" && busquedaCiudad === localidad;
  const sugerencias = ciudadYaElegida ? localidades : busquedaCiudad.trim() === "" ? localidades : localidades.filter((l) => normalizar(l).includes(normalizar(busquedaCiudad)));
  const seleccionadasLista = filtradas.filter((f) => seleccionadas.includes(f[4]));
  const farmaciasFiltradasBusqueda = filtradas.filter((f) => !busquedaFarmacia.trim() || normalizar(f[0] + " " + f[2]).includes(normalizar(busquedaFarmacia)));
  const elegirCiudad = (ciudad: string) => { setLocalidad(ciudad); setBusquedaCiudad(ciudad); setMostrarSugerencias(false); setErrorCiudad(false); setEnviadasA([]); setCiudadFijada(true); setTerminado(false); const todasDeEsaCiudad = listaActiva.filter((f) => f[1] === ciudad).map((f) => f[4]); setSeleccionadas(todasDeEsaCiudad); };
  const pedirCiudad = () => { if (!localidad) { setErrorCiudad(true); setMostrarSugerencias(true); setTimeout(() => setErrorCiudad(false), 3000); return false; } setErrorCiudad(false); return true; };
  const quitarFarmacia = (key: string) => { setSeleccionadas(seleccionadas.filter((x) => x !== key)); };
  const toggleFarmacia = (key: string) => { if (seleccionadas.includes(key)) setSeleccionadas(seleccionadas.filter((x) => x !== key)); else setSeleccionadas([...seleccionadas, key]); };
  const esProductoValido = (txt: string) => { const n = normalizar(txt); if (n.length < 3) return false; if (PALABRAS_NO_PRODUCTO.includes(n)) return false; if (PALABRAS_NO_PRODUCTO.some((p) => n === p)) return false; return true; };
  const agregarProducto = () => { if (!pedirCiudad()) return; const limpio = texto.trim(); if (!limpio) return; if (productos.some((p) => normalizar(p) === normalizar(limpio))) { setErrorProducto("Ese producto ya lo has puesto, no se repite."); setTimeout(() => setErrorProducto(""), 3000); return; } if (!esProductoValido(limpio)) { setErrorProducto("Solo puedes escribir un producto de farmacia, por ejemplo: Paracetamol, Ibuprofeno, Synalar..."); setTimeout(() => setErrorProducto(""), 4000); return; } setErrorProducto(""); setProductos([...productos, limpio]); setTexto(""); setTerminado(false); };
  const consultarFarmacia = (f: string[]) => { if (!pedirCiudad()) return; setTerminado(false); if (!enviadasA.includes(f[4])) setEnviadasA([...enviadasA, f[4]]); };
  const contactoWhatsApp = (f: string[]) => { if (!pedirCiudad()) return; const textoPlano = `Hola ${f[0]}, soy cliente de FarmaCerca 24h de ${localidad || f[1]}. Horario: ${horario}. Necesito: ${productos.map((p, i) => `${i + 1}. ${p}`).join(", ") || texto.trim() || "Consulta general"}. ¿Lo tenéis en stock? Gracias. Contesta con: TENGO / NO TENGO / BAJO PEDIDO`; window.open(`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(textoPlano)}`, "_blank"); };
  const buscarCercanas = () => { if (!pedirCiudad()) return; setGuardia(false); setDiurno(true); window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("farmacias en " + localidad)}`, "_blank"); };
  const buscarGuardia = () => { if (!pedirCiudad()) return; setGuardia(true); setDiurno(false); window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("farmacia de guardia en " + localidad)}`, "_blank"); };
  const pulsarTerminado = () => { if (!pedirCiudad()) return; if (texto.trim()) { const limpio = texto.trim(); if (productos.some((p) => normalizar(p) === normalizar(limpio))) { setErrorProducto("Ese producto ya lo has puesto, no se repite."); return; } if (!esProductoValido(limpio)) { setErrorProducto("Solo puedes escribir un producto de farmacia."); return; } setProductos([...productos, limpio]); setTexto(""); } setTerminado(true); setEnviadasA([]); };
  const textoCompartir = "Mira FarmaCerca 24h, a un mensaje de ti. Consulta si tu farmacia tiene tu producto en stock y guarda el acceso directo en tu móvil: ";
  const abrirCompartir = () => { setMostrarCompartir(true); };
  const cerrarCompartir = () => { setMostrarCompartir(false); };
  const compartirProximidad = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: "FarmaCerca 24h - A un mensaje de ti", text: textoCompartir, url }); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); }
      else { await navigator.clipboard.writeText(textoCompartir + url); alert("Enlace copiado. Ahora activa Bluetooth y Wi-Fi y elige un dispositivo cercano."); }
    } catch (e) {}
  };
  const compartirWhatsApp = () => { window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const compartirCorreo = () => { window.open(`mailto:?subject=${encodeURIComponent("FarmaCerca 24h")}&body=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setMostrarCompartir(false); };
  const copiarEnlace = async () => { await navigator.clipboard.writeText(window.location.href); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=16a34a&data=${encodeURIComponent(urlActual || "https://farmacerca24h.es")}`;
  const rojoCiudad = errorCiudad && !localidad;
  const estiloCaja: React.CSSProperties = { background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 12, padding: "14px 6px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer", textAlign: "center", boxShadow: "none" };
  const estiloFlechaGris: React.CSSProperties = { background: "#d1d5db", color: "#374151", borderRadius: 4, padding: "2px 4px", fontSize: 12, lineHeight: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 18, minHeight: 18, boxShadow: "none" };
  const estiloLeyenda: React.CSSProperties = { display: "flex", alignItems: "center", gap: 1, whiteSpace: "nowrap", fontSize: 10, lineHeight: 1, letterSpacing: "-0.2px" };
  const farmaciasLlamar = filtradas;
  const numeroConsulta = (idx: number) => `#${1024 - idx}`;
  return (
    <main style={{ maxWidth: 480, width: "100%", margin: "0 auto", padding: 12, fontFamily: "sans-serif", background: "#fff", boxSizing: "border-box", overflowX: "hidden", paddingBottom: 0 }}>
      {/* CABECERA FOTO */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: "100%", boxSizing: "border-box", padding: "6px 0 10px" }}>
        <img src="/logo.png" alt="Farmacerca 24h - A un mensaje de ti" style={{ height: "110px", width: "auto", maxWidth: "100%", display: "block" }} />
        <p style={{ margin: 0, fontSize: 22, fontWeight: "bold", color: "#111", textAlign: "center" }}>A un mensaje de ti</p>
        <div style={{ display: "flex", gap: 8, width: "100%" }}>
          <button onClick={abrirCompartir} style={{ flex: 1, background: "#f0fdf4", color: "#16a34a", border: "2px solid #16a34a", padding: "11px 2px", borderRadius: 12, fontWeight: "bold", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>{compartido ? "✅ ¡Compartido!" : <><span style={estiloFlechaGris}>↗️</span> Compartir</>}</button>
          <button onClick={() => setMostrarDescargar(true)} style={{ flex: 1, background: "#f0fdf4", color: "#16a34a", border: "2px solid #16a34a", padding: "11px 2px", borderRadius: 12, fontWeight: "bold", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}><span style={estiloFlechaGris}>⬇️</span> Descargar</button>
        </div>
        {compartido && <p style={{ fontSize: 12, color: "#16a34a", fontWeight: "bold", margin: 0, textAlign: "center" }}>Elige WhatsApp y mándalo.</p>}
      </div>
      <div style={{ display: "flex", gap: 8, margin: "4px 0 12px" }}>
        <button onClick={() => setVista("cliente")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "cliente" ? "#16a34a" : "#eee", color: vista === "cliente" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>👤 Soy CLIENTE</button>
        <button onClick={() => setVista("farmacia")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "farmacia" ? "#0ea5e9" : "#eee", color: vista === "farmacia" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>🏪 Soy FARMACIA (Prueba)</button>
      </div>
      {vista === "cliente" && (
        <>
          {/* 1º - FOTO */}
          <p style={{ fontWeight: "bold", margin: "8px 0 4px", fontSize: 18 }}>1º Elige tu ciudad o pedanía:</p>
          <div style={{ position: "relative", width: "100%" }}>
            <span style={{ position: "absolute", left: 12, top: 13, fontSize: 18, zIndex: 2 }}>📌</span>
            <input value={busquedaCiudad} onChange={(e) => { setBusquedaCiudad(e.target.value); setMostrarSugerencias(true); setErrorCiudad(false); setCiudadFijada(false); if (e.target.value === "") setLocalidad(""); }} onFocus={() => setMostrarSugerencias(true)} placeholder="Escribe tú ciudad o pedanía" style={{ width: "100%", padding: "14px 95px 14px 40px", borderRadius: 12, border: rojoCiudad ? "2px solid #dc2626" : "2px solid #16a34a", fontSize: 16, background: rojoCiudad ? "#fee2e2" : "#f0fdf4", boxSizing: "border-box", outline: "none" }} />
            {localidad && <span style={{ position: "absolute", right: 32, top: 15, fontSize: 12, fontWeight: "bold", color: "#16a34a", background: "#dcfce7", border: "1px solid #16a34a", borderRadius: 999, padding: "3px 8px", zIndex: 2 }}>{listaActiva.filter((f) => f[1] === localidad).length} farmacias</span>}
            <button onClick={() => setMostrarSugerencias(!mostrarSugerencias)} style={{ position: "absolute", right: 12, top: 13, background: "transparent", color: "#16a34a", border: "none", fontSize: 14, fontWeight: "bold", zIndex: 3, padding: 0 }}>▼</button>
            {mostrarSugerencias && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "2px solid #16a34a", borderTop: "none", borderRadius: "0 0 12px 12px", maxHeight: 220, overflowY: "auto", zIndex: 20 }}>
                {sugerencias.length === 0 && <div style={{ padding: 12, fontSize: 14, color: "#666" }}>No hay ninguna ciudad con ese nombre. Prueba con otra.</div>}
                {sugerencias.map((l) => (<div key={l} onClick={() => elegirCiudad(l)} style={{ padding: "12px 14px", borderBottom: "1px solid #eee", fontSize: 16, cursor: "pointer", background: localidad === l ? "#f0fdf4" : "#fff", fontWeight: localidad === l ? "bold" : "normal" }}>{l} <span style={{ color: "#16a34a", fontSize: 13 }}>({listaActiva.filter((f) => f[1] === l).length})</span></div>))}
              </div>
            )}
          </div>
          {/* 2º - FOTO: SELECCIÓN DE LAS FARMACIAS */}
          <div style={{ marginTop: 14 }}>
            <h3 style={{ fontSize: 18, fontWeight: "bold", margin: "8px 0 2px" }}>2º Selección de las farmacias:</h3>
            <p style={{ fontSize: 13, color: "#444", margin: "0 0 6px" }}>Lista de farmacias: Para el chat o para llamar.</p>
            <div style={{ border: "2px solid #16a34a", borderRadius: 12, padding: 8, background: localidad ? "#fff" : "#f5f5f5" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "0 8px", background: "#fff" }}>
                <span style={{ fontSize: 16 }}>🔍</span>
                <input value={busquedaFarmacia} onChange={(e) => setBusquedaFarmacia(e.target.value)} onFocus={() => { if (!localidad) pedirCiudad(); }} placeholder="Escribe la farmacia" style={{ flex: 1, padding: "12px 0", border: "none", outline: "none", fontSize: 15, minWidth: 0 }} />
                <button onClick={() => { if (!pedirCiudad()) return; setListaLista(true); }} style={{ background: "#16a34a", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 8, fontWeight: "bold", fontSize: 13, whiteSpace: "nowrap" }}>{listaLista ? "✅ Listo" : "Listo"}</button>
              </div>
              {!localidad ? <p style={{ fontSize: 14, textAlign: "center", margin: "10px 0 2px" }}>👆 Primero elige tu ciudad o pedanía arriba.</p> : (
                <>
                  <p style={{ fontSize: 12, color: "#666", margin: "8px 0 6px" }}>{farmaciasFiltradasBusqueda.length} farmacias en {localidad} - Total en Supabase: {farmaciasDb.length} - {seleccionadasLista.length} seleccionadas</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 420, overflowY: "auto" }}>
                    {farmaciasFiltradasBusqueda.map((f) => {
                      const checked = seleccionadas.includes(f[4]);
                      return (
                        <div key={f[4]} onClick={() => toggleFarmacia(f[4])} style={{ border: checked ? "1.5px solid #16a34a" : "1px solid #e5e7eb", background: checked ? "#f0fdf4" : "#fff", borderRadius: 10, padding: "8px 10px", display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                          <span style={{ width: 22, height: 22, minWidth: 22, borderRadius: 4, border: "1.5px solid #16a34a", background: checked ? "#16a34a" : "#fff", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: "bold" }}>{checked ? "✓" : ""}</span>
                          <div style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 14, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f[0]}</b><span style={{ fontSize: 12, color: "#666", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f[2]} - {f[1]}</span>{f[3] && <span style={{ fontSize: 11, color: "#0369a1", fontWeight: "bold" }}>🕒 {f[3]}</span>}</div>
                          <a href={`tel:${TELEFONO_PRUEBA}`} onClick={(e) => e.stopPropagation()} style={{ width: 32, height: 32, minWidth: 32, background: "#2563eb", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontSize: 15 }}>📞</a>
                          <a href={`mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent("Consulta FarmaCerca 24h - " + f[0])}`} onClick={(e) => e.stopPropagation()} style={{ width: 32, height: 32, minWidth: 32, background: "#e0f2fe", border: "1.5px solid #0369a1", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontSize: 15 }}>✉️</a>
                        </div>
                      );
                    })}
                    {farmaciasFiltradasBusqueda.length === 0 && <p style={{ fontSize: 13, color: "#666", textAlign: "center" }}>No hay farmacias con ese nombre en {localidad}.</p>}
                  </div>
                  <p style={{ fontSize: 11, color: "#999", textAlign: "center", margin: "8px 0 0" }}>⚠️ MODO PRUEBA - Llama a tu número {TELEFONO_PRUEBA} para probar. Los reales están a salvo en Supabase.</p>
                </>
              )}
            </div>
          </div>
          {/* 3º - FOTO: CHATS DE CONSULTAS */}
          <h3 style={{ color: localidad ? "#16a34a" : "#999", fontSize: 22, margin: "14px 0 4px", fontWeight: "bold" }}>3º Chats de consultas</h3>
          <div onClick={() => { if (!localidad) pedirCiudad(); }} style={{ position: "relative", display: "flex", alignItems: "center", border: `2px solid ${localidad ? "#16a34a" : "#ccc"}`, borderRadius: 12, overflow: "hidden", background: localidad ? "#f0fdf4" : "#f5f5f5", width: "100%", boxSizing: "border-box", paddingRight: 4, gap: 4 }}>
            <span style={{ position: "absolute", left: 10, top: 13, fontSize: 17, zIndex: 2, pointerEvents: "none" }}>🔍</span>
            <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 4 }}>
              <input value={texto} onChange={(e) => { setTexto(e.target.value); setErrorProducto(""); }} onKeyDown={(e) => { if (e.key === "Enter") { agregarProducto(); } }} onFocus={() => { if (!localidad) pedirCiudad(); }} placeholder="Escribe un producto" style={{ flex: 1, minWidth: 0, padding: "14px 2px 14px 36px", border: "none", background: "transparent", fontSize: 16, color: "#666", outline: "none" }} />
              <button onClick={agregarProducto} style={{ background: "#e5e7eb", color: "#666", border: "1px solid #d1d5db", padding: "6px 10px", borderRadius: 8, fontWeight: "bold", fontSize: 24, lineHeight: 1 }}>+</button>
            </div>
            <button onClick={agregarProducto} style={{ background: "#16a34a", color: "#fff", border: "none", padding: "10px 12px", borderRadius: 10, fontWeight: "bold", fontSize: 14, whiteSpace: "nowrap" }}>Enviar</button>
            <button onClick={pulsarTerminado} style={{ background: terminado ? "#15803d" : "#22c55e", color: "#fff", border: "none", padding: "10px 12px", borderRadius: 10, fontWeight: "bold", fontSize: 14, whiteSpace: "nowrap" }}>Listo</button>
          </div>
          {errorProducto && <p style={{ background: "#fee2e2", border: "1px solid #ef4444", padding: 8, borderRadius: 8, fontSize: 13, margin: "8px 0 0", color: "#991b1b", fontWeight: "bold" }}>⚠️ {errorProducto}</p>}
          {productos.map((p, i) => (<div key={i} style={{ display: "flex", justifyContent: "space-between", background: "#f0fdf4", padding: 10, borderRadius: 10, marginTop: 8, border: "1px solid #bbf7d0" }}><span><b>{i + 1}.</b> {p}</span><button onClick={() => setProductos(productos.filter((_, x) => x !== i))} style={{ border: "none", background: "none", fontSize: 16 }}>❌</button></div>))}
          {terminado && <p style={{ background: "#dcfce7", border: "1.5px solid #16a34a", padding: 10, borderRadius: 10, fontSize: 14, fontWeight: "bold", textAlign: "center", margin: "8px 0 0" }}>Listo. Ya puedes tocar Consultar en la farmacia que quieras.</p>}
          {/* RESPUESTAS - FOTO */}
          {localidad && (
            <>
              <h3 style={{ color: "#16a34a", fontSize: 22, margin: "12px 0 4px", fontWeight: "bold", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 15, height: 15, border: "1.5px solid #16a34a", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><span style={{ width: 7, height: 7, background: "#16a34a", borderRadius: "50%", display: "block" }}></span></span>Respuestas de las farmacias</h3>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, fontWeight: "bold", margin: "0 0 8px", background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 4px", whiteSpace: "nowrap", overflow: "hidden", width: "100%" }}>
                <span style={estiloLeyenda}><span style={{ color: "#16a34a", fontSize: 11 }}>✓</span> En stock</span>
                <span style={estiloLeyenda}><span style={{ color: "#dc2626", fontSize: 11 }}>✗</span> Sin stock</span>
                <span style={estiloLeyenda}><span style={{ fontSize: 11 }}>👁</span> Otra marca</span>
                <span style={estiloLeyenda}><span style={{ fontSize: 11 }}>✏️</span> Bajo pedido</span>
              </div>
              {seleccionadasLista.map((f, idx) => { const yaEnviada = enviadasA.includes(f[4]); const resp = respuestas[idx]; return (<div key={f[4]} style={{ position: "relative", border: "2.5px solid #16a34a", borderRadius: 10, padding: 10, marginTop: 8, display: "flex", gap: 0, boxSizing: "border-box", minHeight: 150, alignItems: "stretch", background: "#f0fdf4", overflow: "hidden" }}><div style={{ position: "absolute", top: 4, left: 4, background: "#16a34a", color: "#fff", width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 11, zIndex: 2 }}>{idx + 1}</div><button onClick={() => quitarFarmacia(f[4])} style={{ position: "absolute", top: 4, right: 4, background: "none", border: "none", fontSize: 16, zIndex: 3, padding: 2, lineHeight: 1 }}>❌</button><div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8, padding: "8px 10px 4px 18px", borderRight: "1.5px solid #ccc" }}><div style={{ color: "#dc2626", fontWeight: "bold", fontSize: 14, textAlign: "center", borderBottom: "1.5px solid #dc2626", paddingBottom: 4 }}>Consulta {numeroConsulta(idx)}<div style={{ fontSize: 11, color: "#666", fontWeight: "normal" }}>Productos</div></div><div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8, fontSize: 14 }}>{productos.length === 0 ? <div style={{ textAlign: "center", color: "#666", fontSize: 12, padding: "10px 0" }}>Sin productos todavía.<br />Escribe arriba y toca +</div> : productos.map((prod, pi) => (<div key={pi} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, padding: "7px 0", borderBottom: "1px solid #e5e7eb" }}><span style={{ flex: 1, textAlign: "left" }}><b>{pi + 1}.</b> {prod}</span><span style={{ color: "#999", fontSize: 14, minWidth: 22, textAlign: "center" }}>—</span></div>))}</div><div style={{ color: "#dc2626", fontWeight: "bold", fontSize: 12, textAlign: "center", borderTop: "1.5px solid #dc2626", paddingTop: 6 }}>Respuesta farmacia{resp ? `: ${resp}` : ""}</div><button onClick={() => consultarFarmacia(f)} style={{ background: yaEnviada ? "#999" : "#16a34a", color: "#fff", border: "none", padding: "10px 6px", borderRadius: 8, fontWeight: "bold", width: "100%", fontSize: 13 }}>{yaEnviada ? "✅ Consultado" : "Consultar"}</button></div><div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 6, padding: "8px 10px 4px 10px" }}><div style={{ color: "#16a34a", fontWeight: "bold", fontSize: 14, textAlign: "center", borderBottom: "1.5px solid #16a34a", paddingBottom: 4 }}>{f[0]}</div><div><span style={{ fontSize: 11, lineHeight: 1.3, display: "block", marginTop: 6 }}>{f[2]} - {f[1]}</span>{f[3] && <><span style={{ fontSize: 11, color: "#0369a1", fontWeight: "bold" }}>🕒 {f[3]}</span><br /></>}{yaEnviada && <span style={{ fontSize: 11, color: "#16a34a", fontWeight: "bold" }}>✅ Consultado</span>}</div><div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <button onClick={() => contactoWhatsApp(f)} style={{ background: "#fff", color: "#16a34a", border: "1.5px solid #16a34a", padding: "6px 8px", borderRadius: 8, fontWeight: "bold", fontSize: 11, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <span style={{ width: 22, height: 18, background: "#fff", border: "1.5px solid #16a34a", borderRadius: 8, borderBottomLeftRadius: 2, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 1 }}><span style={{ width: 3, height: 3, background: "#16a34a", borderRadius: "50%" }}></span><span style={{ width: 3, height: 3, background: "#16a34a", borderRadius: "50%" }}></span><span style={{ width: 3, height: 3, background: "#16a34a", borderRadius: "50%" }}></span></span>Contacto</button>
                <button onClick={() => { if (!pedirCiudad()) return; const esGuardia = modoSoloGuardia || f[4].startsWith("guardia-"); const query = esGuardia ? `farmacia de guardia ${f[0]} ${f[2]} ${f[1]}` : `Farmacia ${f[0]} ${f[2]}`; window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, "_blank"); }} style={{ background: "#b3e0ff", color: "#0369a1", border: "1.5px solid #0369a1", padding: "6px 5px", borderRadius: 8, fontWeight: "bold", width: "100%", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0369a1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-6.5-5.5-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.5 12 21 12 21z"/></svg>Cómo llegar</button></div></div></div>); })}
            </>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => { if (!pedirCiudad()) return; buscarGuardia(); }} style={{ flex: 1, padding: 8, borderRadius: 10, fontWeight: "bold", background: "#dbeafe", border: "1.5px solid #0090ff", fontSize: 13, color: "#000" }}>🌙 Farmacias de guardia →<br /><span style={{ fontWeight: "normal", fontSize: 11 }}>Solo guardias de hoy en Maps</span></button>
            <button onClick={() => { if (!pedirCiudad()) return; buscarCercanas(); }} style={{ flex: 1, padding: 8, borderRadius: 10, fontWeight: "bold", background: "#e6f7ee", border: "1.5px solid #16a34a", fontSize: 13, color: "#000" }}>Farmacias cercanas →<br /><span style={{ fontWeight: "normal", fontSize: 11 }}>Cerca de ti en Maps</span></button>
          </div>
          <div style={{ background: "#e6f7ee", border: "1.5px solid #16a34a", borderRadius: 10, padding: "6px 8px 8px", marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: "0 0 42%", minWidth: 0 }}>
              <button onClick={() => window.open(`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent("Hola FarmaCerca 24h, tengo una duda, ¿me ayudáis?")}`, "_blank")} style={{ width: "100%", background: "#fff", color: "#16a34a", border: "1.5px solid #16a34a", padding: "9px 4px", borderRadius: 8, fontWeight: "bold", fontSize: 12 }}>💬 Chat de ayuda →</button>
              <a href={`mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent("Duda FarmaCerca 24h")}&body=${encodeURIComponent("Hola FarmaCerca 24h, tengo una duda: ")}`} style={{ width: "100%", background: "#fff", color: "#0369a1", border: "1.5px solid #0369a1", padding: "9px 2px", borderRadius: 8, fontWeight: "bold", fontSize: 10, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>✉️ {EMAIL_CONTACTO} →</a>
            </div>
            <img src="/logo.png" alt="FarmaCerca 24h - A un mensaje de ti" style={{ flex: 1, minWidth: 0, width: "100%", height: "78px", objectFit: "contain", display: "block", mixBlendMode: "multiply" }} />
          </div>
        </>
      )}
      {vista === "farmacia" && (
        <div>
          <p style={{ background: "#e0f2fe", padding: 10, borderRadius: 10 }}>🏪 <b>Vista FARMACIA - Prueba</b><br />Te ha llegado este WhatsApp al 634467345:</p>
          <div style={{ background: "#dcfce7", padding: 12, borderRadius: 12 }}><b>Hola, soy FarmaCerca 24h.</b><br />Cliente en {localidad || "Málaga"} ({horario}) pregunta:<br />{productos.length === 0 ? <i>1. Ibuprofeno 600mg - escribe un producto como cliente primero</i> : productos.map((p, i) => <div key={i}>{i + 1}. {p}</div>)}<p><b>¿Lo tienes? Elige una opción:</b></p></div>
          {seleccionadasLista.slice(0, 3).map((f, idx) => (<div key={idx} style={{ border: "1px solid #ccc", borderRadius: 12, padding: 10, marginTop: 10 }}><b>{idx + 1}. {f[0]} - {f[1]}</b><div style={{ display: "flex", gap: 6, marginTop: 8 }}><button onClick={() => { setRespuestas({ ...respuestas, [idx]: "✅ TENGO" }); setVista("cliente"); }} style={{ flex: 1, padding: 10, background: "#16a34a", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>✅ TENGO</button><button onClick={() => { setRespuestas({ ...respuestas, [idx]: "❌ NO TENGO" }); setVista("cliente"); }} style={{ flex: 1, padding: 10, background: "#ef4444", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>❌ NO TENGO</button><button onClick={() => { setRespuestas({ ...respuestas, [idx]: "✏️ BAJO PEDIDO" }); setVista("cliente"); }} style={{ flex: 1, padding: 10, background: "#f59e0b", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>✏️ PEDIDO</button></div></div>))}
          {seleccionadasLista.length === 0 && tres.slice(0, 3).map((f, idx) => (<div key={idx} style={{ border: "1px solid #ccc", borderRadius: 12, padding: 10, marginTop: 10 }}><b>{idx + 1}. {f[0]} - {f[1]}</b><div style={{ display: "flex", gap: 6, marginTop: 8 }}><button onClick={() => { setRespuestas({ ...respuestas, [idx]: "✅ TENGO" }); setVista("cliente"); }} style={{ flex: 1, padding: 10, background: "#16a34a", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>✅ TENGO</button><button onClick={() => { setRespuestas({ ...respuestas, [idx]: "❌ NO TENGO" }); setVista("cliente"); }} style={{ flex: 1, padding: 10, background: "#ef4444", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>❌ NO TENGO</button><button onClick={() => { setRespuestas({ ...respuestas, [idx]: "✏️ BAJO PEDIDO" }); setVista("cliente"); }} style={{ flex: 1, padding: 10, background: "#f59e0b", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>✏️ PEDIDO</button></div></div>))}
        </div>
      )}
      <footer style={{ textAlign: "center", padding: "12px 0 6px" }}>
        <div style={{ background: "#e6f7ee", border: "1.5px solid #16a34a", borderRadius: 16, padding: 8, margin: "8px 0", fontWeight: "bold", fontSize: 13 }}>Aviso Legal &nbsp;•&nbsp; Privacidad &nbsp;•&nbsp; Términos &nbsp;•&nbsp; Cookies</div>
        <p style={{ fontSize: 12 }}>Farmacerca 24 h solo informa de disponibilidad.<br />La venta y dispensación la realiza la farmacia autorizada.</p>
        <p style={{ fontSize: 11, color: "#666" }}>{farmaciasLista.length} farmacias • {localidades.length} ciudades y pedanías</p>
      </footer>
      <div style={{ background: "#00bfa6", color: "#fff", textAlign: "center", padding: "18px 12px 22px", margin: "0 -12px -12px" }}>
        <p style={{ margin: 0, fontSize: 15, fontWeight: "bold", lineHeight: 1.4 }}>Farmacerca24h, tu buscador de farmacias en Málaga</p>
        <p style={{ margin: "6px 0 0", fontSize: 12, lineHeight: 1.4, opacity: 0.95 }}>Solo informamos de su localización y stock. No vendemos.</p>
      </div>
      {mostrarCompartir && (
        <div onClick={cerrarCompartir} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: "100%", maxWidth: 480, borderRadius: "20px 20px 0 0", padding: "16px 14px 22px", boxSizing: "border-box" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><b style={{ fontSize: 17 }}>Compartir FarmaCerca 24h</b><button onClick={cerrarCompartir} style={{ border: "none", background: "#eee", borderRadius: "50%", width: 30, height: 30, fontSize: 16 }}>✕</button></div>
            <p style={{ fontSize: 13, color: "#666", margin: "6px 0 12px" }}>Elige cómo quieres mandarlo:</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              <div onClick={compartirWhatsApp} style={{ ...estiloCaja, background: "#dcfce7", borderColor: "#25D366" }}><span style={{ fontSize: 28 }}>💬</span><b style={{ fontSize: 12, color: "#075e54" }}>WhatsApp</b><span style={{ fontSize: 11, color: "#666" }}>Mandar</span></div>
              <div onClick={compartirProximidad} style={{ ...estiloCaja, background: "#fffbeb", borderColor: "#fde68a" }}><span style={{ fontSize: 28 }}>📡</span><b style={{ fontSize: 12, color: "#92400e" }}>En proximidad</b><span style={{ fontSize: 11, color: "#666" }}>Bluetooth y Wi-Fi</span></div>
              <div onClick={copiarEnlace} style={{ ...estiloCaja, background: "#f3f4f6", borderColor: "#9ca3af" }}><span style={{ fontSize: 28 }}>🔗</span><b style={{ fontSize: 12, color: "#374151" }}>Copiar enlace</b><span style={{ fontSize: 11, color: "#666" }}>Para pegar</span></div>
              <div onClick={compartirCorreo} style={{ ...estiloCaja, background: "#fee2e2", borderColor: "#ea4335" }}><span style={{ fontSize: 28 }}>✉️</span><b style={{ fontSize: 12, color: "#991b1b" }}>Correo</b><span style={{ fontSize: 11, color: "#666" }}>Gmail / Outlook</span></div>
              <div onClick={() => { window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, "_blank"); setMostrarCompartir(false); }} style={{ ...estiloCaja, background: "#dbeafe", borderColor: "#1877F2" }}><span style={{ fontSize: 28 }}>📘</span><b style={{ fontSize: 12, color: "#1e40af" }}>Facebook</b><span style={{ fontSize: 11, color: "#666" }}>Publicar</span></div>
              <div onClick={() => { window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(textoCompartir)}&url=${encodeURIComponent(window.location.href)}`, "_blank"); setMostrarCompartir(false); }} style={{ ...estiloCaja, background: "#f3f4f6", borderColor: "#000" }}><span style={{ fontSize: 28 }}>✖️</span><b style={{ fontSize: 12, color: "#000" }}>X / Twitter</b><span style={{ fontSize: 11, color: "#666" }}>Publicar</span></div>
            </div>
            <p style={{ fontSize: 12, color: "#666", textAlign: "center", margin: "14px 0 0" }}>Para En proximidad, ten Bluetooth y Wi-Fi activados en los dos móviles.</p>
          </div>
        </div>
      )}
      {mostrarDescargar && (
        <div onClick={() => setMostrarDescargar(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 210, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: "100%", maxWidth: 480, borderRadius: "20px 20px 0 0", padding: "16px 14px 22px", boxSizing: "border-box", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><b style={{ fontSize: 17 }}>⬇️ Descargar acceso directo</b><button onClick={() => setMostrarDescargar(false)} style={{ border: "none", background: "#eee", borderRadius: "50%", width: 30, height: 30, fontSize: 16 }}>✕</button></div>
            <p style={{ fontSize: 13, color: "#666", margin: "6px 0 12px", textAlign: "center" }}>Escanea este QR con otro móvil para abrir FarmaCerca 24h</p>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <img src={qrUrl} alt="Código QR FarmaCerca 24h" style={{ width: 220, height: 220, border: "2px solid #16a34a", borderRadius: 12, display: "block" }} />
              <b style={{ fontSize: 14, color: "#16a34a" }}>FarmaCerca 24h - A un mensaje de ti</b>
              <p style={{ fontSize: 12, color: "#666", margin: 0, textAlign: "center", wordBreak: "break-all" }}>{urlActual}</p>
            </div>
            <div style={{ background: "#f0fdf4", border: "1.5px solid #16a34a", borderRadius: 12, padding: 10, marginTop: 14 }}>
              <b style={{ fontSize: 14 }}>📱 En Android (Chrome):</b>
              <p style={{ fontSize: 13, margin: "6px 0 0", lineHeight: 1.5 }}>1. Toca los 3 puntitos arriba a la derecha<br />2. Toca <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b><br />3. Toca <b>Añadir</b>. Ya tienes el icono en tu móvil.</p>
            </div>
            <div style={{ background: "#e0f2fe", border: "1.5px solid #0090ff", borderRadius: 12, padding: 10, marginTop: 8 }}>
              <b style={{ fontSize: 14 }}>🍎 En iPhone (Safari):</b>
              <p style={{ fontSize: 13, margin: "6px 0 0", lineHeight: 1.5 }}>1. Toca el cuadradito con la flecha hacia arriba (abajo)<br />2. Baja y toca <b>Añadir a pantalla de inicio</b><br />3. Toca <b>Añadir</b>. Ya tienes el icono en tu móvil.</p>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={copiarEnlace} style={{ flex: 1, background: "#fff", color: "#16a34a", border: "1.5px solid #16a34a", padding: "10px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 13 }}>🔗 Copiar enlace</button>
              <button onClick={compartirWhatsApp} style={{ flex: 1, background: "#25D366", color: "#fff", border: "none", padding: "10px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 13 }}>💬 Mandar por WhatsApp</button>
            </div>
            <p style={{ fontSize: 11, color: "#999", textAlign: "center", margin: "10px 0 0" }}>No ocupa espacio, no es de Play Store. Es un acceso directo a tu web.</p>
          </div>
        </div>
      )}
    </main>
  );
}
