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
  const [busquedaFarmacia, setBusquedaFarmacia] = useState("");
  const [busquedaConsulta, setBusquedaConsulta] = useState("");
  const [listaLista, setListaLista] = useState(false);
  const [mostrarLista, setMostrarLista] = useState(true);
  const [mostrarRespuestas, setMostrarRespuestas] = useState(true);
  // 1º NUEVO - Encuentra tu farmacia
  const [busquedaNombreCP, setBusquedaNombreCP] = useState("");
  const [zonaSeleccionada, setZonaSeleccionada] = useState("");
  const [cercaDeMi, setCercaDeMi] = useState(false);
  const [verTodas, setVerTodas] = useState(false);
  const [mostrarZonas, setMostrarZonas] = useState(false);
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
  const zonas = Array.from(new Set(farmaciasDb.map((f) => f.sector).filter(Boolean))).sort();
  const horario = [diurno ? "Diurno" : "", guardia ? "De guardia" : "", festivo ? "Festivo" : ""].filter(Boolean).join(", ") || "Diurno";
  const normalizar = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ");
  // 1º NUEVO: el filtro que usa el 2º y las respuestas
  const filtradas = listaActiva.filter((f) => {
    if (verTodas) return true;
    if (busquedaNombreCP.trim()) {
      const n = normalizar(busquedaNombreCP);
      const farm = farmaciasDb.find((x) => x.pharmacy_key === f[4]);
      return normalizar(f[0] + " " + f[2] + " " + (farm?.codigo_postal || "")).includes(n);
    }
    if (zonaSeleccionada) {
      const farm = farmaciasDb.find((x) => x.pharmacy_key === f[4]);
      return farm?.sector === zonaSeleccionada;
    }
    if (cercaDeMi) return true;
    if (!localidad) return false;
    return f[1] === localidad;
  });
  const tres = filtradas;
  const ciudadYaElegida = localidad !== "" && busquedaCiudad === localidad;
  const sugerencias = ciudadYaElegida ? localidades : busquedaCiudad.trim() === "" ? localidades : localidades.filter((l) => normalizar(l).includes(normalizar(busquedaCiudad)));
  const seleccionadasLista = filtradas.filter((f) => seleccionadas.includes(f[4]));
  const farmaciasFiltradasBusqueda = filtradas.filter((f) => !busquedaFarmacia.trim() || normalizar(f[0] + " " + f[2] + " " + f[1]).includes(normalizar(busquedaFarmacia)));
  const consultasFiltradas = seleccionadasLista.filter((f) => !busquedaConsulta.trim() || normalizar(f[0] + " " + productos.join(" ")).includes(normalizar(busquedaConsulta)));
  const elegirCiudad = (ciudad: string) => { setLocalidad(ciudad); setBusquedaCiudad(ciudad); setMostrarSugerencias(false); setErrorCiudad(false); setEnviadasA([]); setTerminado(false); setVerTodas(false); setCercaDeMi(false); setZonaSeleccionada(""); setBusquedaNombreCP(""); const todasDeEsaCiudad = listaActiva.filter((f) => f[1] === ciudad).map((f) => f[4]); setSeleccionadas(todasDeEsaCiudad); };
  const pedirCiudad = () => { if (!localidad && !verTodas && !cercaDeMi && !busquedaNombreCP.trim() && !zonaSeleccionada) { setErrorCiudad(true); setMostrarSugerencias(true); setTimeout(() => setErrorCiudad(false), 3000); return false; } setErrorCiudad(false); return true; };
  const quitarFarmacia = (key: string) => { setSeleccionadas(seleccionadas.filter((x) => x !== key)); };
  const toggleFarmacia = (key: string) => { if (seleccionadas.includes(key)) setSeleccionadas(seleccionadas.filter((x) => x !== key)); else setSeleccionadas([...seleccionadas, key]); };
  const esProductoValido = (txt: string) => { const n = normalizar(txt); if (n.length < 3) return false; if (PALABRAS_NO_PRODUCTO.includes(n)) return false; return true; };
  const agregarProducto = () => { if (!pedirCiudad()) return; const limpio = texto.trim(); if (!limpio) return; if (productos.some((p) => normalizar(p) === normalizar(limpio))) { setErrorProducto("Ese producto ya lo has puesto, no se repite."); setTimeout(() => setErrorProducto(""), 3000); return; } if (!esProductoValido(limpio)) { setErrorProducto("Solo puedes escribir un producto de farmacia, por ejemplo: Paracetamol, Ibuprofeno, Synalar..."); setTimeout(() => setErrorProducto(""), 4000); return; } setErrorProducto(""); setProductos([...productos, limpio]); setTexto(""); setTerminado(false); };
  const consultarFarmacia = (f: string[]) => { if (!pedirCiudad()) return; setTerminado(false); if (!enviadasA.includes(f[4])) setEnviadasA([...enviadasA, f[4]]); };
  const contactoWhatsApp = (f: string[]) => { if (!pedirCiudad()) return; const textoPlano = `Hola ${f[0]}, soy cliente de FarmaCerca 24h de ${localidad || f[1]}. Horario: ${horario}. Necesito: ${productos.map((p, i) => `${i + 1}. ${p}`).join(", ") || texto.trim() || "Consulta general"}. ¿Lo tenéis en stock? Gracias. Contesta con: TENGO / NO TENGO / BAJO PEDIDO`; window.open(`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(textoPlano)}`, "_blank"); };
  const buscarCercanas = () => { if (!pedirCiudad()) return; setGuardia(false); setDiurno(true); window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("farmacias en " + (localidad || "Málaga"))}`, "_blank"); };
  const buscarGuardia = () => { if (!pedirCiudad()) return; setGuardia(true); setDiurno(false); window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("farmacia de guardia en " + (localidad || "Málaga"))}`, "_blank"); };
  const buscarCercaDeMi = () => {
    if (!navigator.geolocation) { buscarCercanas(); return; }
    navigator.geolocation.getCurrentPosition(
      () => { setCercaDeMi(true); setVerTodas(false); setLocalidad(""); setBusquedaCiudad(""); },
      () => { buscarCercanas(); },
      { timeout: 8000 }
    );
  };
  const pulsarTerminado = () => { if (!pedirCiudad()) return; if (texto.trim()) { const limpio = texto.trim(); if (productos.some((p) => normalizar(p) === normalizar(limpio))) { setErrorProducto("Ese producto ya lo has puesto, no se repite."); return; } if (!esProductoValido(limpio)) { setErrorProducto("Solo puedes escribir un producto de farmacia."); return; } setProductos([...productos, limpio]); setTexto(""); } setTerminado(true); setEnviadasA([]); };
  const textoCompartir = "Mira FarmaCerca 24h, a un mensaje de ti. Consulta si tu farmacia tiene tu producto en stock y guarda el acceso directo en tu móvil: ";
  const abrirCompartir = () => { setMostrarCompartir(true); };
  const cerrarCompartir = () => { setMostrarCompartir(false); };
  const compartirProximidad = async () => { const url = window.location.href; try { if (navigator.share) { await navigator.share({ title: "FarmaCerca 24h - A un mensaje de ti", text: textoCompartir, url }); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); } else { await navigator.clipboard.writeText(textoCompartir + url); alert("Enlace copiado. Ahora activa Bluetooth y Wi-Fi y elige un dispositivo cercano."); } } catch (e) {} };
  const compartirWhatsApp = () => { window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const compartirCorreo = () => { window.open(`mailto:?subject=${encodeURIComponent("FarmaCerca 24h")}&body=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setMostrarCompartir(false); };
  const copiarEnlace = async () => { await navigator.clipboard.writeText(window.location.href); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=16a34a&data=${encodeURIComponent(urlActual || "https://farmacerca24h.es")}`;
  const rojoCiudad = errorCiudad && !localidad && !verTodas && !cercaDeMi;
  const estiloCaja: React.CSSProperties = { background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 12, padding: "14px 6px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer", textAlign: "center" };
  const numeroConsulta = (idx: number) => `#${1024 - idx}`;
  const emailDeFarmacia = (nombre: string) => { const base = normalizar(nombre).replace("farmacia", "").trim().split(" ")[0] || "farmacia"; return `${base}@farmacerca.es`; };
  const telefonoDeFarmacia = (idx: number) => { const lista = ["952 123 456", "952 789 012", "652 456 789"]; return lista[idx % lista.length]; };
  const distanciaDeFarmacia = (idx: number) => { const lista = ["0,4 Km", "1,1 Km", "2,6 Km"]; return lista[idx % lista.length]; };
  const estadoDeFarmacia = (f: string[]) => { if (modoSoloGuardia) return { texto: `Guardia - ${f[3] || "Hasta 9:00"}`, color: "#16a34a" }; if (festivo) return { texto: "Guardia - Hasta 9:00", color: "#16a34a" }; if (diurno) return { texto: `Abierta - ${f[3] || "8:00 - 21:30"}`, color: "#16a34a" }; return { texto: "Cerrada", color: "#ef4444" }; };
  const hace = (idx: number) => ["Hace 12 min", "Hace 1h", "Hace 2h"][idx % 3];
  return (
    <main style={{ maxWidth: 480, width: "100%", margin: "0 auto", padding: 12, fontFamily: "sans-serif", background: "#fff", boxSizing: "border-box", overflowX: "hidden", paddingBottom: 0 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: "100%", padding: "6px 0 10px" }}>
        <img src="/logo.png" alt="Farmacerca 24h - A un mensaje de ti" style={{ height: "110px", width: "auto", maxWidth: "100%", display: "block" }} />
        <p style={{ margin: 0, fontSize: 22, fontWeight: "bold", color: "#111", textAlign: "center" }}>A un mensaje de ti</p>
        <div style={{ display: "flex", gap: 8, width: "100%" }}>
          <button onClick={abrirCompartir} style={{ flex: 1, background: "#fff", color: "#000", border: "2px solid #0f766e", padding: "10px 2px", borderRadius: 999, fontWeight: "bold", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>↗️ Compartir</button>
          <button onClick={() => setMostrarDescargar(true)} style={{ flex: 1, background: "#fff", color: "#000", border: "2px solid #0f766e", padding: "10px 2px", borderRadius: 999, fontWeight: "bold", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>⬇️ Descargar</button>
        </div>
        {compartido && <p style={{ fontSize: 12, color: "#16a34a", fontWeight: "bold", margin: 0 }}>Elige WhatsApp y mándalo.</p>}
      </div>
      <div style={{ display: "flex", gap: 8, margin: "4px 0 12px" }}>
        <button onClick={() => setVista("cliente")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "cliente" ? "#16a34a" : "#eee", color: vista === "cliente" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>👤 Soy CLIENTE</button>
        <button onClick={() => setVista("farmacia")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "farmacia" ? "#0ea5e9" : "#eee", color: vista === "farmacia" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>🏪 Soy FARMACIA (Prueba)</button>
      </div>
      {vista === "cliente" && (
        <>
          {/* 1º - ENCUENTRA TU FARMACIA - FOTO NUEVA */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "10px 0 6px" }}>
            <span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 16 }}>1</span>
            <b style={{ fontSize: 19 }}>Elige tu ciudad o pedanía:</b>
          </div>
          <div style={{ position: "relative", width: "100%" }}>
            <span style={{ position: "absolute", left: 12, top: 13, fontSize: 18, zIndex: 2 }}>🔍</span>
            <input value={busquedaNombreCP} onChange={(e) => { setBusquedaNombreCP(e.target.value); setVerTodas(false); setCercaDeMi(false); }} placeholder="Nombre de farmacia o código postal" style={{ width: "100%", padding: "14px 14px 14px 40px", borderRadius: 12, border: "2px solid #0f766e", fontSize: 16, boxSizing: "border-box", outline: "none" }} />
          </div>
          <button onClick={buscarCercaDeMi} style={{ width: "100%", marginTop: 8, background: "#e6f7ee", border: "2px solid #16a34a", borderRadius: 12, padding: "12px 12px", textAlign: "left", cursor: "pointer" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ color: "#16a34a", fontSize: 18 }}>➤</span><b style={{ fontSize: 17 }}>Buscar farmacias cerca de mí</b></div>
            <p style={{ fontSize: 13, color: "#444", margin: "6px 0 0", lineHeight: 1.4 }}>Utiliza tu ubicación para mostrar primero las farmacias más cercanas.</p>
            {cercaDeMi && <p style={{ fontSize: 12, color: "#16a34a", fontWeight: "bold", margin: "6px 0 0" }}>✅ Ubicación activada. Te mostramos todas, las más cercanas primero en Maps.</p>}
          </button>
          <p style={{ textAlign: "center", fontSize: 13, color: "#666", margin: "10px 0 8px", fontWeight: "bold" }}>— O FILTRAR POR —</p>
          <div style={{ position: "relative", width: "100%" }}>
            <span style={{ position: "absolute", left: 12, top: 13, fontSize: 18, zIndex: 2 }}>📌</span>
            <input value={busquedaCiudad} onChange={(e) => { setBusquedaCiudad(e.target.value); setMostrarSugerencias(true); setErrorCiudad(false); setVerTodas(false); if (e.target.value === "") setLocalidad(""); }} onFocus={() => setMostrarSugerencias(true)} placeholder="Buscar por ciudad o pedanía" style={{ width: "100%", padding: "14px 40px 14px 40px", borderRadius: 999, border: rojoCiudad ? "2px solid #dc2626" : "2px solid #0f766e", fontSize: 16, background: rojoCiudad ? "#fee2e2" : "#fff", boxSizing: "border-box", outline: "none" }} />
            {localidad && <span style={{ position: "absolute", right: 36, top: 15, fontSize: 12, fontWeight: "bold", color: "#16a34a", background: "#dcfce7", border: "1px solid #16a34a", borderRadius: 999, padding: "3px 8px", zIndex: 2 }}>{listaActiva.filter((f) => f[1] === localidad).length} farmacias</span>}
            <button onClick={() => setMostrarSugerencias(!mostrarSugerencias)} style={{ position: "absolute", right: 14, top: 13, background: "transparent", color: "#0f766e", border: "none", fontSize: 14, fontWeight: "bold", zIndex: 3 }}>▼</button>
            {mostrarSugerencias && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "2px solid #0f766e", borderTop: "none", borderRadius: "0 0 12px 12px", maxHeight: 220, overflowY: "auto", zIndex: 20 }}>
                {sugerencias.length === 0 && <div style={{ padding: 12, fontSize: 14, color: "#666" }}>No hay ninguna ciudad con ese nombre. Prueba con otra.</div>}
                {sugerencias.map((l) => (<div key={l} onClick={() => elegirCiudad(l)} style={{ padding: "12px 14px", borderBottom: "1px solid #eee", fontSize: 16, cursor: "pointer", background: localidad === l ? "#f0fdf4" : "#fff", fontWeight: localidad === l ? "bold" : "normal" }}>{l} <span style={{ color: "#16a34a", fontSize: 13 }}>({listaActiva.filter((f) => f[1] === l).length})</span></div>))}
              </div>
            )}
          </div>
          <div style={{ position: "relative", marginTop: 8 }}>
            <button onClick={() => setMostrarZonas(!mostrarZonas)} style={{ width: "100%", background: "#fff", border: "2px solid #0f766e", borderRadius: 12, padding: "13px 12px", display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: "bold" }}>
              <span>⚙️</span><span style={{ flex: 1, textAlign: "left" }}>{zonaSeleccionada || "Zona o barrio"}</span><span>▼</span>
            </button>
            {mostrarZonas && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "2px solid #0f766e", borderTop: "none", borderRadius: "0 0 12px 12px", maxHeight: 220, overflowY: "auto", zIndex: 20 }}>
                <div onClick={() => { setZonaSeleccionada(""); setMostrarZonas(false); }} style={{ padding: "12px 14px", borderBottom: "1px solid #eee", cursor: "pointer" }}>Todas las zonas</div>
                {zonas.map((z) => (<div key={z} onClick={() => { setZonaSeleccionada(z); setMostrarZonas(false); setVerTodas(false); }} style={{ padding: "12px 14px", borderBottom: "1px solid #eee", cursor: "pointer", background: zonaSeleccionada === z ? "#f0fdf4" : "#fff", fontWeight: zonaSeleccionada === z ? "bold" : "normal" }}>{z}</div>))}
                {zonas.length === 0 && <div style={{ padding: 12, fontSize: 13, color: "#666" }}>Sin zonas en Supabase todavía. Usa ciudad o nombre.</div>}
              </div>
            )}
          </div>
          <button onClick={() => { setVerTodas(true); setLocalidad(""); setBusquedaCiudad(""); setZonaSeleccionada(""); setBusquedaNombreCP(""); setCercaDeMi(false); }} style={{ width: "100%", marginTop: 8, background: verTodas ? "#00bfa6" : "#e5e7eb", color: verTodas ? "#fff" : "#000", border: "none", borderRadius: 12, padding: "13px 12px", display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: "bold" }}>
            <span>☰</span><span style={{ flex: 1, textAlign: "left" }}>Ver todas las farmacias</span><span>›</span>
          </button>
          {/* 2º */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "14px 0 6px" }}>
            <span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 16 }}>2</span>
            <b style={{ fontSize: 19 }}>Selección de las farmacias:</b>
          </div>
          <div style={{ border: "2px solid #0f766e", borderRadius: 14, padding: 8, background: "#fff" }}>
            <button onClick={() => setMostrarLista(!mostrarLista)} style={{ width: "100%", background: "none", border: "none", display: "flex", alignItems: "center", gap: 8, textAlign: "left", cursor: "pointer", padding: "2px 0 8px" }}>
              <span style={{ color: "#00bfa6", fontSize: 20, fontWeight: "bold" }}>☰</span>
              <span style={{ flex: 1, fontSize: 17, fontWeight: "bold" }}>Lista de farmacias: <span style={{ fontWeight: "normal", fontSize: 15 }}>Para el chat o para llamar</span></span>
              <span>{mostrarLista ? "▲" : "▼"}</span>
            </button>
            {mostrarLista && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 6, border: "1.5px solid #d1d5db", borderRadius: 8, padding: "0 4px 0 8px", background: "#f9fafb" }}>
                  <span style={{ fontSize: 17 }}>🔍</span>
                  <input value={busquedaFarmacia} onChange={(e) => setBusquedaFarmacia(e.target.value)} placeholder="Buscar por farmacia, dirección, distrito o ubicación" style={{ flex: 1, minWidth: 0, padding: "12px 0", border: "none", background: "transparent", outline: "none", fontSize: 13 }} />
                  <button onClick={() => { window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("farmacias en " + (localidad || "Málaga"))}`, "_blank"); }} style={{ background: "#fff", border: "1.5px solid #00bfa6", borderRadius: 8, padding: "8px", fontSize: 15 }}>📍</button>
                  <button onClick={() => { if (!pedirCiudad()) return; setListaLista(true); }} style={{ background: "#00bfa6", color: "#fff", border: "none", padding: "10px 14px", borderRadius: 8, fontWeight: "bold", fontSize: 14 }}>{listaLista ? "✅ Listo" : "Listo"}</button>
                </div>
                {!localidad && !verTodas && !cercaDeMi && !busquedaNombreCP.trim() && !zonaSeleccionada ? <p style={{ fontSize: 14, textAlign: "center", margin: "10px 0 2px" }}>👆 Primero elige tu ciudad o pedanía arriba, o usa buscar por nombre, cerca de mí, zona o ver todas.</p> : (
                  <>
                    <p style={{ fontSize: 12, color: "#666", margin: "8px 0 6px" }}>{farmaciasFiltradasBusqueda.length} farmacias - {seleccionadasLista.length} seleccionadas</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 420, overflowY: "auto" }}>
                      {farmaciasFiltradasBusqueda.map((f, idx) => { const checked = seleccionadas.includes(f[4]); const est = estadoDeFarmacia(f); return (
                        <div key={f[4]} onClick={() => toggleFarmacia(f[4])} style={{ borderBottom: "1px solid #e5e7eb", padding: "6px 0 8px", display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                          <span style={{ width: 24, height: 24, minWidth: 24, borderRadius: 4, border: "2px solid #00bfa6", background: checked ? "#00bfa6" : "#fff", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: "bold" }}>{checked ? "✓" : ""}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <b style={{ fontSize: 15, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f[0]} <span style={{ fontWeight: "normal" }}>{distanciaDeFarmacia(idx)}</span></b>
                            <span style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 9, height: 9, background: est.color, borderRadius: "50%", display: "inline-block" }}></span>{est.texto}</span>
                            <span style={{ fontSize: 11, color: "#666", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f[2]}</span>
                          </div>
                          <a href={`tel:${TELEFONO_PRUEBA}`} onClick={(e) => e.stopPropagation()} style={{ background: "#00bfa6", color: "#fff", padding: "8px 8px", borderRadius: 8, fontSize: 12, fontWeight: "bold", textDecoration: "none", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4 }}>📞 {telefonoDeFarmacia(idx)}</a>
                          <a href={`mailto:${emailDeFarmacia(f[0])}?subject=${encodeURIComponent("Consulta FarmaCerca 24h - " + f[0])}`} onClick={(e) => e.stopPropagation()} style={{ fontSize: 11, color: "#111", textDecoration: "underline", display: "flex", alignItems: "center", gap: 3, minWidth: 74, wordBreak: "break-all", lineHeight: 1.2 }}>✉️ {emailDeFarmacia(f[0])}</a>
                        </div>
                      ); })}
                      {farmaciasFiltradasBusqueda.length === 0 && <p style={{ fontSize: 13, color: "#666", textAlign: "center" }}>No hay farmacias con ese filtro.</p>}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
          {/* 3º */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "14px 0 6px" }}>
            <span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 16 }}>3</span>
            <b style={{ fontSize: 19 }}>Chats de consultas: <span style={{ fontWeight: "normal", fontSize: 14 }}>Preguntar stock de productos en tienda</span></b>
          </div>
          <div onClick={() => { if (!localidad && !verTodas && !cercaDeMi) pedirCiudad(); }} style={{ display: "flex", alignItems: "center", border: "2px solid #0f766e", borderRadius: 999, overflow: "hidden", background: "#fff", width: "100%", boxSizing: "border-box", padding: "4px 4px 4px 10px", gap: 4 }}>
            <span style={{ fontSize: 17 }}>🔍</span>
            <input value={texto} onChange={(e) => { setTexto(e.target.value); setErrorProducto(""); }} onKeyDown={(e) => { if (e.key === "Enter") { agregarProducto(); } }} placeholder="Escribe un producto o añade otros productos" style={{ flex: 1, minWidth: 0, padding: "10px 2px", border: "none", background: "transparent", fontSize: 14, color: "#666", outline: "none" }} />
            <button onClick={agregarProducto} style={{ background: "#fff", color: "#000", border: "1.5px solid #9ca3af", padding: "6px 10px", borderRadius: 6, fontWeight: "bold", fontSize: 18, lineHeight: 1 }}>+</button>
            <button onClick={agregarProducto} style={{ background: "#00bfa6", color: "#fff", border: "none", padding: "10px 14px", borderRadius: 8, fontWeight: "bold", fontSize: 14 }}>Enviar</button>
          </div>
          {errorProducto && <p style={{ background: "#fee2e2", border: "1px solid #ef4444", padding: 8, borderRadius: 8, fontSize: 13, margin: "8px 0 0", color: "#991b1b", fontWeight: "bold" }}>⚠️ {errorProducto}</p>}
          {productos.map((p, i) => (<div key={i} style={{ display: "flex", justifyContent: "space-between", background: "#f0fdf4", padding: 10, borderRadius: 10, marginTop: 8, border: "1px solid #bbf7d0" }}><span><b>{i + 1}.</b> {p}</span><button onClick={() => setProductos(productos.filter((_, x) => x !== i))} style={{ border: "none", background: "none", fontSize: 16 }}>❌</button></div>))}
          {terminado && <p style={{ background: "#dcfce7", border: "1.5px solid #16a34a", padding: 10, borderRadius: 10, fontSize: 14, fontWeight: "bold", textAlign: "center", margin: "8px 0 0" }}>Listo. Ya puedes tocar Consultar en la farmacia que quieras.</p>}
          {/* RESPUESTAS */}
          <div style={{ border: "2px solid #0f766e", borderRadius: 14, padding: 8, marginTop: 12 }}>
            <button onClick={() => setMostrarRespuestas(!mostrarRespuestas)} style={{ width: "100%", background: "none", border: "none", display: "flex", alignItems: "flex-start", gap: 8, textAlign: "left", cursor: "pointer" }}>
              <span style={{ width: 36, height: 36, minWidth: 36, border: "2px solid #00bfa6", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>💬</span>
              <span style={{ flex: 1 }}>
                <b style={{ fontSize: 18, display: "block" }}>Respuestas de las farmacias:</b>
                <span style={{ fontSize: 13, display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}><span>✅ En stock</span><span style={{ color: "#dc2626" }}>❌ Sin stock</span><span>👁️ Otra marca</span><span>✏️ Bajo pedido</span></span>
              </span>
              <span>{mostrarRespuestas ? "▲" : "▼"}</span>
            </button>
            {mostrarRespuestas && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 6, border: "1.5px solid #d1d5db", borderRadius: 8, padding: "0 8px", marginTop: 8, background: "#f9fafb" }}>
                  <span style={{ fontSize: 17 }}>🔍</span>
                  <input value={busquedaConsulta} onChange={(e) => setBusquedaConsulta(e.target.value)} placeholder="Buscar consultas por farmacias, productos o consulta" style={{ flex: 1, minWidth: 0, padding: "11px 0", border: "none", background: "transparent", outline: "none", fontSize: 13 }} />
                  <span>▼</span>
                </div>
                {!localidad && !verTodas && !cercaDeMi && !busquedaNombreCP.trim() && !zonaSeleccionada ? <p style={{ fontSize: 13, textAlign: "center", margin: "10px 0 2px" }}>👆 Primero elige tu ciudad o pedanía arriba, o busca por nombre, cerca de mí, zona o ver todas.</p> : (
                  <div style={{ marginTop: 8 }}>
                    {consultasFiltradas.map((f, idx) => { const yaEnviada = enviadasA.includes(f[4]); const resp = respuestas[idx]; const prod = productos[0] || "Synalar"; return (
                      <div key={f[4]} style={{ borderBottom: "1px solid #e5e7eb", padding: "10px 0", display: "flex", alignItems: "center", gap: 6, fontSize: 13, flexWrap: "wrap" }}>
                        <span style={{ textDecoration: "underline", whiteSpace: "nowrap" }}>Consulta {numeroConsulta(idx)}</span>
                        <span>-</span>
                        <b style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 130 }}>{f[0]}</b>
                        <span>-</span>
                        <span>{prod} {resp?.includes("PEDIDO") ? "✏️" : resp?.includes("NO") ? "❌" : "✏️"}</span>
                        <span>{resp?.includes("PEDIDO") ? "Bajo pedido" : resp ? resp : "Bajo pedido"}</span>
                        <span>👁️</span>
                        <span style={{ marginLeft: "auto", fontSize: 11, color: "#666", whiteSpace: "nowrap" }}>{hace(idx)}</span>
                        <div style={{ width: "100%", display: "flex", gap: 6, marginTop: 4 }}>
                          <button onClick={() => consultarFarmacia(f)} style={{ background: yaEnviada ? "#999" : "#00bfa6", color: "#fff", border: "none", padding: "6px 12px", borderRadius: 999, fontWeight: "bold", fontSize: 12 }}>{yaEnviada ? "✅ Consultado" : "Consultar"}</button>
                          <button onClick={() => contactoWhatsApp(f)} style={{ background: "#fff", color: "#00bfa6", border: "1.5px solid #00bfa6", padding: "6px 10px", borderRadius: 999, fontWeight: "bold", fontSize: 12 }}>Contacto</button>
                          <button onClick={() => { if (!pedirCiudad()) return; window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]}`)}`, "_blank"); }} style={{ background: "#b3e0ff", color: "#0369a1", border: "1.5px solid #0369a1", padding: "6px 10px", borderRadius: 999, fontWeight: "bold", fontSize: 12 }}>Cómo llegar</button>
                          <button onClick={() => quitarFarmacia(f[4])} style={{ background: "none", border: "none", fontSize: 14 }}>❌</button>
                        </div>
                        {productos.length > 1 && <div style={{ width: "100%", fontSize: 12, color: "#666" }}>{productos.map((p, i) => `${i + 1}. ${p}`).join("  •  ")}</div>}
                      </div>
                    ); })}
                    {consultasFiltradas.length === 0 && <p style={{ fontSize: 13, color: "#666", textAlign: "center", padding: "8px 0" }}>No hay consultas. Elige farmacias en el 2º y escribe un producto en el 3º.</p>}
                  </div>
                )}
              </>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => { if (!pedirCiudad()) return; buscarGuardia(); }} style={{ flex: 1, padding: 8, borderRadius: 10, fontWeight: "bold", background: "#dbeafe", border: "1.5px solid #0090ff", fontSize: 13, color: "#000" }}>🌙 Farmacias de guardia →<br /><span style={{ fontWeight: "normal", fontSize: 11 }}>Solo guardias de hoy en Maps</span></button>
            <button onClick={() => { if (!pedirCiudad()) return; buscarCercanas(); }} style={{ flex: 1, padding: 8, borderRadius: 10, fontWeight: "bold", background: "#e6f7ee", border: "1.5px solid #16a34a", fontSize: 13, color: "#000" }}>Farmacias cercanas →<br /><span style={{ fontWeight: "normal", fontSize: 11 }}>Cerca de ti en Maps</span></button>
          </div>
          <div style={{ background: "#e6f7ee", border: "1.5px solid #16a34a", borderRadius: 10, padding: "6px 8px 8px", marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: "0 0 42%", minWidth: 0 }}>
              <button onClick={() => window.open(`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent("Hola FarmaCerca 24h, tengo una duda, ¿me ayudáis?")}`, "_blank")} style={{ width: "100%", background: "#fff", color: "#16a34a", border: "1.5px solid #16a34a", padding: "9px 4px", borderRadius: 8, fontWeight: "bold", fontSize: 12 }}>💬 Chat de ayuda →</button>
              <a href={`mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent("Duda FarmaCerca 24h")}&body=${encodeURIComponent("Hola FarmaCerca 24h, tengo una duda: ")}`} style={{ width: "100%", background: "#fff", color: "#0369a1", border: "1.5px solid #0369a1", padding: "9px 2px", borderRadius: 8, fontWeight: "bold", fontSize: 10, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>✉️ {EMAIL_CONTACTO} →</a>
            </div>
            <img src="/logo.png" alt="FarmaCerca 24h" style={{ flex: 1, minWidth: 0, width: "100%", height: "78px", objectFit: "contain", display: "block", mixBlendMode: "multiply" }} />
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
      <div style={{ background: "#00bfa6", color: "#fff", textAlign: "center", padding: "14px 10px 18px", margin: "14px -12px -12px", fontSize: 13, lineHeight: 1.5 }}>
        <p style={{ margin: 0 }}><u>Términos y condiciones</u> &nbsp;|&nbsp; <u>Aviso legal</u> &nbsp;|&nbsp; <u>Política de privacidad</u> &nbsp;|&nbsp; <u>Política de cookies</u><br /><u>Contacto</u> &nbsp;|&nbsp; <u>Quiénes somos</u></p>
        <p style={{ margin: "10px 0 0", fontSize: 14 }}>Farmacerca24h, tu buscador de farmacias en Málaga<br />Solo informamos de su localización y stock. No vendemos.</p>
        <p style={{ margin: "6px 0 0", fontSize: 11, opacity: 0.9 }}>{farmaciasLista.length} farmacias • {localidades.length} ciudades y pedanías • Solo informa de disponibilidad. La venta la realiza la farmacia autorizada.</p>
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
          </div>
        </div>
      )}
    </main>
  );
}
