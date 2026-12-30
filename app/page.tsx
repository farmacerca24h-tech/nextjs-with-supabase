"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
type FarmaciaRow = { pharmacy_key: string; titular: string; direccion: string; codigo_postal: string; localidad: string; sector: string; horario_habitual: string; service_status: string; foto_url: string | null; };
type StockDiarioRow = { fecha: string; farmacia_key: string; producto_normalizado: string; producto_original: string; respuesta: string; updated_at: string; };
type ResumenValoracionRow = { farmacia_key: string; media_estrellas: number; total_valoraciones: number; };
type ValoracionRow = { id: string; farmacia_key: string; estrellas: number; comentario: string | null; created_at: string; };
type GuardiaRow = { id: number; fecha: string; localidad: string; sector: string; direccion: string; tipo_guardia: string; horario: string; titular: string; };
const PALABRAS_NO_PRODUCTO = ["hola","gracias","adios","buenos dias","buenas tardes","buenas noches","que tal","como estas","casa","coche","perro","gato","hijo","hija","marido","mujer","novio","novia","amigo","amiga","quiero","necesito","me hace falta","tengo","tienes","vale","ok","si","no","por favor","ayuda","duda","cuanto vale","cuanto cuesta","donde estas","donde esta","abierto","cerrado","horario","telefono","direccion","cuando","porque","para que","jajaja","jeje","prueba","test","asdf","123","xxx"];
const PRODUCTOS_COMUNES = ["Paracetamol","Ibuprofeno","Aspirina","Omeprazol","Amoxicilina","Azitromicina","Loratadina","Cetirizina","Ebastina","Ventolin","Salbutamol","Synalar","Betadine","Cristalmina","Apiretal","Dalsy","Nolotil","Enantyum","Voltaren","Diclofenaco","Frenadol","Couldina","Bisolvon","Mucosan","Strepsils","Angileptol","Tantum Verde","Flogoprofen","Reflex","Radio Salil","Thrombocid","Hirudoid","Bepanthol","Positon","Clotrimazol","Canesten","Gine-Canesten","Monurol","Fosfomicina","Augmentine","Clamoxyl","Dianben","Metformina","Simvastatina","Atorvastatina","Enalapril","Losartan","Amlodipino","Bisoprolol","Sintrom","Adiro","Clopidogrel","Lorazepam","Diazepam","Orfidal","Lexatin","Trankimazin","Melatonina","Valeriana","Lactulosa","Duphalac","Fortasec","Loperamida","Primperan","Motilium","Almax","Rennie","Gaviscon","Buscapina","Espidifen","Termalgin","Gelocatil","Algidol","Osteo Bi-Flex","Colágeno","Magnesio","Vitamina D","Vitamina C","Hierro","Ácido fólico","Probiótico","Suero oral","Tiritas","Gasas","Alcohol 96","Agua oxigenada","Termómetro","Test de embarazo","Preservativos","Pañales","Toallitas","Leche de fórmula","Crema solar","After sun","Repelente de mosquitos","Fenistil","Polaramine","Urbason","Prednisona","Dexametasona","Colirio","Lágrimas artificiales","Otix","Otocerum","Nasonex","Rhinomer","Sinomarin","Vicks Vaporub"];
function distanciaLetras(a: string, b: string): number {
  const filas = a.length + 1; const columnas = b.length + 1;
  const tabla: number[][] = Array.from({ length: filas }, () => Array(columnas).fill(0));
  for (let i = 0; i < filas; i++) tabla[i][0] = i;
  for (let j = 0; j < columnas; j++) tabla[0][j] = j;
  for (let i = 1; i < filas; i++) for (let j = 1; j < columnas; j++) {
    const coste = a[i - 1] === b[j - 1] ? 0 : 1;
    tabla[i][j] = Math.min(tabla[i - 1][j] + 1, tabla[i][j - 1] + 1, tabla[i - 1][j - 1] + coste);
  }
  return tabla[a.length][b.length];
}
function getAhoraMadrid(): { fecha: string; horaDecimal: number; diaMes: string } {
  const partes = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const getPart = (t: string) => partes.find((p) => p.type === t)?.value || "00";
  return { fecha: `${getPart("year")}-${getPart("month")}-${getPart("day")}`, horaDecimal: Number(getPart("hour")) + Number(getPart("minute")) / 60, diaMes: `${Number(getPart("day"))}/${Number(getPart("month"))}` };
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
  const [ciudadGuardada, setCiudadGuardada] = useState("");
  const [preguntarGuardarCiudad, setPreguntarGuardarCiudad] = useState("");
  const [listasCerradas, setListasCerradas] = useState(false);
  const [diurno, setDiurno] = useState(true);
  const [guardia, setGuardia] = useState(false);
  const [festivo, setFestivo] = useState(false);
  const [texto, setTexto] = useState("");
  const [mostrarSugerenciasProducto, setMostrarSugerenciasProducto] = useState(false);
  const [productos, setProductos] = useState<string[]>([]);
  const [errorProducto, setErrorProducto] = useState("");
  const [errorEscribirProducto, setErrorEscribirProducto] = useState(false);
  const [anotacionesFinalizadas, setAnotacionesFinalizadas] = useState(false);
  const [errorFinalizar, setErrorFinalizar] = useState(false);
  const [respuestas, setRespuestas] = useState<{ [key: number]: string }>({});
  const [respuestasFarmacia, setRespuestasFarmacia] = useState<{ [key: string]: string }>({});
  const [noConsultables, setNoConsultables] = useState<{ [key: string]: string[] }>({});
  const [farmaciasDb, setFarmaciasDb] = useState<FarmaciaRow[]>([]);
  const [guardiasReales, setGuardiasReales] = useState<GuardiaRow[]>([]);
  const [errorCiudad, setErrorCiudad] = useState(false);
  const [errorDistrito, setErrorDistrito] = useState(false);
  const [enviadasA, setEnviadasA] = useState<string[]>([]);
  const [terminado, setTerminado] = useState(false);
    const [compartido, setCompartido] = useState(false);
  const [mostrarCompartir, setMostrarCompartir] = useState(false);
  const [mostrarDescargar, setMostrarDescargar] = useState(false);
  const [urlActual, setUrlActual] = useState("");
  const [busquedaFarmacia, setBusquedaFarmacia] = useState("");
  const [busquedaConsulta, setBusquedaConsulta] = useState("");
  const [distrito, setDistrito] = useState("");
  const [mostrarLista, setMostrarLista] = useState(true);
  const [cuadroLlamarAbierto, setCuadroLlamarAbierto] = useState(false);
  const [esAccesoDirecto, setEsAccesoDirecto] = useState(false);
  const [conversacionGuardada, setConversacionGuardada] = useState<any>(null);
  const [mostrarRecuperar, setMostrarRecuperar] = useState(false);
  const [pantallaNegra, setPantallaNegra] = useState<{ farmacia: string[]; idx: number; tipo: string } | null>(null);
  const [clienteBloqueado, setClienteBloqueado] = useState(false);
  const [mostrarBuscador, setMostrarBuscador] = useState(false);
  const [mostrarBuscadorRespuestas, setMostrarBuscadorRespuestas] = useState(false);
  const [mostrarMisConsultasLlamadas, setMostrarMisConsultasLlamadas] = useState(false);
  const [mostrarMisConsultasEscribir, setMostrarMisConsultasEscribir] = useState(false);
  const [paginaFarmacia, setPaginaFarmacia] = useState(0);
  const [paginaConsulta, setPaginaConsulta] = useState(0);
  const [manoFarmacia, setManoFarmacia] = useState(true);
  const [manoConsulta, setManoConsulta] = useState(true);
  const [mostrarAvisoUbicacion, setMostrarAvisoUbicacion] = useState(false);
  const [buscandoUbicacion, setBuscandoUbicacion] = useState(false);
  const [mensajeUbicacion, setMensajeUbicacion] = useState("");
  const [llamadaPendiente, setLlamadaPendiente] = useState<string[] | null>(null);
  const [resultadosLlamada, setResultadosLlamada] = useState<{ [key: string]: string }>({});
  const [busquedasGuardadas, setBusquedasGuardadas] = useState<string[]>([]);
  const [recientesFarmacias, setRecientesFarmacias] = useState<{ clave: string; nombre: string; dia: string; hora: string }[]>([]);
    const [stockHoy, setStockHoy] = useState<StockDiarioRow[]>([]);
  const [resumenValoraciones, setResumenValoraciones] = useState<Record<string, ResumenValoracionRow>>({});
  const [farmaciaResenas, setFarmaciaResenas] = useState<string[] | null>(null);
  const [listaResenas, setListaResenas] = useState<ValoracionRow[]>([]);
  const [cargandoResenas, setCargandoResenas] = useState(false);
  const [nuevaEstrellas, setNuevaEstrellas] = useState(5);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [enviandoResena, setEnviandoResena] = useState(false);
  const [errorResena, setErrorResena] = useState("");
  const ciudadRef = useRef<HTMLInputElement | null>(null);
  const productoRef = useRef<HTMLInputElement | null>(null);
  const finalizarRef = useRef<HTMLButtonElement | null>(null);
  const distritoRef = useRef<HTMLDivElement | null>(null);
  const ignorandoScrollRef = useRef(false);
  const escribiendoEnBuscadorRef = useRef(false);
  const posicionScrollRef = useRef<number | null>(null);
  const inicioBarraRef = useRef<{ farmacia: { x: number; pagina: number } | null; consulta: { x: number; pagina: number } | null }>({ farmacia: null, consulta: null });
  const inicioDeslizarRef = useRef<{ farmacia: number | null; consulta: number | null }>({ farmacia: null, consulta: null });
  const deslizamientosRef = useRef<{ farmacia: number; consulta: number }>({ farmacia: 0, consulta: 0 });
  const cerrarRealizadas = () => { setMostrarMisConsultasLlamadas(false); setMostrarMisConsultasEscribir(false); };
  const cerrarFiltros = () => { setMostrarBuscador(false); setMostrarBuscadorRespuestas(false); };
  const cerrarRecientesYFiltros = () => { cerrarRealizadas(); cerrarFiltros(); };
  useEffect(() => { try {
    setUrlActual(window.location.href); document.title = "Farmacerca24h";
    setEsAccesoDirecto(window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true);
    const guardada = localStorage.getItem("farmacerca_ciudad_siempre") || "";
    if (guardada) { setCiudadGuardada(guardada); setLocalidad(guardada); setBusquedaCiudad(guardada); }
    const conv = localStorage.getItem("farmacerca_conversacion");
    if (conv) { const datos = JSON.parse(conv); if ((datos.productos && datos.productos.length > 0) || datos.localidad) { setConversacionGuardada(datos); setMostrarRecuperar(true); } }
    if (localStorage.getItem("farmacerca_cliente_bloqueado") === "1") setClienteBloqueado(true);
    const b = localStorage.getItem("farmacerca_busquedas"); if (b) setBusquedasGuardadas(JSON.parse(b));
    const r = localStorage.getItem("farmacerca_llamadas"); if (r) setResultadosLlamada(JSON.parse(r));
    const p = localStorage.getItem("farmacerca_llamada_pendiente"); if (p) setLlamadaPendiente(JSON.parse(p));
    const nc = localStorage.getItem("farmacerca_no_consultables_" + getAhoraMadrid().fecha); if (nc) setNoConsultables(JSON.parse(nc));
    const rf = localStorage.getItem("farmacerca_respuestas_farmacia"); if (rf) setRespuestasFarmacia(JSON.parse(rf)); const rec = localStorage.getItem("farmacerca_recientes_farmacias"); if (rec) setRecientesFarmacias(JSON.parse(rec));
  } catch (e) {} }, []);
  useEffect(() => { try { if (productos.length > 0 || localidad) localStorage.setItem("farmacerca_conversacion", JSON.stringify({ localidad, busquedaCiudad, distrito, productos, anotacionesFinalizadas, enviadasA })); } catch (e) {} }, [localidad, busquedaCiudad, distrito, productos, anotacionesFinalizadas, enviadasA]);
  useEffect(() => {
    const mostrarAlVolver = () => { try { const p = localStorage.getItem("farmacerca_llamada_pendiente"); if (p) setLlamadaPendiente(JSON.parse(p)); } catch (e) {} };
    const alCambiar = () => { if (document.visibilityState === "visible") mostrarAlVolver(); };
        document.addEventListener("visibilitychange", alCambiar); window.addEventListener("focus", mostrarAlVolver); window.addEventListener("pageshow", mostrarAlVolver);
    return () => { document.removeEventListener("visibilitychange", alCambiar); window.removeEventListener("focus", mostrarAlVolver); window.removeEventListener("pageshow", mostrarAlVolver); };
  }, []);
  useEffect(() => { try { localStorage.setItem("farmacerca_busquedas", JSON.stringify(busquedasGuardadas)); } catch (e) {} }, [busquedasGuardadas]);
  useEffect(() => { try { localStorage.setItem("farmacerca_llamadas", JSON.stringify(resultadosLlamada)); } catch (e) {} }, [resultadosLlamada]);
  useEffect(() => { try { localStorage.setItem("farmacerca_no_consultables_" + getAhoraMadrid().fecha, JSON.stringify(noConsultables)); } catch (e) {} }, [noConsultables]);
  useEffect(() => { try { localStorage.setItem("farmacerca_respuestas_farmacia", JSON.stringify(respuestasFarmacia)); } catch (e) {} }, [respuestasFarmacia]);
  useEffect(() => { try { localStorage.setItem("farmacerca_recientes_farmacias", JSON.stringify(recientesFarmacias)); } catch (e) {} }, [recientesFarmacias]);
  useEffect(() => { setPaginaFarmacia(0); setPaginaConsulta(0); }, [localidad, distrito]);
  useEffect(() => { const salir = (e: BeforeUnloadEvent) => { e.preventDefault(); }; window.addEventListener("beforeunload", salir); return () => window.removeEventListener("beforeunload", salir); }, []);
    useEffect(() => { setPaginaFarmacia(0); }, [busquedaFarmacia]);
  useEffect(() => { setPaginaConsulta(0); }, [busquedaConsulta]);
  useEffect(() => { setDistrito(""); setErrorDistrito(false); }, [localidad]);
  useEffect(() => {
    const cerrarAlSubirBajar = () => {
      if (ignorandoScrollRef.current || escribiendoEnBuscadorRef.current) return;
      if (posicionScrollRef.current === null) posicionScrollRef.current = window.scrollY;
      if (Math.abs(window.scrollY - posicionScrollRef.current) < 700) return;
      posicionScrollRef.current = window.scrollY;
      setMostrarLista(false); setMostrarSugerencias(false); setMostrarSugerenciasProducto(false);
      cerrarRecientesYFiltros(); setListasCerradas(true);
    };
    window.addEventListener("scroll", cerrarAlSubirBajar, { passive: true });
    return () => window.removeEventListener("scroll", cerrarAlSubirBajar);
  }, []);
  useEffect(() => { (async () => {
    const fechaActiva = getFechaGuardiaActivaMadrid();
    const fechaHoy = getAhoraMadrid().fecha;
    const [farmRes, guardRes, stockRes, valRes] = await Promise.all([
      supabase.from("farmacias_malaga").select("pharmacy_key, titular, direccion, codigo_postal, localidad, sector, horario_habitual, service_status, foto_url").order("localidad", { ascending: true }).range(0, 999),
      supabase.from("guardias_malaga").select("id, fecha, localidad, sector, direccion, tipo_guardia, horario, titular").eq("fecha", fechaActiva).order("tipo_guardia", { ascending: true }),
      supabase.from("stock_respuestas_diarias").select("fecha, farmacia_key, producto_normalizado, producto_original, respuesta, updated_at").eq("fecha", fechaHoy).order("updated_at", { ascending: false }),
      supabase.from("resumen_valoraciones_farmacias").select("farmacia_key, media_estrellas, total_valoraciones"),
    ]);
    if (!farmRes.error && farmRes.data) setFarmaciasDb(farmRes.data as FarmaciaRow[]);
    if (!guardRes.error && guardRes.data) setGuardiasReales(guardRes.data as GuardiaRow[]);
    if (!stockRes.error && stockRes.data) setStockHoy(stockRes.data as StockDiarioRow[]);
    if (!valRes.error && valRes.data) {
      const mapa: Record<string, ResumenValoracionRow> = {};
      (valRes.data as ResumenValoracionRow[]).forEach((r) => { mapa[r.farmacia_key] = r; });
      setResumenValoraciones(mapa);
    }
  })(); }, []);

  useEffect(() => {
    const { horaDecimal, diaMes } = getAhoraMadrid();
    const esFestivo = FESTIVOS_GENERALES.includes(diaMes) || (FESTIVOS_LOCALES[localidad] || []).includes(diaMes);
    if (esFestivo) { setFestivo(true); setDiurno(false); setGuardia(true); }
    else if (horaDecimal >= 9 && horaDecimal < 21.5) { setDiurno(true); setGuardia(false); setFestivo(false); }
    else { setDiurno(false); setGuardia(true); setFestivo(false); }
  }, [localidad]);
    const modoSoloGuardia = guardia && !diurno;
  const normalizar = (s: string) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ");
  const farmaciasLista: string[][] = farmaciasDb.map((f) => [f.titular || "Farmacia", f.localidad, `${f.direccion}${f.codigo_postal ? ` - ${f.codigo_postal}` : ""}`, f.service_status !== "STANDARD" ? f.horario_habitual : "", f.pharmacy_key, f.sector || "", f.foto_url || "", f.pharmacy_key]);
  const guardiasLista: string[][] = guardiasReales.map((g) => {
    const encontrada = farmaciasDb.find((f) => f.localidad === g.localidad && f.direccion && g.direccion && (normalizar(g.direccion).includes(normalizar(f.direccion)) || normalizar(f.direccion).includes(normalizar(g.direccion))));
    return [g.titular || encontrada?.titular || (g.tipo_guardia === "24H" ? "Farmacia de Guardia 24H" : "Farmacia Horario Ampliado"), g.localidad, g.direccion, g.horario, `guardia-${g.id}`, g.sector || encontrada?.sector || "", encontrada?.foto_url || "", encontrada?.pharmacy_key || `guardia-${g.id}`];
  });
  const listaActiva = modoSoloGuardia ? guardiasLista : farmaciasLista;
  const localidades = Array.from(new Set([...farmaciasLista.map((f) => f[1]), ...guardiasLista.map((g) => g[1])])).sort();
  const filtradasCiudad = listaActiva.filter((f) => !localidad || f[1] === localidad);
  const distritosDeLaCiudad = Array.from(new Set(farmaciasLista.filter((f) => f[1] === localidad).map((f) => f[5]).filter(Boolean))).sort();
  const distritos = distritosDeLaCiudad.length > 0 ? distritosDeLaCiudad : Array.from(new Set(filtradasCiudad.map((f) => f[5]).filter(Boolean))).sort();
  const esMalaga = localidad === "Málaga";
  const esCiudadGrande = !!localidad && distritos.length > 1 && (esMalaga || filtradasCiudad.length >= 20);
  const filtradas = filtradasCiudad.filter((f) => !distrito || distrito === "Todos los distritos" || f[5] === distrito);
  const ciudadYaElegida = localidad !== "" && busquedaCiudad === localidad;
  const sugerencias = ciudadYaElegida || busquedaCiudad.trim() === "" ? localidades : localidades.filter((l) => normalizar(l).startsWith(normalizar(busquedaCiudad)));
  const ordenarFarmacias = (lista: string[][]) => [...lista].sort((a, b) => localidad === "Málaga" ? (a[5] || "").localeCompare(b[5] || "") || a[0].localeCompare(b[0]) : a[0].localeCompare(b[0]));
  const farmaciasDistrito = ordenarFarmacias(filtradas);
  const farmaciasFiltradasBusqueda = ordenarFarmacias(filtradas.filter((f) => !busquedaFarmacia.trim() || normalizar(f[0] + " " + f[2] + " " + f[1] + " " + (f[5] || "")).includes(normalizar(busquedaFarmacia))));
    const consultasFiltradas = filtradas.filter((f) => !busquedaConsulta.trim() || normalizar(f[0] + " " + f[2] + " " + f[1] + " " + (f[5] || "") + " " + productos.join(" ")).includes(normalizar(busquedaConsulta)));
  const paginaFarmaciaSegura = farmaciasFiltradasBusqueda.length === 0 ? 0 : Math.min(Math.max(paginaFarmacia, 0), farmaciasFiltradasBusqueda.length - 1);
  const paginaConsultaSegura = consultasFiltradas.length === 0 ? 0 : Math.min(Math.max(paginaConsulta, 0), consultasFiltradas.length - 1);
  const progresoFarmacia = farmaciasFiltradasBusqueda.length <= 1 ? 0 : paginaFarmaciaSegura / (farmaciasFiltradasBusqueda.length - 1);
  const progresoConsulta = consultasFiltradas.length <= 1 ? 0 : paginaConsultaSegura / (consultasFiltradas.length - 1);
  const listaAutomaticaFarmacia = !listasCerradas && busquedaFarmacia.trim().length >= 1 ? farmaciasDistrito.filter((f) => normalizar(f[0] + " " + f[2] + " " + (f[5] || "")).includes(normalizar(busquedaFarmacia))).slice(0, 20) : [];
  const listaAutomaticaConsulta = !listasCerradas && busquedaConsulta.trim().length >= 1 ? filtradas.filter((f) => normalizar(f[0] + " " + f[2] + " " + (f[5] || "") + " " + productos.join(" ")).includes(normalizar(busquedaConsulta))).slice(0, 20) : [];
  const sugerenciasProducto = (() => {
    const escrito = normalizar(texto); if (escrito.length < 2) return [];
    return PRODUCTOS_COMUNES.map((p) => { const nombre = normalizar(p); let puntos = 99;
      if (nombre.startsWith(escrito)) puntos = 0; else if (nombre.includes(escrito)) puntos = 1;
      else { const d = distanciaLetras(escrito, nombre); const di = distanciaLetras(escrito, nombre.slice(0, escrito.length));
        if (d <= 2) puntos = 2 + d; else if (escrito.length >= 4 && di <= 1) puntos = 5; }
      return { p, puntos }; }).filter((x) => x.puntos < 99 && normalizar(x.p) !== escrito).sort((a, b) => a.puntos - b.puntos).slice(0, 6).map((x) => x.p);
  })();
  const corregirProducto = (txt: string) => {
    const escrito = normalizar(txt); const exacto = PRODUCTOS_COMUNES.find((p) => normalizar(p) === escrito); if (exacto) return exacto;
    let mejor = ""; let mejorDistancia = 99;
    PRODUCTOS_COMUNES.forEach((p) => { const d = distanciaLetras(escrito, normalizar(p)); if (d < mejorDistancia) { mejorDistancia = d; mejor = p; } });
    return mejorDistancia <= 2 ? mejor : txt;
  };
  const cambiarBusquedaFarmacia = (v: string) => { cerrarRealizadas(); setBusquedaFarmacia(v); setPaginaFarmacia(0); setListasCerradas(false); };
  const cambiarBusquedaConsulta = (v: string) => { cerrarRealizadas(); setBusquedaConsulta(v); setPaginaConsulta(0); setListasCerradas(false); };
  const elegirCiudad = (ciudad: string) => {
    const esCambio = !!localidad && ciudad !== localidad;
    setLocalidad(ciudad); setBusquedaCiudad(ciudad); setMostrarSugerencias(false); setErrorCiudad(false); setErrorDistrito(false); setBusquedaFarmacia(""); setBusquedaConsulta(""); setTexto("");
    setEnviadasA([]); setTerminado(false); setMostrarLista(true); posicionScrollRef.current = window.scrollY;
    if (esCambio && ciudad !== ciudadGuardada) setPreguntarGuardarCiudad(ciudad);
  };
  const guardarCiudadSiempre = (si: boolean) => {
    if (si && preguntarGuardarCiudad) { setCiudadGuardada(preguntarGuardarCiudad); try { localStorage.setItem("farmacerca_ciudad_siempre", preguntarGuardarCiudad); } catch (e) {} }
    setPreguntarGuardarCiudad("");
  };
  const cambiarCiudad = () => { cerrarRecientesYFiltros(); setBusquedaCiudad(""); setLocalidad(""); setDistrito(""); setBusquedaFarmacia(""); setBusquedaConsulta(""); setTexto(""); setMostrarSugerencias(true); setTimeout(() => ciudadRef.current?.focus(), 100); };
  const subirA = (elemento: HTMLElement | null) => { ignorandoScrollRef.current = true; setTimeout(() => elemento?.scrollIntoView({ behavior: "smooth", block: "center" }), 50); setTimeout(() => { ignorandoScrollRef.current = false; posicionScrollRef.current = window.scrollY; }, 1200); };
  const pedirCiudad = () => {
    if (!localidad) { setErrorCiudad(true); setMostrarSugerencias(true); subirA(ciudadRef.current); return false; }
    setErrorCiudad(false);
    if (esMalaga && distritos.length > 1 && !distrito) { setErrorDistrito(true); subirA(distritoRef.current); return false; }
    setErrorDistrito(false); return true;
  };
  const usarMiUbicacion = () => {
    setMostrarAvisoUbicacion(false);
    if (!navigator.geolocation) { setMensajeUbicacion("Este móvil no permite usar la ubicación. Elige tu ciudad o pedanía a mano."); return; }
    setBuscandoUbicacion(true); setMensajeUbicacion("");
    navigator.geolocation.getCurrentPosition(async (posicion) => {
      try {
        const respuesta = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${posicion.coords.latitude}&lon=${posicion.coords.longitude}&zoom=10&accept-language=es`);
        const datos = await respuesta.json(); const direccion = datos.address || {};
        const nombres = [direccion.city, direccion.town, direccion.village, direccion.municipality, direccion.suburb, direccion.hamlet].filter(Boolean) as string[];
        const encontrada = localidades.find((l) => nombres.some((n) => normalizar(l) === normalizar(n) || normalizar(l).includes(normalizar(n)) || normalizar(n).includes(normalizar(l))));
        if (encontrada) { elegirCiudad(encontrada); setMensajeUbicacion(`📍 Estás en ${encontrada}. Ya te hemos puesto esa ciudad.`); }
        else setMensajeUbicacion(nombres[0] ? `📍 Estás en ${nombres[0]}, pero no está en nuestra lista. Elige tu ciudad o pedanía a mano.` : "No hemos podido saber tu ciudad. Elige tu ciudad o pedanía a mano.");
      } catch (e) { setMensajeUbicacion("No hemos podido saber tu ciudad. Elige tu ciudad o pedanía a mano."); }
      setBuscandoUbicacion(false);
    }, () => { setBuscandoUbicacion(false); setMensajeUbicacion("No has dado permiso de ubicación. No pasa nada, elige tu ciudad o pedanía a mano."); }, { timeout: 10000 });
  };
  const guardarBusqueda = () => { const q = busquedaFarmacia.trim(); if (q && !busquedasGuardadas.some((b) => normalizar(b) === normalizar(q))) setBusquedasGuardadas([q, ...busquedasGuardadas].slice(0, 20)); };
  const registrarReciente = (f: string[]) => { const ahora = new Date(); const dia = ahora.toLocaleDateString("es-ES", { timeZone: "Europe/Madrid", day: "2-digit", month: "2-digit", year: "numeric" }); const hora = ahora.toLocaleTimeString("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit" }); setRecientesFarmacias((antes) => [{ clave: f[4], nombre: f[0], dia, hora }, ...antes.filter((r) => r.clave !== f[4])].slice(0, 20)); };
  const irAReciente = (clave: string, tipo: "farmacia" | "consulta") => { if (!pedirCiudad()) return; setBusquedaFarmacia(""); setBusquedaConsulta(""); cerrarRecientesYFiltros(); if (tipo === "farmacia") { setMostrarLista(true); const i = farmaciasDistrito.findIndex((f) => f[4] === clave); if (i >= 0) setPaginaFarmacia(i); } else { const i = filtradas.findIndex((f) => f[4] === clave); if (i >= 0) setPaginaConsulta(i); } };
    const esProductoValido = (txt: string) => { const n = normalizar(txt); const palabras = n.split(" "); return n.length >= 3 && palabras.length <= 4 && !PALABRAS_NO_PRODUCTO.includes(n) && !palabras.some((p) => PALABRAS_NO_PRODUCTO.includes(p)); };
  const agregarProducto = () => {
    if (!pedirCiudad()) return; const limpio = corregirProducto(texto.trim());
    if (!limpio) { setErrorEscribirProducto(true); subirA(productoRef.current); return; }
    if (productos.some((p) => normalizar(p) === normalizar(limpio))) { setErrorProducto("Ese producto ya lo has puesto, no se repite."); setTexto(""); setTimeout(() => setErrorProducto(""), 3000); return; }
    if (!esProductoValido(limpio)) { setErrorProducto("Solo puedes escribir un producto de farmacia, por ejemplo: Paracetamol, Ibuprofeno, Synalar..."); setTexto(""); setTimeout(() => setErrorProducto(""), 4000); return; }
    setErrorProducto(""); setErrorEscribirProducto(false); setAnotacionesFinalizadas(false); setErrorFinalizar(false);
    setProductos([...productos, limpio]); setTexto(""); setMostrarSugerenciasProducto(false); setTerminado(false);
  };
  const finalizarAnotaciones = () => { if (productos.length === 0) { setErrorEscribirProducto(true); subirA(productoRef.current); return; } setAnotacionesFinalizadas(true); setErrorFinalizar(false); setTerminado(true); };
  const nuevaConsulta = () => { setProductos([]); setTexto(""); setBusquedaFarmacia(""); setBusquedaConsulta(""); setAnotacionesFinalizadas(false); setErrorFinalizar(false); setErrorEscribirProducto(false); setTerminado(false); subirA(productoRef.current); setTimeout(() => productoRef.current?.focus(), 600); };
  const yaConsultadoNo = (f: string[]) => { const bloqueados = noConsultables[f[4]] || []; return productos.length > 0 && productos.every((p) => bloqueados.some((b) => normalizar(b) === normalizar(p))); };
  const consultarFarmacia = (f: string[]) => {
    if (clienteBloqueado || !pedirCiudad()) return;
    if (productos.length === 0) { setErrorEscribirProducto(true); subirA(productoRef.current); return; }
    if (!anotacionesFinalizadas) { setErrorFinalizar(true); subirA(finalizarRef.current); return; }
    if (yaConsultadoNo(f)) return; setTerminado(false); registrarReciente(f);
    if (!enviadasA.includes(f[4])) setEnviadasA([...enviadasA, f[4]]);
  };
    const claveDb = (f: string[]) => f[7] || f[4];
  const iconoDeRespuesta = (r?: string) => !r ? "" : r.includes("PEDIDO") ? "✏️" : r.includes("OTRA MARCA") ? "👁️" : r.includes("DESABASTECIMIENTO") ? "⚠️" : r.includes("NO") ? "❌" : "✅";
  const horaCortaMadrid = (iso: string) => new Date(iso).toLocaleTimeString("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit" });
  const buscarStockHoy = (f: string[], producto: string) => {
    const fk = claveDb(f);
    const pn = normalizar(producto);
    return stockHoy.find((s) => s.farmacia_key === fk && s.producto_normalizado === pn);
  };
  const estiloStockHoy = (respuesta: string) => {
    if (respuesta.includes("NO")) return { bg: "#fee2e2", color: "#991b1b", border: "#fca5a5" };
    if (respuesta.includes("DESABASTECIMIENTO") || respuesta.includes("PEDIDO")) return { bg: "#fef3c7", color: "#92400e", border: "#fcd34d" };
    if (respuesta.includes("OTRA MARCA")) return { bg: "#f3f4f6", color: "#374151", border: "#d1d5db" };
    return { bg: "#dcfce7", color: "#166534", border: "#86efac" };
  };
  const guardarStockDiario = async (f: string[], respuesta: string, prods: string[]) => {
    if (prods.length === 0) return;
    const fechaHoy = getAhoraMadrid().fecha;
    const farmaciaKey = claveDb(f);
    const ahoraIso = new Date().toISOString();
    const filas = prods.map((p) => ({ fecha: fechaHoy, farmacia_key: farmaciaKey, producto_normalizado: normalizar(p), producto_original: p, respuesta, updated_at: ahoraIso }));
    const { data, error } = await supabase.from("stock_respuestas_diarias").upsert(filas, { onConflict: "fecha,farmacia_key,producto_normalizado" }).select();
    if (!error && data) {
      const actualizadas = data as StockDiarioRow[];
      setStockHoy((prev) => {
        const mapa = new Map<string, StockDiarioRow>();
        prev.forEach((item) => mapa.set(`${item.farmacia_key}::${item.producto_normalizado}`, item));
        actualizadas.forEach((item) => mapa.set(`${item.farmacia_key}::${item.producto_normalizado}`, item));
        return Array.from(mapa.values());
      });
    }
  };
  const abrirResenas = async (f: string[]) => {
    setFarmaciaResenas(f);
    setListaResenas([]);
    setNuevaEstrellas(5);
    setNuevoComentario("");
    setErrorResena("");
    setCargandoResenas(true);
    const { data, error } = await supabase.from("valoraciones_farmacias").select("id, farmacia_key, estrellas, comentario, created_at").eq("farmacia_key", claveDb(f)).order("created_at", { ascending: false }).limit(20);
    if (!error && data) setListaResenas(data as ValoracionRow[]);
    setCargandoResenas(false);
  };
  const enviarResena = async () => {
    if (!farmaciaResenas || enviandoResena) return;
    setEnviandoResena(true);
    setErrorResena("");
    const fk = claveDb(farmaciaResenas);
    const { data, error } = await supabase.from("valoraciones_farmacias").insert({ farmacia_key: fk, estrellas: nuevaEstrellas, comentario: nuevoComentario.trim() || null }).select().single();
    if (error) {
      setErrorResena("No se pudo guardar la valoración. Inténtalo de nuevo.");
      setEnviandoResena(false);
      return;
    }
    if (data) setListaResenas((prev) => [data as ValoracionRow, ...prev]);
    const { data: resData } = await supabase.from("resumen_valoraciones_farmacias").select("farmacia_key, media_estrellas, total_valoraciones").eq("farmacia_key", fk).maybeSingle();
    if (resData) setResumenValoraciones((prev) => ({ ...prev, [fk]: resData as ResumenValoracionRow }));
    setNuevoComentario("");
    setNuevaEstrellas(5);
    setEnviandoResena(false);
  };
  const renderEstrellas = (f: string[]) => {
    const res = resumenValoraciones[claveDb(f)];
    const googleUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]} ${f[1]}`)}`;
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 5 }}>
        <button onClick={(e) => { e.stopPropagation(); void abrirResenas(f); }} style={{ background: "#fffbeb", color: "#92400e", border: "1px solid #fcd34d", borderRadius: 999, padding: "2px 8px", fontSize: 11, fontWeight: "bold", cursor: "pointer" }}>
          {res ? `★ ${Number(res.media_estrellas).toFixed(1)} (${res.total_valoraciones}) · Reseñas` : "☆ Valorar"}
        </button>
        <a href={googleUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} style={{ fontSize: 11, color: "#0369a1", textDecoration: "none", fontWeight: "bold" }}>🗺️ Google</a>
      </div>
    );
  };

  const responderComoFarmacia = (f: string[], idx: number, respuesta: string) => {
    registrarReciente(f);
    const responderComoFarmacia = (f: string[], idx: number, respuesta: string) => {
    registrarReciente(f);
    void guardarStockDiario(f, respuesta, productos);

    setRespuestas({ ...respuestas, [idx]: respuesta }); setRespuestasFarmacia({ ...respuestasFarmacia, [f[4]]: respuesta });
    if (respuesta.includes("NO TENGO") || respuesta.includes("OTRA MARCA") || respuesta.includes("DESABASTECIMIENTO")) {
      const anteriores = noConsultables[f[4]] || []; const nuevos = productos.filter((p) => !anteriores.some((b) => normalizar(b) === normalizar(p)));
      setNoConsultables({ ...noConsultables, [f[4]]: [...anteriores, ...nuevos] });
    }
    setVista("cliente");
    setPaginaConsulta(idx);
  };
  const bloquearCliente = () => { setClienteBloqueado(true); try { localStorage.setItem("farmacerca_cliente_bloqueado", "1"); } catch (e) {} };
  const desbloquearCliente = () => { setClienteBloqueado(false); try { localStorage.removeItem("farmacerca_cliente_bloqueado"); } catch (e) {} };
  const textoCompartir = "Mira FarmaCerca 24h, a un mensaje de ti. Consulta si tu farmacia tiene tu producto en stock y guarda el acceso directo en tu móvil: ";
  const compartirProximidad = async () => { const url = window.location.href; try { if (navigator.share) { await navigator.share({ title: "FarmaCerca 24h - A un mensaje de ti", text: textoCompartir, url }); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); } else { await navigator.clipboard.writeText(textoCompartir + url); alert("Enlace copiado. Ahora activa Bluetooth y Wi-Fi y elige un dispositivo cercano."); } } catch (e) {} };
  const compartirWhatsApp = () => { window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const compartirCorreo = () => { window.open(`mailto:?subject=${encodeURIComponent("FarmaCerca 24h")}&body=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setMostrarCompartir(false); };
  const copiarEnlace = async () => { await navigator.clipboard.writeText(window.location.href); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=16a34a&data=${encodeURIComponent(urlActual || "https://farmacerca24h.es")}`;
  const rojoCiudad = errorCiudad && !localidad; const rojoDistrito = errorDistrito && esMalaga && !distrito; const rojoProducto = errorEscribirProducto && productos.length === 0;
  const coloresFilo = ["#00bfa6", "#16a34a", "#0ea5e9", "#0f766e", "#22c55e", "#0369a1", "#14b8a6", "#15803d"];
  const colorFilo = (pagina: number) => coloresFilo[pagina % coloresFilo.length];
  const numeroConsulta = (idx: number) => `#${1024 - idx}`;
  const emailDeFarmacia = (nombre: string) => `${normalizar(nombre).replace("farmacia", "").trim().split(" ")[0] || "farmacia"}@farmacerca.es`;
  const distanciaDeFarmacia = (idx: number) => ["0,4 Km", "1,1 Km", "2,6 Km"][idx % 3];
  const estadoDeFarmacia = (f: string[]) => modoSoloGuardia ? { texto: `Guardia - ${f[3] || "Hasta 9:00"}`, color: "#16a34a" } : festivo ? { texto: "Guardia - Hasta 9:00", color: "#16a34a" } : diurno ? { texto: `Abierta - ${f[3] || "8:00 - 21:30"}`, color: "#16a34a" } : { texto: "Cerrada", color: "#ef4444" };
  const hace = (idx: number) => ["Hace 12 min", "Hace 1h", "Hace 2h"][idx % 3];
  const direccionLimpia = (f: string[]) => (!f[5] || normalizar(f[2]).includes(normalizar(f[5])) ? f[2] : `${f[2]} - ${f[5]}`).replace(/Sector\s+/gi, "");
  const guardarLlamadaPendiente = (f: string[]) => { registrarReciente(f); try { localStorage.setItem("farmacerca_llamada_pendiente", JSON.stringify(f)); } catch (e) {} };
  const terminarLlamadaPendiente = (resultado: string) => {
    if (!llamadaPendiente) return;
    setResultadosLlamada({ ...resultadosLlamada, [llamadaPendiente[4]]: resultado });
    if (productos.length > 0 && !resultado.includes("No contestan")) {
      void guardarStockDiario(llamadaPendiente, resultado, productos);
    }
    try { localStorage.removeItem("farmacerca_llamada_pendiente"); } catch (e) {}
    setLlamadaPendiente(null);
  };

  const recuperarConversacion = () => { if (!conversacionGuardada) return; setLocalidad(conversacionGuardada.localidad || ""); setBusquedaCiudad(conversacionGuardada.busquedaCiudad || conversacionGuardada.localidad || ""); setDistrito(conversacionGuardada.distrito || ""); setProductos(conversacionGuardada.productos || []); setAnotacionesFinalizadas(!!conversacionGuardada.anotacionesFinalizadas); setEnviadasA(conversacionGuardada.enviadasA || []); setMostrarRecuperar(false); };
  const empezarDeNuevo = () => { try { localStorage.removeItem("farmacerca_conversacion"); } catch (e) {} setMostrarRecuperar(false); setConversacionGuardada(null); };
    const simboloFiltrar = (abierto: boolean, alPulsar: () => void, textoBoton: string = "Filtro de búsqueda") => (
    <button data-no-cerrar="1" aria-label={textoBoton} onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) return; posicionScrollRef.current = window.scrollY; alPulsar(); }} style={{ position: "absolute", top: 8, right: 8, zIndex: 5, background: abierto ? "#00bfa6" : "#f0fdfa", color: abierto ? "#fff" : "#0f766e", border: "1.5px solid #00bfa6", borderRadius: 6, height: 36, padding: "0 8px", display: "flex", alignItems: "center", gap: 5, cursor: "pointer", fontWeight: "bold", fontSize: 11 }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill={abierto ? "#fff" : "#0f766e"}><path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"/></svg>{textoBoton}
    </button>
  );
  const simboloMisConsultas = (abierto: boolean, alPulsar: () => void, titulo: string, filtrarVisible: boolean) => (
    <button data-no-cerrar="1" aria-label={titulo} onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) return; posicionScrollRef.current = window.scrollY; alPulsar(); }} style={{ position: "absolute", top: 8, right: filtrarVisible ? 165 : 8, transition: "right 0.6s ease", zIndex: 5, background: abierto ? "#00bfa6" : "#f0fdfa", color: abierto ? "#fff" : "#0f766e", border: "1.5px solid #00bfa6", borderRadius: 6, height: 36, padding: "0 8px", display: "flex", alignItems: "center", gap: 5, cursor: "pointer", fontWeight: "bold", fontSize: 11 }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={abierto ? "#fff" : "#0f766e"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>{titulo}
    </button>
  );
      const irAPagina = (pagina: number, total: number, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => {
    setPagina(Math.min(Math.max(pagina, 0), Math.max(total - 1, 0))); deslizamientosRef.current[tipo] += 1;
    if (deslizamientosRef.current[tipo] >= 5) { if (tipo === "farmacia") setManoFarmacia(false); else setManoConsulta(false); }
  };
  const empezarDeslizar = (x: number, tipo: "farmacia" | "consulta") => { inicioDeslizarRef.current[tipo] = x; };
  const terminarDeslizar = (x: number, pagina: number, total: number, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => {
    const inicio = inicioDeslizarRef.current[tipo]; inicioDeslizarRef.current[tipo] = null; if (inicio === null) return;
    if (inicio - x > 40) irAPagina(pagina + 1, total, setPagina, tipo); else if (inicio - x < -40) irAPagina(pagina - 1, total, setPagina, tipo);
  };
  const renderBarraDesplazamiento = (progreso: number, total: number, pagina: number, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => {
    if (total <= 1) return null; const anchoIndicador = Math.max(14, 100 / total); const izquierda = progreso * (100 - anchoIndicador);
    return (
      <div aria-label="Barra de desplazamiento" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); inicioBarraRef.current[tipo] = { x: e.clientX, pagina }; }} onPointerMove={(e) => { const inicio = inicioBarraRef.current[tipo]; if (e.buttons > 0 && inicio) irAPagina(inicio.pagina + Math.round((e.clientX - inicio.x) / 90), total, setPagina, tipo); }} onPointerUp={() => { inicioBarraRef.current[tipo] = null; }} onPointerCancel={() => { inicioBarraRef.current[tipo] = null; }} style={{ position: "relative", height: 36, margin: "2px 2px 0", cursor: "grab", touchAction: "none" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 15, height: 6, borderRadius: 999, background: "#e5e7eb" }} />
        <div style={{ position: "absolute", left: `${izquierda}%`, top: 13, width: `${anchoIndicador}%`, height: 10, borderRadius: 999, background: "#00bfa6", transition: "left 1.1s ease" }} />
      </div>
    );
  };
  const renderDistrito = () => esCiudadGrande ? (
    <div ref={distritoRef} style={{ display: "flex", alignItems: "center", gap: 5, border: rojoDistrito ? "2px solid #dc2626" : "1.5px solid #00bfa6", borderRadius: 999, padding: "2px 10px", background: rojoDistrito ? "#fee2e2" : "#f0fdfa", margin: "8px 0 0", width: "fit-content", maxWidth: "82%", boxSizing: "border-box" }}>
      <span style={{ fontSize: 13 }}>📍</span>
      <select value={distrito} onChange={(e) => { cerrarRecientesYFiltros(); setDistrito(e.target.value); setErrorDistrito(false); setMostrarLista(true); posicionScrollRef.current = window.scrollY; }} onFocus={cerrarRecientesYFiltros} style={{ minWidth: 0, maxWidth: "100%", padding: "6px 0", border: "none", background: "transparent", outline: "none", fontSize: 13, fontWeight: "bold", color: rojoDistrito ? "#991b1b" : "#0f766e" }}>
        <option value="" disabled>Elige tu distrito</option><option value="Todos los distritos">Todos los distritos</option>
        {distritos.map((d) => (<option key={d} value={d}>{d.replace(/^Sector\s+/i, "")} ({farmaciasLista.filter((f) => f[1] === localidad && f[5] === d).length})</option>))}
      </select>
    </div>
  ) : null;
  const renderBuscador = (valor: string, cambiar: (v: string) => void, alBuscar: () => void, listaAutomatica: string[][], alElegir: (f: string[]) => void) => (
    <div data-no-cerrar="1" style={{ position: "relative", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, border: "1.5px solid #d1d5db", borderRadius: 10, padding: "4px 4px 4px 10px", background: "#f9fafb", margin: "8px -2px 0", width: "calc(100% + 4px)", boxSizing: "border-box" }}>
        <span style={{ fontSize: 16 }}>🔍</span>
        <div style={{ position: "relative", flex: 1, minWidth: 0, overflow: "hidden" }}>
          {!valor && <div style={{ position: "absolute", left: 0, right: 0, top: "50%", transform: "translateY(-50%)", overflow: "hidden", pointerEvents: "none" }}><span className="letras-moviendose" style={{ display: "inline-block", whiteSpace: "nowrap", fontSize: 13, color: "#9ca3af" }}>Nombre o dirección de las farmacias</span></div>}
          <input value={valor} onChange={(e) => cambiar(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && pedirCiudad()) { alBuscar(); setListasCerradas(true); cambiar(""); } }} onFocus={() => { cerrarRealizadas(); escribiendoEnBuscadorRef.current = true; setListasCerradas(false); if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} onBlur={() => setTimeout(() => { escribiendoEnBuscadorRef.current = false; posicionScrollRef.current = window.scrollY; cambiar(""); }, 600)} style={{ width: "100%", padding: "9px 0", border: "none", background: "transparent", outline: "none", fontSize: 13, color: "#111", boxSizing: "border-box" }} />
        </div>
        {valor && <button onClick={() => cambiar("")} style={{ background: "#fff", border: "1px solid #dc2626", color: "#dc2626", borderRadius: 8, fontSize: 12, fontWeight: "bold", cursor: "pointer", padding: "5px 8px" }}>Eliminar</button>}
        <button onClick={() => { if (pedirCiudad()) { alBuscar(); setListasCerradas(true); cambiar(""); } }} style={{ background: "#00bfa6", color: "#fff", border: "none", padding: "10px 14px", borderRadius: 8, fontWeight: "bold", fontSize: 14 }}>Buscar</button>
      </div>
      {listaAutomatica.length > 0 && (
        <div style={{ background: "#fff", border: "1.5px solid #00bfa6", borderTop: "none", borderRadius: "0 0 10px 10px", overflowY: "auto", maxHeight: 220, boxShadow: "0 6px 14px rgba(0,0,0,0.12)", margin: "0 -2px", width: "calc(100% + 4px)", boxSizing: "border-box" }}>
          {busquedasGuardadas.filter((b) => normalizar(b).includes(normalizar(valor))).slice(0, 2).map((b) => (<div key={"g-" + b} onClick={() => cambiar(b)} style={{ padding: "10px 12px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 13, color: "#0f766e" }}>🕐 {b}</div>))}
          {listaAutomatica.map((f) => (<div key={f[4]} onClick={() => alElegir(f)} style={{ padding: "10px 12px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 13 }}><b style={{ display: "block" }}>{f[0]}</b><span style={{ color: "#666", fontSize: 12 }}>{direccionLimpia(f)}</span></div>))}
        </div>
      )}
    </div>
  );
  const renderFarmacia = (f: string[], idx: number) => {
    const est = estadoDeFarmacia(f);
    const senalesHoy = productos.map((p) => ({ p, reg: buscarStockHoy(f, p) })).filter((x): x is { p: string; reg: StockDiarioRow } => Boolean(x.reg));
    return (
      <div style={{ padding: "10px 4px 4px", display: "flex", gap: 10, alignItems: "stretch" }}>
        <div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {f[6] && <img src={f[6]} alt={`Foto de ${f[0]}`} style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover", border: "1px solid #e5e7eb", flexShrink: 0 }} />}
            <div style={{ minWidth: 0 }}>
              <b style={{ fontSize: 15, display: "block", lineHeight: 1.3 }}>{f[0]} <span style={{ fontWeight: "normal", fontSize: 13 }}>{distanciaDeFarmacia(idx)}</span></b>
              <span style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}><span style={{ width: 9, height: 9, minWidth: 9, background: est.color, borderRadius: "50%" }}></span>{est.texto}</span>
            </div>
          </div>
          <span style={{ fontSize: 12, color: "#666", display: "block", lineHeight: 1.3, marginTop: 3 }}>{direccionLimpia(f)}</span>
          {renderEstrellas(f)}
          <span style={{ fontSize: 13, display: "flex", gap: 6, marginTop: 7 }}>
            <a href={`mailto:${emailDeFarmacia(f[0])}?subject=${encodeURIComponent("Consulta FarmaCerca 24h - " + f[0])}`} onClick={(e) => { e.stopPropagation(); if (!pedirCiudad() || !window.confirm("¿Quieres escribirle un email a la farmacia?")) e.preventDefault(); }} style={{ color: "#0f766e", textDecoration: "none", fontWeight: "bold" }}>✉️ Email</a><span style={{ color: "#999" }}>|</span>
            <a href={`https://www.google.com/search?q=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]} ${f[1]}`)}`} target="_blank" rel="noreferrer" onClick={(e) => { e.stopPropagation(); if (!pedirCiudad() || !window.confirm("¿Quieres entrar en la web de la farmacia?")) e.preventDefault(); }} style={{ color: "#0f766e", textDecoration: "none", fontWeight: "bold" }}>🌐 Web</a>
          </span>
          {resultadosLlamada[f[4]] && <span style={{ fontSize: 12, fontWeight: "bold", color: resultadosLlamada[f[4]].includes("NO") ? "#dc2626" : "#16a34a", display: "block", marginTop: 4 }}>📞 Llamada: {resultadosLlamada[f[4]]}</span>}
          {senalesHoy.map(({ p, reg }) => {
            const st = estiloStockHoy(reg.respuesta);
            return <div key={`sf-${p}`} style={{ marginTop: 5, padding: "4px 7px", borderRadius: 8, fontSize: 11, fontWeight: "bold", background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>{p}: {reg.respuesta} · hoy {horaCortaMadrid(reg.updated_at)}</div>;
          })}
        </div>
        <div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", gap: 7, justifyContent: "center" }}>
          <a href={`tel:${TELEFONO_PRUEBA}`} onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) { e.preventDefault(); return; } guardarLlamadaPendiente(f); }} style={{ background: "#00bfa6", color: "#fff", border: "2px solid #00bfa6", padding: "12px 6px", borderRadius: 10, fontSize: 15, fontWeight: "bold", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxSizing: "border-box" }}>📞 Llamar</a>
          <button onClick={(e) => { e.stopPropagation(); if (pedirCiudad()) window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]} ${f[1]}`)}`, "_blank"); }} style={{ background: "transparent", color: "#000", border: "2px solid #0369a1", padding: "12px 6px", borderRadius: 10, fontSize: 15, fontWeight: "bold", cursor: "pointer", width: "100%" }}>📍 Cómo llegar</button>
        </div>
      </div>
    );
  };
  const renderConsulta = (f: string[], idx: number) => {
    const yaEnviada = enviadasA.includes(f[4]); const resp = respuestasFarmacia[f[4]] || respuestas[idx];
    const icono = iconoDeRespuesta(resp);
    const bloqueado = yaConsultadoNo(f);
    const senalesHoy = productos.map((p) => ({ p, reg: buscarStockHoy(f, p) })).filter((x): x is { p: string; reg: StockDiarioRow } => Boolean(x.reg));
    return (
      <div style={{ padding: "10px 4px 4px" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "stretch" }}>
          <div style={{ flex: "1 1 50%", minWidth: 0 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 3 }}>
              {f[6] && <img src={f[6]} alt={`Foto de ${f[0]}`} style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover", border: "1px solid #e5e7eb", flexShrink: 0 }} />}
              <b style={{ fontSize: 15, display: "block", lineHeight: 1.3 }}>{f[0]}</b>
            </div>
            <span style={{ fontSize: 12, color: "#666", display: "block", lineHeight: 1.3, marginTop: 3 }}>{direccionLimpia(f)}</span>
            {renderEstrellas(f)}
            <span style={{ fontSize: 11, color: "#666", display: "block", marginTop: 4 }}>{hace(idx)}</span>
          </div>
          <div style={{ width: 1, minWidth: 1, background: "#d1d5db" }} />
          <div style={{ flex: "1 1 50%", minWidth: 0 }}>
            <b style={{ fontSize: 19, display: "block", textAlign: "center", marginBottom: 6 }}>Consultas</b><div style={{ display: "flex", gap: 0 }}>
              <div style={{ flex: "1 1 50%", minWidth: 0, paddingRight: 10 }}><b style={{ fontSize: 13, display: "block", borderBottom: "1px solid #d1d5db", paddingBottom: 4 }}>Productos</b>
                {productos.length === 0 ? <span style={{ fontSize: 12, color: "#666", display: "block", padding: "6px 0", borderBottom: "1px solid #e5e7eb" }}>Escribe un producto arriba</span> : productos.map((p, i) => (<span key={i} style={{ fontSize: 13, display: "block", padding: "6px 0", borderBottom: "1px solid #e5e7eb" }}><b>{i + 1}.</b> {p}</span>))}
              </div>
              <div style={{ width: 1, minWidth: 1, background: "#d1d5db" }} />
              <div style={{ flex: "1 1 50%", minWidth: 0, paddingLeft: 10 }}><b style={{ fontSize: 13, display: "block", borderBottom: "1px solid #d1d5db", paddingBottom: 4 }}>Respuestas</b>
                {yaEnviada && !resp && <span style={{ fontSize: 12, color: "#666", display: "block", padding: "6px 0", borderBottom: "1px solid #e5e7eb" }}>Esperando respuesta…</span>}
                {productos.map((p, i) => {
                  const regHoy = buscarStockHoy(f, p);
                  return (
                    <span key={i} style={{ fontSize: 13, display: "block", padding: "6px 0", borderBottom: "1px solid #e5e7eb" }}>
                      {resp ? icono : regHoy ? `${iconoDeRespuesta(regHoy.respuesta)} ${horaCortaMadrid(regHoy.updated_at)}` : "—"}
                    </span>
                  );
                })}
              </div>
            </div>
            {resp?.includes("OTRA MARCA") && <span style={{ fontSize: 12, color: "#666", display: "block", marginTop: 6 }}>👁️ No trabajamos con esa marca, pero le ofrecemos otra.</span>}
            {resp?.includes("DESABASTECIMIENTO") && <span style={{ fontSize: 12, color: "#92400e", display: "block", marginTop: 6 }}>⚠️ Problemas de desabastecimiento</span>}
          </div>
        </div>
        {senalesHoy.length > 0 && (
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 5 }}>
            {senalesHoy.map(({ p, reg }) => {
              const st = estiloStockHoy(reg.respuesta);
              return (
                <div key={`sc-${p}`} style={{ padding: "6px 9px", borderRadius: 8, fontSize: 12, fontWeight: "bold", background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                  Hoy a las {horaCortaMadrid(reg.updated_at)} · {p}: {reg.respuesta}
                </div>
              );
            })}
          </div>
        )}
        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <div style={{ flex: "1 1 50%", display: "flex", justifyContent: "center" }}><button onClick={() => { if (pedirCiudad()) window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]}`)}`, "_blank"); }} style={{ width: "85%", background: "#b3e0ff", color: "#0369a1", border: "none", padding: "11px 2px", borderRadius: 10, fontWeight: "bold", fontSize: 13 }}>Cómo llegar</button></div>
          <div style={{ flex: "1 1 50%", display: "flex", justifyContent: "center" }}><button disabled={bloqueado} onClick={() => consultarFarmacia(f)} style={{ width: "85%", background: bloqueado ? "#d1d5db" : yaEnviada ? "#999" : "#00bfa6", color: bloqueado ? "#666" : "#fff", border: "none", padding: "11px 2px", borderRadius: 10, fontWeight: "bold", fontSize: 13 }}>{bloqueado ? "Ya consultado" : resp?.includes("NO") || resp?.includes("DESABASTECIMIENTO") ? "Gracias y finalizar" : resp ? "Me paso por la farmacia" : yaEnviada ? "✅ Consultado" : "Consultar"}</button></div>
        </div>
        {bloqueado && <p style={{ background: "#fee2e2", border: "1px solid #ef4444", color: "#991b1b", padding: 8, borderRadius: 8, fontSize: 12, fontWeight: "bold", textAlign: "center", margin: "10px 0 0" }}>Has consultado ya a esta farmacia. Para más información llame a la farmacia en Llamar a farmacias.</p>}
        {(resp || bloqueado) && <button onClick={nuevaConsulta} style={{ width: "100%", marginTop: 8, padding: "11px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 13, cursor: "pointer", background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6" }}>✏️ Escribir una nueva consulta</button>}
      </div>
    );
  };

  const puntitos = (pagina: number, total: number, lista: string[][], mostrarMano: boolean, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 72, marginTop: 2 }}>
        <button aria-label="Anterior" onClick={() => irAPagina(pagina - 1, total, setPagina, tipo)} style={{ border: "none", background: "none", color: "#9ca3af", fontSize: 24, cursor: "pointer", padding: "8px 20px", lineHeight: 1 }}>‹</button>
        <span style={{ fontSize: 13, color: "#444", fontWeight: "bold", minWidth: 60, textAlign: "center" }}>{pagina + 1} de {total}</span>
        <button aria-label="Siguiente" onClick={() => irAPagina(pagina + 1, total, setPagina, tipo)} style={{ border: "none", background: "none", color: "#9ca3af", fontSize: 24, cursor: "pointer", padding: "8px 20px", lineHeight: 1 }}>›</button>
      </div>
      {total <= 12 && <div style={{ display: "flex", justifyContent: "center", gap: 5, marginTop: 4 }}>{lista.map((f, i) => (<span key={f[4]} style={{ width: 8, height: 8, borderRadius: "50%", background: i === pagina ? colorFilo(pagina) : "#d1d5db" }}></span>))}</div>}
      <p style={{ fontSize: 12, color: "#0f766e", fontWeight: "bold", textAlign: "center", margin: "5px 0 0" }}>Desliza para ver la siguiente</p>{mostrarMano && <p style={{ textAlign: "center", margin: "2px 0 0" }}><span className="flecha-movil">👆 ↔</span></p>}
    </>
  );
  const estiloVentana: React.CSSProperties = { overflow: "hidden", marginTop: 8, background: "#fff", touchAction: "pan-y", userSelect: "none" };
  const estiloDeslizar = (pagina: number): React.CSSProperties => ({ display: "flex", transform: `translateX(-${pagina * 100}%)`, transition: "transform 1.1s ease", background: "#fff" });
  const estiloHoja: React.CSSProperties = { flex: "0 0 100%", minWidth: "100%", boxSizing: "border-box", background: "#fff" };
  const nombreFarmaciaPorClave = (clave: string) => farmaciasLista.find((f) => f[4] === clave)?.[0] || guardiasLista.find((f) => f[4] === clave)?.[0] || "Farmacia";
  const soloBusquedasLlamadas = mostrarMisConsultasLlamadas || (mostrarBuscador && listaAutomaticaFarmacia.length > 0);
    const soloBusquedasEscribir = mostrarMisConsultasEscribir || (mostrarBuscadorRespuestas && listaAutomaticaConsulta.length > 0);
  const botonCruz = (alQuitar: () => void) => (<button aria-label="Eliminar" onClick={(e) => { e.stopPropagation(); alQuitar(); }} style={{ border: "1px solid #dc2626", background: "#fff", color: "#dc2626", borderRadius: 8, fontSize: 12, fontWeight: "bold", cursor: "pointer", padding: "5px 8px", marginLeft: "auto" }}>Eliminar</button>);
  const renderRecientes = (tipo: "farmacia" | "consulta") => (
    <div data-no-cerrar="1" style={{ background: "#fff", border: "1.5px solid #00bfa6", borderRadius: 10, overflowY: "auto", maxHeight: 280, boxShadow: "0 6px 14px rgba(0,0,0,0.12)", marginTop: 8 }}>
      {recientesFarmacias.length === 0 && <div style={{ padding: "12px", fontSize: 13, color: "#666", textAlign: "center" }}>Todavía no tienes farmacias recientes.</div>}
      {recientesFarmacias.map((r) => (
        <div key={r.clave} onClick={() => irAReciente(r.clave, tipo)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 13 }}>
          <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block" }}>{r.nombre}</b><span style={{ color: "#666", fontSize: 12 }}>{r.dia} · {r.hora}</span>{(resultadosLlamada[r.clave] || respuestasFarmacia[r.clave]) && <span style={{ display: "block", fontSize: 12, fontWeight: "bold", marginTop: 2 }}>{resultadosLlamada[r.clave] || respuestasFarmacia[r.clave]}</span>}</span>
          {botonCruz(() => setRecientesFarmacias(recientesFarmacias.filter((x) => x.clave !== r.clave)))}
        </div>
      ))}
    </div>
  );
  const significados = [
    { simbolo: "✅", texto: "En stock", color: "#166534", fondo: "#dcfce7" },
    { simbolo: "✏️", texto: "Bajo pedido", color: "#92400e", fondo: "#fef3c7" },
    { simbolo: "👁️", texto: "Otra marca", color: "#374151", fondo: "#f3f4f6" },
    { simbolo: "⚠️", texto: "Desabastecimiento", color: "#92400e", fondo: "#fffbeb" },
    { simbolo: "❌", texto: "Sin stock", color: "#991b1b", fondo: "#fee2e2" },
  ];
  const alTocarFuera = (e: React.MouseEvent) => {
    if (!(mostrarMisConsultasLlamadas || mostrarMisConsultasEscribir || mostrarBuscador || mostrarBuscadorRespuestas)) return;
    if ((e.target as HTMLElement).closest("[data-no-cerrar]")) return;
    cerrarRecientesYFiltros();
  };
    return (
    <main onClick={alTocarFuera} style={{ maxWidth: esAccesoDirecto ? 480 : 1100, width: "100%", margin: "0 auto", padding: 12, fontFamily: "sans-serif", background: "#fff", boxSizing: "border-box", overflowX: "hidden", paddingBottom: 24 }}>
      <style>{`html,body{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}@keyframes deslizaFlecha{0%,100%{transform:translateX(-14px)}50%{transform:translateX(14px)}}.flecha-movil{display:inline-block;animation:deslizaFlecha 1.2s ease-in-out infinite}@keyframes moverLetras{0%,20%{transform:translateX(0)}80%,100%{transform:translateX(-55px)}}.letras-moviendose{animation:moverLetras 7s ease-in-out infinite alternate}`}</style>
      {false && (
        <div style={{ background: "#f0fdfa", border: "2px solid #00bfa6", borderRadius: 12, padding: 12, marginBottom: 12, textAlign: "center" }}>
          <b style={{ display: "block", marginBottom: 8 }}>¿Quieres recuperar tu conversación?</b>
          <div style={{ display: "flex", gap: 8 }}><button onClick={recuperarConversacion} style={{ flex: 1, background: "#16a34a", color: "#fff", border: "none", padding: 11, borderRadius: 10, fontWeight: "bold" }}>Recuperar conversación</button><button onClick={empezarDeNuevo} style={{ flex: 1, background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6", padding: 11, borderRadius: 10, fontWeight: "bold" }}>Empezar de nuevo</button></div>
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: "100%", padding: "2px 0 6px" }}>
        <img src="/logo.png" alt="Farmacerca24h" style={{ height: "72px", width: "auto", maxWidth: "100%", display: "block" }} />
        <div style={{ display: "flex", gap: 8, width: "100%" }}>
          <button onClick={() => setMostrarCompartir(true)} style={{ flex: 1, background: "#dcfce7", color: "#166534", border: "2px solid #16a34a", borderRadius: 10, padding: "10px 2px", fontWeight: "bold", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, cursor: "pointer" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>Compartir
          </button>
                    <button onClick={() => setMostrarDescargar(true)} style={{ flex: 1, background: "#dcfce7", color: "#166534", border: "2px solid #16a34a", borderRadius: 10, padding: "10px 2px", fontWeight: "bold", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, cursor: "pointer" }}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/></svg>Descargar
          </button>
        </div>
        {compartido && <p style={{ fontSize: 12, color: "#16a34a", fontWeight: "bold", margin: 0 }}>Elige WhatsApp y mándalo.</p>}
      </div>
      <div style={{ display: "flex", gap: 8, margin: "4px 0 12px" }}>
        <button onClick={() => setVista("cliente")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "cliente" ? "#16a34a" : "#eee", color: vista === "cliente" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>👤 Soy CLIENTE</button>
        <button onClick={() => setVista("farmacia")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "farmacia" ? "#0ea5e9" : "#eee", color: vista === "farmacia" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>🏪 Soy FARMACIA (Prueba)</button>
      </div>
      {clienteBloqueado && vista === "cliente" && <p style={{ background: "#fee2e2", border: "1.5px solid #dc2626", color: "#991b1b", padding: 12, borderRadius: 10, fontWeight: "bold", textAlign: "center" }}>🚫 Has sido bloqueado. No puedes hacer consultas en Farmacerca24h.</p>}
      {vista === "cliente" && (<>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "10px 0 6px" }}><span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>1</span><b style={{ fontSize: 19 }}>Elige tu ciudad o pedanía:</b></div>
        <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
            <span style={{ position: "absolute", left: 12, top: 13, fontSize: 18, zIndex: 2 }}>📍</span>{busquedaCiudad && sugerencias[0] && normalizar(sugerencias[0]).startsWith(normalizar(busquedaCiudad)) && <span style={{ position: "absolute", left: 40, top: 15, fontSize: 16, color: "#9ca3af", zIndex: 1, pointerEvents: "none", whiteSpace: "nowrap", overflow: "hidden", right: 40 }}>{sugerencias[0]}</span>}
            <input ref={ciudadRef} value={busquedaCiudad} onChange={(e) => { cerrarRecientesYFiltros(); setBusquedaCiudad(e.target.value); setMostrarSugerencias(true); if (e.target.value === "") setLocalidad(""); }} onFocus={() => { cerrarRecientesYFiltros(); setMostrarSugerencias(true); }} placeholder="Buscar por ciudad o pedanía" style={{ width: "100%", padding: "14px 40px", borderRadius: 999, border: rojoCiudad ? "2px solid #dc2626" : "2px solid #0f766e", fontSize: 16, background: "transparent", position: "relative", zIndex: 2, boxSizing: "border-box", outline: "none" }} />
            <button onClick={() => setMostrarSugerencias(!mostrarSugerencias)} style={{ position: "absolute", right: 14, top: 13, background: "transparent", color: "#0f766e", border: "none", fontWeight: "bold", zIndex: 3 }}>▼</button>
            {mostrarSugerencias && (
                    <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: rojoCiudad ? "2px solid #dc2626" : "2px solid #0f766e", borderTop: "none", borderRadius: "0 0 12px 12px", maxHeight: 220, overflowY: "auto", zIndex: 20 }}>
                {sugerencias.length === 0 && <div style={{ padding: 12, fontSize: 14, color: "#666" }}>No hay ninguna ciudad que empiece así. Prueba con otra letra.</div>}
                {sugerencias.map((l) => (<div key={l} onClick={() => elegirCiudad(l)} style={{ padding: "12px 14px", borderBottom: "1px solid #eee", fontSize: 16, cursor: "pointer", background: localidad === l ? "#f0fdf4" : "#fff", fontWeight: localidad === l ? "bold" : "normal" }}>{l} <span style={{ color: "#16a34a", fontSize: 13 }}>({listaActiva.filter((f) => f[1] === l).length})</span></div>))}
              </div>
            )}
          </div>
          {localidad && <button onClick={cambiarCiudad} style={{ background: "#dcfce7", color: "#166534", border: "2px solid #16a34a", borderRadius: 999, padding: "0 14px", fontWeight: "bold", fontSize: 14, cursor: "pointer" }}>Cambiar</button>}
        </div>
        {localidad && <p style={{ fontSize: 12, fontWeight: "bold", color: "#16a34a", margin: "6px 4px 0" }}>{listaActiva.filter((f) => f[1] === localidad).length} farmacias{ciudadGuardada === localidad ? " · Tu ciudad de siempre" : ""}</p>}
        {preguntarGuardarCiudad && (
          <div style={{ background: "#f0fdfa", border: "1.5px solid #00bfa6", borderRadius: 12, padding: 12, marginTop: 8, textAlign: "center" }}>
            <b style={{ display: "block", marginBottom: 8 }}>¿Quieres guardar {preguntarGuardarCiudad} como tu ciudad de siempre?</b>
            <div style={{ display: "flex", gap: 8 }}><button onClick={() => guardarCiudadSiempre(true)} style={{ flex: 1, background: "#16a34a", color: "#fff", border: "none", padding: 11, borderRadius: 10, fontWeight: "bold" }}>Sí</button><button onClick={() => guardarCiudadSiempre(false)} style={{ flex: 1, background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6", padding: 11, borderRadius: 10, fontWeight: "bold" }}>No</button></div>
          </div>
        )}
        <button onClick={() => setMostrarAvisoUbicacion(true)} style={{ width: "fit-content", maxWidth: "88%", marginTop: 8, background: "#fff", color: "#000", border: "1.5px solid #0f766e", padding: "8px 12px", borderRadius: 999, fontSize: 14, display: "flex", alignItems: "center", gap: 7, cursor: "pointer" }}><span style={{ color: "#00bfa6", fontSize: 18 }}>◎</span><span>{buscandoUbicacion ? "Buscando tu ubicación…" : "Usar mi ubicación"} <span style={{ color: "#666", fontSize: 12 }}>(opcional)</span></span></button>
        <p style={{ fontSize: 12, color: "#666", margin: "5px 4px 0" }}>Puedes consultar las farmacias sin activar tu ubicación.</p>
        {mensajeUbicacion && <p style={{ fontSize: 13, color: "#0f766e", fontWeight: "bold", margin: "6px 4px 0" }}>{mensajeUbicacion}</p>}
        {renderDistrito()}
        {rojoDistrito && <p style={{ fontSize: 13, color: "#991b1b", fontWeight: "bold", margin: "6px 4px 0" }}>En Málaga tienes que elegir tu distrito para poder pasar a las farmacias.</p>}
        <div onClick={() => { if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} style={{ display: "flex", alignItems: "center", gap: 8, margin: "14px 0 6px", cursor: "pointer" }}><span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>2</span><b style={{ fontSize: 19 }}>Llamar a las farmacias</b><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#1e88e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div>
        <div onClick={() => { setCuadroLlamarAbierto(true); if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} style={{ position: "relative", border: "2px solid #0f766e", borderRadius: 14, padding: mostrarLista ? "10px 10px 34px" : "8px 8px 30px", background: "#fff", boxSizing: "border-box", width: mostrarLista ? "100%" : "82%", margin: mostrarLista ? "0" : "0 auto", maxHeight: mostrarLista ? 900 : 120, overflow: "hidden", transition: "max-height 1.2s ease, width 1.2s ease, padding 1.2s ease" }}>
          <div style={{ borderBottom: "1px solid #d1d5db", height: 46, margin: "-2px -2px 6px" }} />{simboloMisConsultas(mostrarMisConsultasLlamadas, () => { setMostrarLista(true); setMostrarBuscador(false); setMostrarMisConsultasLlamadas(!mostrarMisConsultasLlamadas); }, "Llamadas recientes", cuadroLlamarAbierto)}
          {cuadroLlamarAbierto && simboloFiltrar(mostrarBuscador, () => { setMostrarLista(true); setMostrarMisConsultasLlamadas(false); setMostrarBuscadorRespuestas(false); setMostrarBuscador(mostrarMisConsultasLlamadas ? true : !mostrarBuscador); })}
          <button aria-label="Desplegable" onClick={(e) => { e.stopPropagation(); setCuadroLlamarAbierto(true); posicionScrollRef.current = window.scrollY; setMostrarLista(!mostrarLista); }} style={{ position: "absolute", right: 10, bottom: 6, zIndex: 6, background: "#f0fdfa", color: "#0f766e", border: "1.5px solid #00bfa6", borderRadius: 999, width: 34, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontWeight: "bold" }}>{mostrarLista ? "▲" : "▼"}</button>
          <button onClick={(e) => { e.stopPropagation(); setCuadroLlamarAbierto(true); if (!pedirCiudad()) return; posicionScrollRef.current = window.scrollY; setMostrarLista(!mostrarLista); }} style={{ background: "none", border: "none", display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "2px 0", paddingRight: 190 }}><span style={{ color: "#00bfa6", fontSize: 20, fontWeight: "bold" }}>☰</span><span style={{ fontSize: 17, fontWeight: "bold" }}>Lista telefónica</span></button>
          {mostrarLista && localidad && farmaciasFiltradasBusqueda.length > 0 && <p style={{ fontSize: 13, fontWeight: "bold", color: "#0f766e", margin: "6px 0 0" }}>Farmacia {paginaFarmaciaSegura + 1}</p>}
          {mostrarLista && (<>
            {mostrarMisConsultasLlamadas && renderRecientes("farmacia")}
            {!mostrarMisConsultasLlamadas && mostrarBuscador && renderBuscador(busquedaFarmacia, cambiarBusquedaFarmacia, guardarBusqueda, listaAutomaticaFarmacia, (f) => { setBusquedaFarmacia(""); setListasCerradas(true); const i = farmaciasDistrito.findIndex((x) => x[4] === f[4]); if (i >= 0) setPaginaFarmacia(i); })}
            {!soloBusquedasLlamadas && (!localidad ? <p style={{ fontSize: 14, textAlign: "center", margin: "12px 0 6px" }}>👆 Primero elige tu ciudad o pedanía arriba.</p> : farmaciasFiltradasBusqueda.length === 0 ? <p style={{ fontSize: 13, color: "#666", textAlign: "center", margin: "12px 0 6px" }}>No hay farmacias con ese nombre en {localidad}.</p> : (<>
              <div style={estiloVentana} onTouchStart={(e) => empezarDeslizar(e.touches[0].clientX, "farmacia")} onTouchEnd={(e) => terminarDeslizar(e.changedTouches[0].clientX, paginaFarmaciaSegura, farmaciasFiltradasBusqueda.length, setPaginaFarmacia, "farmacia")} onMouseDown={(e) => empezarDeslizar(e.clientX, "farmacia")} onMouseUp={(e) => terminarDeslizar(e.clientX, paginaFarmaciaSegura, farmaciasFiltradasBusqueda.length, setPaginaFarmacia, "farmacia")}>
                <div style={estiloDeslizar(paginaFarmaciaSegura)}>{farmaciasFiltradasBusqueda.map((f, i) => (<div key={f[4]} style={estiloHoja}>{renderFarmacia(f, i)}</div>))}</div>
              </div>
              {puntitos(paginaFarmaciaSegura, farmaciasFiltradasBusqueda.length, farmaciasFiltradasBusqueda, manoFarmacia, setPaginaFarmacia, "farmacia")}
            </>))}
          </>)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "16px 0 6px" }}><span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>3</span><b style={{ fontSize: 19 }}>Escribir a las farmacias</b><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#00b39b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><circle cx="8" cy="11.5" r="0.6" fill="#00b39b"/><circle cx="12" cy="11.5" r="0.6" fill="#00b39b"/><circle cx="16" cy="11.5" r="0.6" fill="#00b39b"/></svg></div>
        <div style={{ position: "relative" }}>
          {texto && sugerenciasProducto[0] && normalizar(sugerenciasProducto[0]).startsWith(normalizar(texto)) && <div style={{ position: "absolute", left: 14, right: 110, top: 0, bottom: 0, display: "flex", alignItems: "center", overflow: "hidden", pointerEvents: "none", zIndex: 1 }}><span style={{ whiteSpace: "nowrap", fontSize: 16, color: "#9ca3af" }}>{sugerenciasProducto[0]}</span></div>}{!texto && <div style={{ position: "absolute", left: 14, right: 110, top: 0, bottom: 0, display: "flex", alignItems: "center", overflow: "hidden", pointerEvents: "none", zIndex: 2 }}><span className="letras-moviendose" style={{ display: "inline-block", whiteSpace: "nowrap", fontSize: 16, color: "#9ca3af" }}>Nombre del producto</span></div>}
          <div style={{ display: "flex", gap: 8 }}>
            <input ref={productoRef} value={texto} onChange={(e) => { setTexto(e.target.value); setMostrarSugerenciasProducto(true); }} onKeyDown={(e) => { if (e.key === "Enter") agregarProducto(); }} onFocus={() => { setMostrarLista(false); cerrarRecientesYFiltros(); }} placeholder="" style={{ flex: 1, minWidth: 0, padding: "13px 14px", borderRadius: 12, border: rojoProducto ? "2px solid #dc2626" : "2px solid #0f766e", fontSize: 16, background: "transparent", position: "relative", zIndex: 2, boxSizing: "border-box", outline: "none" }} />
            <button onClick={agregarProducto} style={{ background: "#00bfa6", color: "#fff", border: "none", padding: "0 16px", borderRadius: 12, fontWeight: "bold", fontSize: 15 }}>Añadir</button>
          </div>
          {mostrarSugerenciasProducto && sugerenciasProducto.length > 0 && (
                  <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1.5px solid #00bfa6", borderRadius: "0 0 12px 12px", zIndex: 20, overflow: "hidden" }}>
              {sugerenciasProducto.map((p) => (<div key={p} onClick={() => { setTexto(p); setMostrarSugerenciasProducto(false); }} style={{ padding: "11px 14px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 15 }}>{p}</div>))}
            </div>
          )}
        </div>
        {errorProducto && <p style={{ fontSize: 13, color: "#991b1b", fontWeight: "bold", margin: "6px 4px 0" }}>{errorProducto}</p>}
        <div style={{ marginTop: 10, border: "1.5px solid #e5e7eb", borderRadius: 12, padding: "10px 12px" }}>
          <b style={{ fontSize: 14, display: "block", borderBottom: "1px solid #d1d5db", paddingBottom: 6 }}>Productos anotados</b>
          {productos.length === 0 ? <span style={{ fontSize: 13, color: "#666", display: "block", padding: "8px 0" }}>Todavía no has anotado ningún producto.</span> : productos.map((p, i) => (
            <span key={i} style={{ fontSize: 14, display: "flex", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #e5e7eb" }}><b>{i + 1}.&nbsp;</b>{p}{botonCruz(() => { setProductos(productos.filter((_, j) => j !== i)); setAnotacionesFinalizadas(false); })}</span>
          ))}
          <button ref={finalizarRef} onClick={finalizarAnotaciones} style={{ width: "100%", marginTop: 10, background: anotacionesFinalizadas ? "#999" : errorFinalizar ? "#dc2626" : "#16a34a", color: "#fff", border: "none", padding: 13, borderRadius: 10, fontWeight: "bold", fontSize: 15 }}>{anotacionesFinalizadas ? "✅ Finalizado" : "Finalizar"}</button>
          {errorFinalizar && !anotacionesFinalizadas && <p style={{ fontSize: 13, color: "#991b1b", fontWeight: "bold", textAlign: "center", margin: "8px 0 0" }}>Primero dale a Finalizar para poder pasar a Consultar.</p>}
                  </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "16px 0 6px" }}><span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>4</span><b style={{ fontSize: 19 }}>Consultar a las farmacias</b></div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>{significados.map((s) => (<span key={s.texto} style={{ fontSize: 12, fontWeight: "bold", color: s.color, background: s.fondo, borderRadius: 999, padding: "4px 9px" }}>{s.simbolo} {s.texto}</span>))}</div>
        <div style={{ position: "relative", border: "2px solid #0f766e", borderRadius: 14, padding: "10px 10px 16px", background: "#fff", boxSizing: "border-box" }}>
          <div style={{ borderBottom: "1px solid #d1d5db", height: 46, margin: "-2px -2px 6px" }} />{simboloMisConsultas(mostrarMisConsultasEscribir, () => { setMostrarBuscadorRespuestas(false); setMostrarMisConsultasEscribir(!mostrarMisConsultasEscribir); }, "Consultas recientes", true)}
          {simboloFiltrar(mostrarBuscadorRespuestas, () => { setMostrarMisConsultasEscribir(false); setMostrarBuscador(false); setMostrarBuscadorRespuestas(mostrarMisConsultasEscribir ? true : !mostrarBuscadorRespuestas); })}
          <b style={{ fontSize: 17, display: "block", paddingRight: 190 }}>☰ Consultas</b>
          {mostrarMisConsultasEscribir && renderRecientes("consulta")}
          {!mostrarMisConsultasEscribir && mostrarBuscadorRespuestas && renderBuscador(busquedaConsulta, cambiarBusquedaConsulta, guardarBusqueda, listaAutomaticaConsulta, (f) => { setBusquedaConsulta(""); setListasCerradas(true); const i = consultasFiltradas.findIndex((x) => x[4] === f[4]); if (i >= 0) setPaginaConsulta(i); })}
          {!soloBusquedasEscribir && (!localidad ? <p style={{ fontSize: 14, textAlign: "center", margin: "12px 0 6px" }}>👆 Primero elige tu ciudad o pedanía arriba.</p> : consultasFiltradas.length === 0 ? <p style={{ fontSize: 13, color: "#666", textAlign: "center", margin: "12px 0 6px" }}>No hay farmacias con ese nombre en {localidad}.</p> : (<>
            <div style={estiloVentana} onTouchStart={(e) => empezarDeslizar(e.touches[0].clientX, "consulta")} onTouchEnd={(e) => terminarDeslizar(e.changedTouches[0].clientX, paginaConsultaSegura, consultasFiltradas.length, setPaginaConsulta, "consulta")} onMouseDown={(e) => empezarDeslizar(e.clientX, "consulta")} onMouseUp={(e) => terminarDeslizar(e.clientX, paginaConsultaSegura, consultasFiltradas.length, setPaginaConsulta, "consulta")}>
              <div style={estiloDeslizar(paginaConsultaSegura)}>{consultasFiltradas.map((f, i) => (<div key={f[4]} style={estiloHoja}>{renderConsulta(f, i)}</div>))}</div>
            </div>
            {puntitos(paginaConsultaSegura, consultasFiltradas.length, consultasFiltradas, manoConsulta, setPaginaConsulta, "consulta")}
          </>))}
        </div>
        <p style={{ fontSize: 12, color: "#666", textAlign: "center", marginTop: 16 }}>{EMAIL_CONTACTO}</p>
      </>)}
      {vista === "farmacia" && (
        <div style={{ border: "2px solid #0ea5e9", borderRadius: 14, padding: 12 }}>
          <b style={{ fontSize: 18, display: "block", marginBottom: 8 }}>🏪 Vista farmacia (Prueba)</b>
          {!localidad && <p style={{ fontSize: 14 }}>Primero elige una ciudad en Soy CLIENTE.</p>}
          {productos.length === 0 && <p style={{ fontSize: 14 }}>Todavía no hay productos anotados.</p>}
          {productos.length > 0 && <p style={{ fontSize: 14 }}>Productos: <b>{productos.join(", ")}</b></p>}
          {filtradas.slice(0, 10).map((f, i) => (
            <div key={f[4]} style={{ borderTop: "1px solid #e5e7eb", padding: "10px 0" }}>
              <b style={{ display: "block" }}>{f[0]}</b><span style={{ fontSize: 12, color: "#666" }}>{direccionLimpia(f)}</span>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                {["✅ SÍ TENGO", "✏️ BAJO PEDIDO", "👁️ OTRA MARCA", "⚠️ DESABASTECIMIENTO", "❌ NO TENGO"].map((r) => (<button key={r} onClick={() => responderComoFarmacia(f, i, r)} style={{ padding: "9px 10px", borderRadius: 9, border: "1.5px solid #0ea5e9", background: "#f0f9ff", fontWeight: "bold", fontSize: 12 }}>{r}</button>))}
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button onClick={bloquearCliente} style={{ flex: 1, background: "#dc2626", color: "#fff", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold" }}>🚫 Bloquear cliente</button>
            <button onClick={desbloquearCliente} style={{ flex: 1, background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6", padding: 12, borderRadius: 10, fontWeight: "bold" }}>Desbloquear</button>
          </div>
        </div>
      )}
      {llamadaPendiente && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 18, width: "100%", maxWidth: 420, textAlign: "center" }}>
            <b style={{ fontSize: 17, display: "block" }}>📞 ¿Cómo fue la llamada a {llamadaPendiente[0]}?</b>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
              {["✅ SÍ TIENEN", "❌ NO TIENEN", "📵 No contestan"].map((r) => (<button key={r} onClick={() => terminarLlamadaPendiente(r)} style={{ padding: 13, borderRadius: 10, border: "1.5px solid #00bfa6", background: "#f0fdfa", fontWeight: "bold", fontSize: 15 }}>{r}</button>))}
            </div>
          </div>
        </div>
      )}
      {mostrarAvisoUbicacion && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 18, width: "100%", maxWidth: 420, textAlign: "center" }}>
            <b style={{ fontSize: 17, display: "block" }}>📍 Usar mi ubicación</b>
            <p style={{ fontSize: 14, color: "#444" }}>Solo la usamos para poner tu ciudad. Puedes seguir sin activarla.</p>
            <div style={{ display: "flex", gap: 8 }}><button onClick={usarMiUbicacion} style={{ flex: 1, background: "#16a34a", color: "#fff", border: "none", padding: 13, borderRadius: 10, fontWeight: "bold" }}>Usar mi ubicación</button><button onClick={() => setMostrarAvisoUbicacion(false)} style={{ flex: 1, background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6", padding: 13, borderRadius: 10, fontWeight: "bold" }}>Ahora no</button></div>
          </div>
        </div>
      )}
      {mostrarCompartir && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setMostrarCompartir(false)}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 18, width: "100%", maxWidth: 420, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <b style={{ fontSize: 17, display: "block", marginBottom: 12 }}>Compartir FarmaCerca 24h</b>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button onClick={compartirWhatsApp} style={{ padding: 13, borderRadius: 10, border: "none", background: "#16a34a", color: "#fff", fontWeight: "bold" }}>💬 WhatsApp</button>
              <button onClick={compartirProximidad} style={{ padding: 13, borderRadius: 10, border: "1.5px solid #00bfa6", background: "#f0fdfa", fontWeight: "bold" }}>📡 Dispositivo cercano</button>
              <button onClick={compartirCorreo} style={{ padding: 13, borderRadius: 10, border: "1.5px solid #00bfa6", background: "#fff", fontWeight: "bold" }}>✉️ Correo</button>
              <button onClick={copiarEnlace} style={{ padding: 13, borderRadius: 10, border: "1.5px solid #00bfa6", background: "#fff", fontWeight: "bold" }}>🔗 Copiar enlace</button>
                            <button onClick={() => setMostrarCompartir(false)} style={{ padding: 11, borderRadius: 10, border: "none", background: "#eee", fontWeight: "bold" }}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
      {mostrarDescargar && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setMostrarDescargar(false)}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 18, width: "100%", maxWidth: 420, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <b style={{ fontSize: 17, display: "block" }}>Descargar acceso directo</b>
            <p style={{ fontSize: 14, color: "#444" }}>Escanea el código o guarda esta página en tu pantalla de inicio desde el menú de tu navegador.</p>
            <img src={qrUrl} alt="Código QR de Farmacerca24h" style={{ width: 220, height: 220, maxWidth: "100%" }} />
                        <button onClick={() => setMostrarDescargar(false)} style={{ display: "block", width: "100%", padding: 12, borderRadius: 10, border: "none", background: "#16a34a", color: "#fff", fontWeight: "bold", marginTop: 10 }}>Cerrar</button>
          </div>
        </div>
      )}
      {farmaciaResenas && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setFarmaciaResenas(null)}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 18, width: "100%", maxWidth: 440, maxHeight: "85vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
              {farmaciaResenas[6] && <img src={farmaciaResenas[6]} alt={`Foto de ${farmaciaResenas[0]}`} style={{ width: 56, height: 56, borderRadius: 10, objectFit: "cover", border: "1px solid #e5e7eb", flexShrink: 0 }} />}
              <div style={{ minWidth: 0, flex: 1 }}>
                <b style={{ fontSize: 16, display: "block" }}>{farmaciaResenas[0]}</b>
                <span style={{ fontSize: 12, color: "#666", display: "block" }}>{direccionLimpia(farmaciaResenas)}</span>
                {resumenValoraciones[claveDb(farmaciaResenas)] && (
                  <span style={{ fontSize: 12, fontWeight: "bold", color: "#92400e", display: "block", marginTop: 2 }}>
                    ★ {Number(resumenValoraciones[claveDb(farmaciaResenas)].media_estrellas).toFixed(1)} ({resumenValoraciones[claveDb(farmaciaResenas)].total_valoraciones} valoraciones)
                  </span>
                )}
              </div>
            </div>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${farmaciaResenas[0]} ${farmaciaResenas[2]} ${farmaciaResenas[1]}`)}`} target="_blank" rel="noreferrer" style={{ display: "block", textAlign: "center", padding: "9px 10px", borderRadius: 10, background: "#f0f9ff", border: "1.5px solid #0369a1", color: "#0369a1", fontWeight: "bold", fontSize: 13, textDecoration: "none", marginBottom: 12 }}>
              🗺️ Ver reseñas en Google Maps
            </a>
            <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: 10, marginBottom: 12 }}>
              <b style={{ fontSize: 13, display: "block", marginBottom: 6 }}>Deja tu valoración</b>
              <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setNuevaEstrellas(n)} style={{ fontSize: 22, background: "none", border: "none", cursor: "pointer", color: n <= nuevaEstrellas ? "#f59e0b" : "#d1d5db", padding: "2px 4px" }}>★</button>
                ))}
              </div>
              <textarea value={nuevoComentario} onChange={(e) => setNuevoComentario(e.target.value)} maxLength={280} rows={2} placeholder="Comentario opcional (máx. 280 caracteres)" style={{ width: "100%", padding: 8, borderRadius: 8, border: "1.5px solid #d1d5db", fontSize: 13, boxSizing: "border-box", fontFamily: "inherit" }} />
              {errorResena && <p style={{ fontSize: 12, color: "#dc2626", margin: "4px 0 0" }}>{errorResena}</p>}
              <button disabled={enviandoResena} onClick={() => void enviarResena()} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 10, border: "none", background: "#16a34a", color: "#fff", fontWeight: "bold", fontSize: 14, cursor: "pointer" }}>
                {enviandoResena ? "Guardando…" : "Publicar valoración"}
              </button>
            </div>
            <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: 10 }}>
              <b style={{ fontSize: 13, display: "block", marginBottom: 6 }}>Opiniones recientes</b>
              {cargandoResenas ? <p style={{ fontSize: 12, color: "#666" }}>Cargando…</p> : listaResenas.length === 0 ? <p style={{ fontSize: 12, color: "#666" }}>Aún no hay valoraciones para esta farmacia.</p> : listaResenas.map((r) => (
                <div key={r.id} style={{ borderBottom: "1px solid #f3f4f6", padding: "8px 0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <span style={{ color: "#f59e0b", fontWeight: "bold" }}>{"★".repeat(r.estrellas)}{"☆".repeat(5 - r.estrellas)}</span>
                    <span style={{ color: "#666" }}>{new Date(r.created_at).toLocaleDateString("es-ES", { timeZone: "Europe/Madrid" })}</span>
                  </div>
                  {r.comentario && <p style={{ fontSize: 13, color: "#111", margin: "4px 0 0" }}>{r.comentario}</p>}
                </div>
              ))}
            </div>
            <button onClick={() => setFarmaciaResenas(null)} style={{ width: "100%", marginTop: 12, padding: 10, borderRadius: 10, border: "none", background: "#eee", fontWeight: "bold", cursor: "pointer" }}>Cerrar</button>
          </div>
        </div>
      )}

    </main>
  );
}
