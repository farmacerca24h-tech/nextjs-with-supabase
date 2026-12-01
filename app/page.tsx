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
  const [promptInstalacion, setPromptInstalacion] = useState<any>(null);
  const [mensajeInstalacion, setMensajeInstalacion] = useState("");
  useEffect(() => { try { setUrlActual(window.location.href); } catch (e) {} }, []);
  useEffect(() => { try { const guardados = localStorage.getItem("farmacerca_productos"); if (guardados) setProductos(JSON.parse(guardados)); } catch (e) {} }, []);
  useEffect(() => { try { localStorage.setItem("farmacerca_productos", JSON.stringify(productos)); } catch (e) {} }, [productos]);
  useEffect(() => {
    const guardarPrompt = (e: any) => { e.preventDefault(); setPromptInstalacion(e); };
    window.addEventListener("beforeinstallprompt", guardarPrompt);
    return () => window.removeEventListener("beforeinstallprompt", guardarPrompt);
  }, []);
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
  const textoHorarioDisponibles = festivo ? "Horario festivo" : (guardia && !diurno) ? "Horario de guardia" : "Horario diurno";
  const filtradas = listaActiva.filter((f) => !localidad || f[1] === localidad);
  const tres = filtradas;
  const normalizar = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ");
  const ciudadYaElegida = localidad !== "" && busquedaCiudad === localidad;
  const sugerencias = ciudadYaElegida ? localidades : busquedaCiudad.trim() === "" ? localidades : localidades.filter((l) => normalizar(l).includes(normalizar(busquedaCiudad)));
  const seleccionadasLista = filtradas.filter((f) => seleccionadas.includes(f[4]));
  const elegirCiudad = (ciudad: string) => { setLocalidad(ciudad); setBusquedaCiudad(ciudad); setMostrarSugerencias(false); setErrorCiudad(false); setEnviadasA([]); setCiudadFijada(true); setTerminado(false); const todasDeEsaCiudad = listaActiva.filter((f) => f[1] === ciudad).map((f) => f[4]); setSeleccionadas(todasDeEsaCiudad); };
  const pedirCiudad = () => { if (!localidad) { setErrorCiudad(true); setMostrarSugerencias(true); setTimeout(() => setErrorCiudad(false), 3000); return false; } setErrorCiudad(false); return true; };
  const quitarFarmacia = (key: string) => { setSeleccionadas(seleccionadas.filter((x) => x !== key)); };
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
  const volverAlInicio = () => { setMostrarCompartir(false); setMostrarDescargar(false); setVista("cliente"); try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { window.scrollTo(0, 0); } };
  const compartirWhatsApp = () => { window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setCompartido(true); setTimeout(() => setCompartido(false), 3000); };
  const compartirFacebook = () => { window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, "_blank"); setCompartido(true); setTimeout(() => setCompartido(false), 3000); };
  const compartirInstagram = async () => { try { await navigator.clipboard.writeText(textoCompartir + window.location.href); } catch (e) {} window.open("https://www.instagram.com/", "_blank"); setCompartido(true); setTimeout(() => setCompartido(false), 3000); };
  const compartirTikTok = async () => { try { await navigator.clipboard.writeText(textoCompartir + window.location.href); } catch (e) {} window.open("https://www.tiktok.com/", "_blank"); setCompartido(true); setTimeout(() => setCompartido(false), 3000); };
  const compartirTelegram = () => { window.open(`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(textoCompartir)}`, "_blank"); setCompartido(true); setTimeout(() => setCompartido(false), 3000); };
  const compartirCorreo = () => { window.open(`mailto:?subject=${encodeURIComponent("FarmaCerca 24h")}&body=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setCompartido(true); setTimeout(() => setCompartido(false), 3000); };
  const copiarEnlace = async () => { await navigator.clipboard.writeText(window.location.href); setCompartido(true); setTimeout(() => setCompartido(false), 3000); };
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=16a34a&data=${encodeURIComponent(urlActual || "https://farmacerca24h.es")}`;
  const compartirImagenQR = async () => {
    try {
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const file = new File([blob], "farmacerca24h-qr.png", { type: "image/png" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ title: "FarmaCerca 24h", text: textoCompartir, files: [file] }); setMostrarDescargar(false); return; }
      throw new Error("no-share");
    } catch (e) { compartirWhatsApp(); setMostrarDescargar(false); }
  };
  const descargarQRDirecto = async () => {
    try {
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "farmacerca24h-qr.png"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    } catch (e) { window.open(qrUrl, "_blank"); }
  };
  const anadirAccesoDirecto = async () => {
    if (promptInstalacion) { try { promptInstalacion.prompt(); const r = await promptInstalacion.userChoice; if (r.outcome === "accepted") { setMensajeInstalacion("✅ ¡Listo! Ya tienes el acceso directo."); setPromptInstalacion(null); } else { setMensajeInstalacion(""); } } catch (e) {} return; }
    const esIPhone = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (esIPhone) { setMensajeInstalacion("En iPhone: Compartir (abajo) > Añadir a pantalla de inicio."); }
    else { setMensajeInstalacion("En Android: ⋮ (arriba) > Añadir a pantalla de inicio."); }
  };
  const rojoCiudad = errorCiudad && !localidad;
  const estiloCaja: React.CSSProperties = { background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 12, padding: "14px 6px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer", textAlign: "center", boxShadow: "none" };
  const estiloLeyenda: React.CSSProperties = { display: "flex", alignItems: "center", gap: 1, whiteSpace: "nowrap", fontSize: 10, lineHeight: 1, letterSpacing: "-0.2px" };
  const estiloFlechaListo: React.CSSProperties = { background: "#16a34a", color: "#ffffff", border: "1.5px solid #16a34a", borderRadius: 4, padding: "1px 4px", fontSize: 14, lineHeight: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 20, minHeight: 20, width: 20, height: 20, fontWeight: "bold", boxShadow: "none", boxSizing: "border-box" };
  return (
    <main style={{ maxWidth: 480, width: "100%", margin: "0 auto", padding: 12, fontFamily: "sans-serif", background: "#fff", boxSizing: "border-box", overflowX: "hidden", paddingBottom: 90 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: "100%", boxSizing: "border-box", padding: "6px 0 10px" }}>
        <img src="/logo.png" alt="Farmacerca 24h" style={{ height: "110px", width: "auto", maxWidth: "100%", display: "block", boxShadow: "none", filter: "none" }} />
        <div style={{ display: "flex", flexDirection: "row", gap: 8, width: "100%", boxSizing: "border-box", justifyContent: "center" }}>
          <button onClick={abrirCompartir} style={{ flex: "0 0 46%", minWidth: 0, maxWidth: 200, background: "#f0fdf4", color: "#16a34a", border: "2px solid #16a34a", padding: "9px 2px", borderRadius: 12, fontWeight: "bold", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, whiteSpace: "nowrap", boxSizing: "border-box", boxShadow: "none", outline: "none" }}>{compartido ? "✅ ¡Compartido!" : <><span style={estiloFlechaListo}>↗</span> Compartir</>}</button>
          <button onClick={() => setMostrarDescargar(true)} style={{ flex: "0 0 46%", minWidth: 0, maxWidth: 200, background: "#f0fdf4", color: "#16a34a", border: "2px solid #16a34a", padding: "9px 2px", borderRadius: 12, fontWeight: "bold", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, whiteSpace: "nowrap", boxSizing: "border-box", boxShadow: "none", outline: "none" }}><span style={estiloFlechaListo}>↓</span> Descargar</button>
        </div>
        {compartido && <p style={{ fontSize: 12, color: "#16a34a", fontWeight: "bold", margin: 0, textAlign: "center" }}>¡Compartido! Cuando vuelvas toca abajo en Volver al inicio.</p>}
      </div>
      <div style={{ display: "flex", gap: 8, margin: "4px 0 12px" }}>
        <button onClick={() => setVista("cliente")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "cliente" ? "#16a34a" : "#eee", color: vista === "cliente" ? "#fff" : "#000", border: "none", fontWeight: "bold", boxShadow: "none" }}>👤 Soy CLIENTE</button>
        <button onClick={() => setVista("farmacia")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "farmacia" ? "#0ea5e9" : "#eee", color: vista === "farmacia" ? "#fff" : "#000", border: "none", fontWeight: "bold", boxShadow: "none" }}>🏪 Soy FARMACIA (Prueba)</button>
      </div>
      {vista === "cliente" && (
        <>
          <p style={{ fontWeight: "bold", margin: "8px 0 4px", fontSize: 18 }}>1º Elige tu ciudad o pedanía:</p>
          <div style={{ position: "relative", width: "100%", boxSizing: "border-box" }}>
            <span style={{ position: "absolute", left: 12, top: 13, fontSize: 18, zIndex: 2 }}>📌</span>
            <input value={busquedaCiudad} onChange={(e) => { setBusquedaCiudad(e.target.value); setMostrarSugerencias(true); setErrorCiudad(false); setCiudadFijada(false); if (e.target.value === "") setLocalidad(""); }} onFocus={() => setMostrarSugerencias(true)} placeholder="Escribe tú ciudad o pedanía" style={{ width: "100%", padding: "14px 95px 14px 40px", borderRadius: 12, border: rojoCiudad ? "2px solid #dc2626" : "2px solid #16a34a", fontSize: 16, background: rojoCiudad ? "#fee2e2" : "#f0fdf4", boxSizing: "border-box", boxShadow: "none", outline: "none" }} />
            {localidad && <span style={{ position: "absolute", right: 32, top: 15, fontSize: 12, fontWeight: "bold", color: "#16a34a", background: "#dcfce7", border: "1px solid #16a34a", borderRadius: 999, padding: "3px 8px", zIndex: 2, whiteSpace: "nowrap" }}>{listaActiva.filter((f) => f[1] === localidad).length} farmacias</span>}
            <button onClick={() => setMostrarSugerencias(!mostrarSugerencias)} style={{ position: "absolute", right: 12, top: 13, background: "transparent", color: "#16a34a", border: "none", fontSize: 14, fontWeight: "bold", zIndex: 3, padding: 0 }}>▼</button>
            {mostrarSugerencias && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "2px solid #16a34a", borderTop: "none", borderRadius: "0 0 12px 12px", maxHeight: 220, overflowY: "auto", zIndex: 20, boxShadow: "none", boxSizing: "border-box" }}>
                {sugerencias.length === 0 && <div style={{ padding: 12, fontSize: 14, color: "#666" }}>No hay ninguna ciudad con ese nombre. Prueba con otra.</div>}
                {sugerencias.map((l) => (
                  <div key={l} onClick={() => elegirCiudad(l)} style={{ padding: "12px 14px", borderBottom: "1px solid #eee", fontSize: 16, cursor: "pointer", background: localidad === l ? "#f0fdf4" : "#fff", fontWeight: localidad === l ? "bold" : "normal" }}>{l} <span style={{ color: "#16a34a", fontSize: 13 }}>({listaActiva.filter((f) => f[1] === l).length})</span></div>
                ))}
              </div>
            )}
          </div>
          <h3 style={{ color: localidad ? "#16a34a" : "#999", fontSize: 22, margin: "10px 0 4px", fontWeight: "bold", fontFamily: "sans-serif", letterSpacing: 0 }}>💬 Chats de consultas</h3>
          <div onClick={() => { if (!localidad) pedirCiudad(); }} style={{ position: "relative", display: "flex", alignItems: "center", border: `2px solid ${localidad ? "#16a34a" : "#ccc"}`, borderRadius: 12, overflow: "hidden", background: localidad ? "#f0fdf4" : "#f5f5f5", width: "100%", boxSizing: "border-box", paddingRight: 4, gap: 4, boxShadow: "none" }}>
            <span style={{ position: "absolute", left: 10, top: 13, fontSize: 17, zIndex: 2, pointerEvents: "none" }}>🔍</span>
            <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 4 }}>
              <input value={texto} onChange={(e) => { setTexto(e.target.value); setErrorProducto(""); }} onKeyDown={(e) => { if (e.key === "Enter") { agregarProducto(); } }} onFocus={() => { if (!localidad) pedirCiudad(); }} placeholder="Escribe el producto" style={{ flex: 1, minWidth: 0, padding: "14px 2px 14px 36px", border: "none", background: "transparent", fontSize: 16, color: "#666", boxShadow: "none", outline: "none" }} />
              <button onClick={agregarProducto} style={{ background: "#e5e7eb", color: "#666", border: "1px solid #d1d5db", padding: "6px 10px", borderRadius: 8, fontWeight: "bold", fontSize: 24, lineHeight: 1, whiteSpace: "nowrap", flexShrink: 0, boxShadow: "none" }}>+</button>
            </div>
            <button onClick={pulsarTerminado} style={{ background: "#16a34a", color: "#fff", border: "none", padding: "10px 12px", borderRadius: 10, fontWeight: "bold", fontSize: 14, whiteSpace: "nowrap", flexShrink: 0, boxShadow: "none" }}>Listo</button>
          </div>
          {errorProducto && <p style={{ background: "#fee2e2", border: "1px solid #ef4444", padding: 8, borderRadius: 8, fontSize: 13, margin: "8px 0 0", color: "#991b1b", fontWeight: "bold" }}>⚠️ {errorProducto}</p>}
          {productos.map((p, i) => (<div key={i} style={{ display: "flex", justifyContent: "space-between", background: "#f0fdf4", padding: 10, borderRadius: 10, marginTop: 8, border: "1px solid #bbf7d0" }}><span><b>{i + 1}.</b> {p}</span><button onClick={() => setProductos(productos.filter((_, x) => x !== i))} style={{ border: "none", background: "none", fontSize: 16 }}>❌</button></div>))}
          {terminado && <p style={{ background: "#dcfce7", border: "1.5px solid #16a34a", padding: 10, borderRadius: 10, fontSize: 14, fontWeight: "bold", textAlign: "center", margin: "8px 0 0" }}>Listo. Ya puedes tocar Consultar en la farmacia que quieras.</p>}
          {localidad && (
            <>
              <h3 style={{ color: "#16a34a", fontSize: 22, margin: "12px 0 4px", fontWeight: "bold", fontFamily: "sans-serif", letterSpacing: 0, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}><span style={{ width: 15, height: 15, minWidth: 15, border: "1.5px solid #16a34a", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxSizing: "border-box" }}><span style={{ width: 7, height: 7, background: "#16a34a", borderRadius: "50%", display: "block" }}></span></span>Disponibles ahora - <span style={{ color: "#000", fontWeight: "bold" }}>{textoHorarioDisponibles}</span></h3>
              <div style={{ display: "flex", flexDirection: "row", flexWrap: "nowrap", justifyContent: "space-between", alignItems: "center", gap: 2, fontWeight: "bold", margin: "0 0 8px", background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 4px", lineHeight: 1, whiteSpace: "nowrap", overflow: "hidden", boxSizing: "border-box", width: "100%" }}>
                <span style={estiloLeyenda}><span style={{ color: "#16a34a", fontSize: 11 }}>✓</span> En stock</span>
                <span style={estiloLeyenda}><span style={{ color: "#dc2626", fontSize: 11 }}>✗</span> Sin stock</span>
                <span style={estiloLeyenda}><span style={{ fontSize: 11 }}>👁</span> Otra marca</span>
                <span style={estiloLeyenda}><span style={{ fontSize: 11 }}>✏️</span> Bajo pedido</span>
              </div>
              {seleccionadasLista.map((f, idx) => { const yaEnviada = enviadasA.includes(f[4]); const resp = respuestas[idx]; return (<div key={f[4]} style={{ position: "relative", border: "2.5px solid #16a34a", borderRadius: 10, padding: 10, marginTop: 8, marginBottom: 0, display: "flex", gap: 0, boxSizing: "border-box", minHeight: 150, alignItems: "stretch", background: "#f0fdf4", overflow: "hidden" }}><div style={{ position: "absolute", top: 4, left: 4, background: "#16a34a", color: "#fff", width: 20, height: 20, minWidth: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 11, zIndex: 2 }}>{idx + 1}</div><button onClick={() => quitarFarmacia(f[4])} style={{ position: "absolute", top: 4, right: 4, background: "none", border: "none", fontSize: 16, zIndex: 3, padding: 2, lineHeight: 1 }}>❌</button><div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8, padding: "8px 10px 4px 18px", borderRight: "1.5px solid #ccc" }}><div style={{ color: "#dc2626", fontWeight: "bold", fontSize: 14, textAlign: "center", borderBottom: "1.5px solid #dc2626", paddingBottom: 4 }}>Productos</div><div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8, fontSize: 14, lineHeight: 1.4 }}>{productos.length === 0 ? <div style={{ textAlign: "center", color: "#666", fontSize: 12, padding: "10px 0" }}>Sin productos todavía.<br />Escribe arriba y toca +</div> : productos.map((prod, pi) => (<div key={pi} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, padding: "7px 0", borderBottom: "1px solid #e5e7eb" }}><span style={{ flex: 1, textAlign: "left" }}><b>{pi + 1}.</b> {prod}</span><span style={{ color: "#999", fontSize: 14, minWidth: 22, textAlign: "center" }}>—</span></div>))}</div><div style={{ color: "#dc2626", fontWeight: "bold", fontSize: 12, textAlign: "center", borderTop: "1.5px solid #dc2626", paddingTop: 6 }}>Respuesta farmacia{resp ? `: ${resp}` : ""}</div><button onClick={() => consultarFarmacia(f)} style={{ background: yaEnviada ? "#999" : "#16a34a", color: "#fff", border: "none", padding: "10px 6px", borderRadius: 8, fontWeight: "bold", width: "100%", fontSize: 13 }}>{yaEnviada ? "✅ Consultado" : "Consultar"}</button></div><div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 6, padding: "8px 10px 4px 10px", paddingTop: 4 }}><div style={{ color: "#16a34a", fontWeight: "bold", fontSize: 14, textAlign: "center", borderBottom: "1.5px solid #16a34a", paddingBottom: 4 }}>{f[0]}</div><div><span style={{ fontSize: 11, lineHeight: 1.3, display: "block", marginTop: 6 }}>{f[2]} - {f[1]}</span>{f[3] && <><span style={{ fontSize: 11, color: "#0369a1", fontWeight: "bold" }}>🕒 {f[3]}</span><br /></>}{yaEnviada && <span style={{ fontSize: 11, color: "#16a34a", fontWeight: "bold" }}>✅ Consultado</span>}</div><div style={{ display: "flex", flexDirection: "column", gap: 6 }}><button onClick={() => contactoWhatsApp(f)} style={{ background: "#fff", color: "#16a34a", border: "1.5px solid #16a34a", padding: "6px 8px", borderRadius: 8, fontWeight: "bold", fontSize: 11, width: "100%" }}>📞 Contacto</button><button onClick={() => { if (!pedirCiudad()) return; const esGuardia = modoSoloGuardia || f[4].startsWith("guardia-"); const query = esGuardia ? `farmacia de guardia ${f[0]} ${f[2]} ${f[1]}` : `Farmacia ${f[0]} ${f[2]}`; window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, "_blank"); }} style={{ background: "#dbeafe", color: "#000000", border: "1.5px solid #0090ff", padding: "6px 5px", borderRadius: 8, fontWeight: "bold", width: "100%", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}><span style={{ display: "inline-flex", alignItems: "center" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0090ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-6.5-5.5-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.5 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.5"/></svg></span>Cómo llegar</button></div></div></div>); })}
            </>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => { if (!pedirCiudad()) return; buscarGuardia(); }} style={{ flex: 1, padding: 8, borderRadius: 10, fontWeight: "bold", background: "#dbeafe", border: "1.5px solid #0090ff", fontSize: 13, color: "#000" }}>🌙 Farmacias de guardia<br /><span style={{ fontWeight: "normal", fontSize: 11 }}>Solo guardias de hoy en Maps</span></button>
            <button onClick={() => { if (!pedirCiudad()) return; buscarCercanas(); }} style={{ flex: 1, padding: 8, borderRadius: 10, fontWeight: "bold", background: "#e6f7ee", border: "1.5px solid #16a34a", fontSize: 13, color: "#000", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>Farmacias cercanas<br /><span style={{ fontWeight: "normal", fontSize: 11 }}>Cerca de ti en Maps</span><span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", marginTop: 2 }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-6.5-5.5-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.5 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.5"/></svg></span></button>
          </div>
          <div style={{ color: "#000000", fontWeight: "bold", fontSize: 18, lineHeight: 1.1, textAlign: "left", margin: "12px 0 4px", paddingLeft: 4 }}>Contacto Farmacerca24h:</div>
          <div style={{ background: "#f0fdf4", border: "1.5px solid #22c55e", borderRadius: 10, padding: 8, marginTop: 0, overflow: "hidden", boxShadow: "none", display: "flex", flexDirection: "column", gap: 8 }}>
            <button onClick={() => window.open(`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent("Hola FarmaCerca 24h, tengo una duda, ¿me ayudáis?")}`, "_blank")} style={{ width: "100%", background: "#fff", color: "#16a34a", border: "1.5px solid #16a34a", padding: "12px 4px", borderRadius: 8, fontWeight: "bold", fontSize: 14, whiteSpace: "nowrap", boxShadow: "none", textAlign: "center", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><span style={{ fontSize: 14 }}>💬</span> Chat de ayuda</button>
            <a href={`mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent("Duda FarmaCerca 24h")}&body=${encodeURIComponent("Hola FarmaCerca 24h, tengo una duda: ")}`} style={{ width: "100%", background: "#fff", color: "#0369a1", border: "1.5px solid #0369a1", padding: "12px 6px", borderRadius: 8, fontWeight: "bold", fontSize: 14, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxSizing: "border-box", boxShadow: "none", wordBreak: "break-all", overflowWrap: "anywhere", lineHeight: 1.3, textAlign: "center", whiteSpace: "normal" }}><span style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0369a1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" fill="none"/><path d="m22 7-10 6L2 7" fill="none"/></svg></span><span style={{ wordBreak: "break-all", overflowWrap: "anywhere" }}>{EMAIL_CONTACTO}</span></a>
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
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff", borderTop: "1.5px solid #16a34a", padding: "8px 12px", display: "flex", gap: 8, zIndex: 150, boxSizing: "border-box" }}>
        <button onClick={volverAlInicio} style={{ flex: 1, background: "#16a34a", color: "#fff", border: "none", padding: "11px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 15, boxShadow: "none" }}>← Volver al inicio</button>
        <button onClick={() => { try { window.history.back(); } catch (e) { volverAlInicio(); } }} style={{ flex: 1, background: "#fff", color: "#16a34a", border: "1.5px solid #16a34a", padding: "11px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 15, boxShadow: "none" }}>← Atrás</button>
      </div>
      {mostrarCompartir && (
        <div onClick={cerrarCompartir} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: "100%", maxWidth: 480, borderRadius: "20px 20px 0 0", padding: "16px 14px 22px", boxSizing: "border-box", boxShadow: "none", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><b style={{ fontSize: 17 }}>Compartir FarmaCerca 24h</b><button onClick={cerrarCompartir} style={{ border: "none", background: "#eee", borderRadius: "50%", width: 30, height: 30, fontSize: 16, boxShadow: "none" }}>✕</button></div>
            <p style={{ fontSize: 13, color: "#666", margin: "6px 0 12px" }}>Elige dónde quieres mandarlo:</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div onClick={compartirWhatsApp} style={{ ...estiloCaja, background: "#dcfce7", borderColor: "#25D366" }}><span style={{ fontSize: 28 }}>💬</span><b style={{ fontSize: 13, color: "#075e54" }}>WhatsApp</b><span style={{ fontSize: 11, color: "#666" }}>Mandar directo</span></div>
              <div onClick={compartirFacebook} style={{ ...estiloCaja, background: "#dbeafe", borderColor: "#1877F2" }}><span style={{ fontSize: 28, color: "#1877F2", fontWeight: "bold" }}>f</span><b style={{ fontSize: 13, color: "#1877F2" }}>Facebook</b><span style={{ fontSize: 11, color: "#666" }}>Publicar / mandar</span></div>
              <div onClick={compartirInstagram} style={{ ...estiloCaja, background: "#fce7f3", borderColor: "#E1306C" }}><span style={{ fontSize: 28 }}>📷</span><b style={{ fontSize: 13, color: "#E1306C" }}>Instagram</b><span style={{ fontSize: 11, color: "#666" }}>Copia y pega</span></div>
              <div onClick={compartirTikTok} style={{ ...estiloCaja, background: "#fefce8", borderColor: "#eab308" }}><span style={{ fontSize: 28 }}>🎵</span><b style={{ fontSize: 13, color: "#000" }}>TikTok</b><span style={{ fontSize: 11, color: "#666" }}>Copia y pega</span></div>
              <div onClick={compartirTelegram} style={{ ...estiloCaja, background: "#e0f2fe", borderColor: "#229ED9" }}><span style={{ fontSize: 28 }}>✈️</span><b style={{ fontSize: 13, color: "#229ED9" }}>Telegram</b><span style={{ fontSize: 11, color: "#666" }}>Mandar directo</span></div>
              <div onClick={compartirCorreo} style={{ ...estiloCaja, background: "#eef2ff", borderColor: "#6366f1" }}><span style={{ fontSize: 28 }}>✉️</span><b style={{ fontSize: 13, color: "#4338ca" }}>Correo</b><span style={{ fontSize: 11, color: "#666" }}>Mandar por email</span></div>
              <div onClick={copiarEnlace} style={{ ...estiloCaja, background: "#f3f4f6", borderColor: "#9ca3af" }}><span style={{ fontSize: 28 }}>🔗</span><b style={{ fontSize: 13, color: "#374151" }}>Copiar enlace</b><span style={{ fontSize: 11, color: "#666" }}>Para pegar</span></div>
              <div onClick={volverAlInicio} style={{ ...estiloCaja, background: "#f0fdf4", borderColor: "#16a34a" }}><span style={{ fontSize: 28 }}>🏠</span><b style={{ fontSize: 13, color: "#16a34a" }}>Volver al inicio</b><span style={{ fontSize: 11, color: "#666" }}>Volver a la app</span></div>
            </div>
            <p style={{ fontSize: 12, color: "#666", textAlign: "center", margin: "14px 0 0" }}>Instagram y TikTok no dejan mandar directo, te copian el enlace para que lo pegues. Cuando termines, vuelve con el botón de abajo o con Volver al inicio.</p>
            <button onClick={volverAlInicio} style={{ width: "100%", background: "#16a34a", color: "#fff", border: "none", padding: "12px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 15, boxShadow: "none", marginTop: 12 }}>← Volver al inicio</button>
          </div>
        </div>
      )}
      {mostrarDescargar && (
        <div onClick={() => setMostrarDescargar(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 210, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: "100%", maxWidth: 480, borderRadius: "20px 20px 0 0", padding: "16px 14px 18px", boxSizing: "border-box", boxShadow: "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><b style={{ fontSize: 17 }}>Acceso directo</b><button onClick={() => setMostrarDescargar(false)} style={{ border: "none", background: "#eee", borderRadius: "50%", width: 30, height: 30, fontSize: 16, boxShadow: "none" }}>✕</button></div>
            <p style={{ fontSize: 13, color: "#666", margin: "6px 0 12px", textAlign: "center" }}>Escanea o comparte el QR - Siempre actualizado</p>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <img src={qrUrl} alt="Código QR FarmaCerca 24h" style={{ width: 200, height: 200, border: "2px solid #16a34a", borderRadius: 12, display: "block", boxShadow: "none" }} />
              <b style={{ fontSize: 14, color: "#16a34a" }}>FarmaCerca 24h</b>
            </div>
            <button onClick={compartirImagenQR} style={{ width: "100%", background: "#16a34a", color: "#fff", border: "none", padding: "12px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 15, boxShadow: "none", marginTop: 12 }}>Compartir QR</button>
            <button onClick={anadirAccesoDirecto} style={{ width: "100%", background: "#fff", color: "#16a34a", border: "1.5px solid #16a34a", padding: "12px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 15, boxShadow: "none", marginTop: 8 }}>⬇️ Añadir a pantalla de inicio</button>
            <button onClick={descargarQRDirecto} style={{ width: "100%", background: "#f0fdf4", color: "#16a34a", border: "1.5px solid #16a34a", padding: "11px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 14, boxShadow: "none", marginTop: 8 }}>Descargar QR directo</button>
            <button onClick={volverAlInicio} style={{ width: "100%", background: "#fff", color: "#16a34a", border: "1.5px solid #16a34a", padding: "11px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 14, boxShadow: "none", marginTop: 8 }}>← Volver al inicio</button>
            {mensajeInstalacion && <p style={{ fontSize: 12, color: "#16a34a", fontWeight: "bold", textAlign: "center", margin: "8px 0 0" }}>{mensajeInstalacion}</p>}
            {!mensajeInstalacion && <p style={{ fontSize: 12, color: "#666", textAlign: "center", margin: "10px 0 0", lineHeight: 1.5 }}>Android: ⋮ &gt; Añadir a pantalla de inicio<br />iPhone: Compartir &gt; Añadir a pantalla de inicio</p>}
          </div>
        </div>
      )}
    </main>
  );
}
