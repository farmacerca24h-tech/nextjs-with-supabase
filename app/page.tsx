"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
type FarmaciaRow = { pharmacy_key: string; titular: string; direccion: string; codigo_postal: string; localidad: string; sector: string; horario_habitual: string; service_status: string; };
type GuardiaRow = { id: number; fecha: string; localidad: string; sector: string; direccion: string; tipo_guardia: string; horario: string; titular: string; };
const PALABRAS_NO_PRODUCTO = ["hola","gracias","adios","buenos dias","buenas tardes","buenas noches","que tal","como estas","casa","coche","perro","gato","hijo","hija","marido","mujer","novio","novia","amigo","amiga","quiero","necesito","me hace falta","tengo","tienes","vale","ok","si","no","por favor","ayuda","duda","cuanto vale","cuanto cuesta","donde estas","donde esta","abierto","cerrado","horario","telefono","direccion","cuando","porque","para que","jajaja","jeje","prueba","test","asdf","123","xxx"];
const PRODUCTOS_COMUNES = ["Paracetamol","Ibuprofeno","Aspirina","Omeprazol","Amoxicilina","Azitromicina","Loratadina","Cetirizina","Ebastina","Ventolin","Salbutamol","Synalar","Betadine","Cristalmina","Apiretal","Dalsy","Nolotil","Enantyum","Voltaren","Diclofenaco","Frenadol","Couldina","Bisolvon","Mucosan","Strepsils","Angileptol","Tantum Verde","Flogoprofen","Reflex","Radio Salil","Thrombocid","Hirudoid","Bepanthol","Positon","Clotrimazol","Canesten","Gine-Canesten","Monurol","Fosfomicina","Augmentine","Clamoxyl","Dianben","Metformina","Simvastatina","Atorvastatina","Enalapril","Losartan","Amlodipino","Bisoprolol","Sintrom","Adiro","Clopidogrel","Lorazepam","Diazepam","Orfidal","Lexatin","Trankimazin","Melatonina","Valeriana","Lactulosa","Duphalac","Fortasec","Loperamida","Primperan","Motilium","Almax","Rennie","Gaviscon","Buscapina","Espidifen","Termalgin","Gelocatil","Algidol","Osteo Bi-Flex","Colágeno","Magnesio","Vitamina D","Vitamina C","Hierro","Ácido fólico","Probiótico","Suero oral","Tiritas","Gasas","Alcohol 96","Agua oxigenada","Termómetro","Test de embarazo","Preservativos","Pañales","Toallitas","Leche de fórmula","Crema solar","After sun","Repelente de mosquitos","Fenistil","Polaramine","Urbason","Prednisona","Dexametasona","Colirio","Lágrimas artificiales","Otix","Otocerum","Nasonex","Rhinomer","Sinomarin","Vicks Vaporub"];
function distanciaLetras(a: string, b: string): number {
  const filas = a.length + 1;
  const columnas = b.length + 1;
  const tabla: number[][] = Array.from({ length: filas }, () => Array(columnas).fill(0));
  for (let i = 0; i < filas; i++) tabla[i][0] = i;
  for (let j = 0; j < columnas; j++) tabla[0][j] = j;
  for (let i = 1; i < filas; i++) {
    for (let j = 1; j < columnas; j++) {
      const coste = a[i - 1] === b[j - 1] ? 0 : 1;
      tabla[i][j] = Math.min(tabla[i - 1][j] + 1, tabla[i][j - 1] + 1, tabla[i - 1][j - 1] + coste);
    }
  }
  return tabla[a.length][b.length];
}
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
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);
  const [enviadasA, setEnviadasA] = useState<string[]>([]);
  const [paraMi, setParaMi] = useState<string[]>([]);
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
  const [cuadroAnotacionesAbierto, setCuadroAnotacionesAbierto] = useState(false);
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
  const [mostrarRespuestas, setMostrarRespuestas] = useState(true);
  const [llamadaPendiente, setLlamadaPendiente] = useState<string[] | null>(null);
  const [resultadosLlamada, setResultadosLlamada] = useState<{ [key: string]: string }>({});
  const [busquedasGuardadas, setBusquedasGuardadas] = useState<string[]>([]);
  const cerrarRealizadas = () => { setMostrarMisConsultasLlamadas(false); setMostrarMisConsultasEscribir(false); };
  const cerrarFiltros = () => { setMostrarBuscador(false); setMostrarBuscadorRespuestas(false); };
  useEffect(() => { try { setUrlActual(window.location.href); document.title = "Farmacerca24h"; const standalone = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true; setEsAccesoDirecto(standalone); const conv = localStorage.getItem("farmacerca_conversacion"); if (conv) { const datos = JSON.parse(conv); if ((datos.productos && datos.productos.length > 0) || datos.localidad) { setConversacionGuardada(datos); setMostrarRecuperar(true); } } const bloqueado = localStorage.getItem("farmacerca_cliente_bloqueado"); if (bloqueado === "1") setClienteBloqueado(true); } catch (e) {} }, []);
  useEffect(() => { try { if (productos.length > 0 || localidad) localStorage.setItem("farmacerca_conversacion", JSON.stringify({ localidad, busquedaCiudad, distrito, productos, anotacionesFinalizadas, enviadasA })); } catch (e) {} }, [localidad, busquedaCiudad, distrito, productos, anotacionesFinalizadas, enviadasA]);
  const recuperarConversacion = () => { if (!conversacionGuardada) return; setLocalidad(conversacionGuardada.localidad || ""); setBusquedaCiudad(conversacionGuardada.busquedaCiudad || conversacionGuardada.localidad || ""); setDistrito(conversacionGuardada.distrito || ""); setProductos(conversacionGuardada.productos || []); setAnotacionesFinalizadas(!!conversacionGuardada.anotacionesFinalizadas); setEnviadasA(conversacionGuardada.enviadasA || []); setMostrarRecuperar(false); };
  const empezarDeNuevo = () => { try { localStorage.removeItem("farmacerca_conversacion"); } catch (e) {} setMostrarRecuperar(false); setConversacionGuardada(null); };
  useEffect(() => { try { localStorage.removeItem("farmacerca_productos"); const b = localStorage.getItem("farmacerca_busquedas"); if (b) setBusquedasGuardadas(JSON.parse(b)); const r = localStorage.getItem("farmacerca_llamadas"); if (r) setResultadosLlamada(JSON.parse(r)); const p = localStorage.getItem("farmacerca_llamada_pendiente"); if (p) setLlamadaPendiente(JSON.parse(p)); const nc = localStorage.getItem("farmacerca_no_consultables_" + getAhoraMadrid().fecha); if (nc) setNoConsultables(JSON.parse(nc)); const rf = localStorage.getItem("farmacerca_respuestas_farmacia"); if (rf) setRespuestasFarmacia(JSON.parse(rf)); } catch (e) {} }, []);
  useEffect(() => {
    const mostrarAlVolver = () => { try { const p = localStorage.getItem("farmacerca_llamada_pendiente"); if (p) setLlamadaPendiente(JSON.parse(p)); } catch (e) {} };
    const alCambiarVisibilidad = () => { if (document.visibilityState === "visible") mostrarAlVolver(); };
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    window.addEventListener("focus", mostrarAlVolver);
    window.addEventListener("pageshow", mostrarAlVolver);
    return () => { document.removeEventListener("visibilitychange", alCambiarVisibilidad); window.removeEventListener("focus", mostrarAlVolver); window.removeEventListener("pageshow", mostrarAlVolver); };
  }, []);
  const guardarLlamadaPendiente = (f: string[]) => { try { localStorage.setItem("farmacerca_llamada_pendiente", JSON.stringify(f)); } catch (e) {} };
  const terminarLlamadaPendiente = (resultado: string) => { if (!llamadaPendiente) return; setResultadosLlamada({ ...resultadosLlamada, [llamadaPendiente[4]]: resultado }); try { localStorage.removeItem("farmacerca_llamada_pendiente"); } catch (e) {} setLlamadaPendiente(null); };
  useEffect(() => { try { localStorage.setItem("farmacerca_busquedas", JSON.stringify(busquedasGuardadas)); } catch (e) {} }, [busquedasGuardadas]);
  useEffect(() => { try { localStorage.setItem("farmacerca_llamadas", JSON.stringify(resultadosLlamada)); } catch (e) {} }, [resultadosLlamada]);
  useEffect(() => { try { localStorage.setItem("farmacerca_no_consultables_" + getAhoraMadrid().fecha, JSON.stringify(noConsultables)); } catch (e) {} }, [noConsultables]);
  useEffect(() => { try { localStorage.setItem("farmacerca_respuestas_farmacia", JSON.stringify(respuestasFarmacia)); } catch (e) {} }, [respuestasFarmacia]);
  useEffect(() => { setPaginaFarmacia(0); setPaginaConsulta(0); }, [localidad, distrito]);
  useEffect(() => { setPaginaFarmacia(0); }, [busquedaFarmacia]);
  useEffect(() => { setPaginaConsulta(0); }, [busquedaConsulta]);
  useEffect(() => { setDistrito(""); setErrorDistrito(false); }, [localidad]);
  useEffect(() => {
    const cerrarAlSubirBajar = () => {
      if (ignorandoScrollRef.current) return;
      if (escribiendoEnBuscadorRef.current) return;
      if (posicionScrollRef.current === null) posicionScrollRef.current = window.scrollY;
      if (Math.abs(window.scrollY - posicionScrollRef.current) < 700) return;
      posicionScrollRef.current = window.scrollY;
      setMostrarLista(false);
      setMostrarSugerencias(false);
      setMostrarSugerenciasProducto(false);
      setMostrarMisConsultasLlamadas(false);
      setMostrarMisConsultasEscribir(false);
      setListasCerradas(true);
    };
    window.addEventListener("scroll", cerrarAlSubirBajar, { passive: true });
    return () => window.removeEventListener("scroll", cerrarAlSubirBajar);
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
  const normalizar = (s: string) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ");
  const farmaciasLista: string[][] = farmaciasDb.map((f) => [f.titular || "Farmacia", f.localidad, `${f.direccion}${f.codigo_postal ? ` - ${f.codigo_postal}` : ""}`, f.service_status !== "STANDARD" ? f.horario_habitual : "", f.pharmacy_key, f.sector || ""]);
  const guardiasLista: string[][] = guardiasReales.map((g) => {
    const encontrada = farmaciasDb.find((f) => f.localidad === g.localidad && f.direccion && g.direccion && (normalizar(g.direccion).includes(normalizar(f.direccion)) || normalizar(f.direccion).includes(normalizar(g.direccion))));
    const nombre = g.titular || encontrada?.titular || (g.tipo_guardia === "24H" ? "Farmacia de Guardia 24H" : "Farmacia Horario Ampliado");
    return [nombre, g.localidad, g.direccion, g.horario, `guardia-${g.id}`, g.sector || encontrada?.sector || ""];
  });
  const listaActiva = modoSoloGuardia ? guardiasLista : farmaciasLista;
  const localidades = Array.from(new Set([...farmaciasLista.map((f) => f[1]), ...guardiasLista.map((g) => g[1])])).sort();
  const horario = [diurno ? "Diurno" : "", guardia ? "De guardia" : "", festivo ? "Festivo" : ""].filter(Boolean).join(", ") || "Diurno";
  const filtradasCiudad = listaActiva.filter((f) => !localidad || f[1] === localidad);
  const distritosDeLaCiudad = Array.from(new Set(farmaciasLista.filter((f) => f[1] === localidad).map((f) => f[5]).filter(Boolean))).sort();
  const distritos = distritosDeLaCiudad.length > 0 ? distritosDeLaCiudad : Array.from(new Set(filtradasCiudad.map((f) => f[5]).filter(Boolean))).sort();
  const esMalaga = localidad === "Málaga";
  const esCiudadGrande = !!localidad && distritos.length > 1 && (esMalaga || filtradasCiudad.length >= 20);
  const filtradas = filtradasCiudad.filter((f) => !distrito || distrito === "Todos los distritos" || f[5] === distrito);
  const tres = filtradas;
  const ciudadYaElegida = localidad !== "" && busquedaCiudad === localidad;
  const sugerencias = ciudadYaElegida ? localidades : busquedaCiudad.trim() === "" ? localidades : localidades.filter((l) => normalizar(l).startsWith(normalizar(busquedaCiudad)));
  const ordenarFarmacias = (lista: string[][]) => [...lista].sort((a, b) => localidad === "Málaga" ? (a[5] || "").localeCompare(b[5] || "") || a[0].localeCompare(b[0]) : a[0].localeCompare(b[0]));
  const farmaciasDistrito = ordenarFarmacias(filtradas);
  const farmaciasFiltradasBusqueda = ordenarFarmacias(filtradas.filter((f) => !busquedaFarmacia.trim() || normalizar(f[0] + " " + f[2] + " " + f[1] + " " + (f[5] || "")).includes(normalizar(busquedaFarmacia))));
  const consultasDistrito = filtradas;
  const consultasFiltradas = filtradas.filter((f) => !busquedaConsulta.trim() || normalizar(f[0] + " " + f[2] + " " + f[1] + " " + (f[5] || "") + " " + productos.join(" ")).includes(normalizar(busquedaConsulta)));
  const paginaFarmaciaSegura = farmaciasFiltradasBusqueda.length === 0 ? 0 : Math.min(Math.max(paginaFarmacia, 0), farmaciasFiltradasBusqueda.length - 1);
  const paginaConsultaSegura = consultasFiltradas.length === 0 ? 0 : Math.min(Math.max(paginaConsulta, 0), consultasFiltradas.length - 1);
  const progresoFarmacia = farmaciasFiltradasBusqueda.length <= 1 ? 0 : paginaFarmaciaSegura / (farmaciasFiltradasBusqueda.length - 1);
  const progresoConsulta = consultasFiltradas.length <= 1 ? 0 : paginaConsultaSegura / (consultasFiltradas.length - 1);
  const listaAutomaticaFarmacia = !listasCerradas && busquedaFarmacia.trim().length >= 1 ? farmaciasDistrito.filter((f) => normalizar(f[0] + " " + f[2] + " " + (f[5] || "")).includes(normalizar(busquedaFarmacia))).slice(0, 20) : [];
  const listaAutomaticaConsulta = !listasCerradas && busquedaConsulta.trim().length >= 1 ? consultasDistrito.filter((f) => normalizar(f[0] + " " + f[2] + " " + (f[5] || "") + " " + productos.join(" ")).includes(normalizar(busquedaConsulta))).slice(0, 20) : [];
  const sugerenciasProducto = (() => {
    const escrito = normalizar(texto);
    if (escrito.length < 2) return [];
    const puntuados = PRODUCTOS_COMUNES.map((p) => {
      const nombre = normalizar(p);
      let puntos = 99;
      if (nombre.startsWith(escrito)) puntos = 0;
      else if (nombre.includes(escrito)) puntos = 1;
      else {
        const distancia = distanciaLetras(escrito, nombre);
        const distanciaInicio = distanciaLetras(escrito, nombre.slice(0, escrito.length));
        if (distancia <= 2) puntos = 2 + distancia;
        else if (escrito.length >= 4 && distanciaInicio <= 1) puntos = 5;
      }
      return { p, puntos };
    }).filter((x) => x.puntos < 99 && normalizar(x.p) !== escrito).sort((a, b) => a.puntos - b.puntos);
    return puntuados.slice(0, 6).map((x) => x.p);
  })();
  const corregirProducto = (txt: string) => {
    const escrito = normalizar(txt);
    const exacto = PRODUCTOS_COMUNES.find((p) => normalizar(p) === escrito);
    if (exacto) return exacto;
    let mejor = "";
    let mejorDistancia = 99;
    PRODUCTOS_COMUNES.forEach((p) => {
      const distancia = distanciaLetras(escrito, normalizar(p));
      if (distancia < mejorDistancia) { mejorDistancia = distancia; mejor = p; }
    });
    return mejorDistancia <= 2 ? mejor : txt;
  };
  const cambiarBusquedaFarmacia = (v: string) => { cerrarRealizadas(); setBusquedaFarmacia(v); setPaginaFarmacia(0); setListasCerradas(false); };
  const cambiarBusquedaConsulta = (v: string) => { cerrarRealizadas(); setBusquedaConsulta(v); setPaginaConsulta(0); setListasCerradas(false); };
  const elegirCiudad = (ciudad: string) => { setLocalidad(ciudad); setBusquedaCiudad(ciudad); setMostrarSugerencias(false); setErrorCiudad(false); setErrorDistrito(false); setEnviadasA([]); setTerminado(false); setSeleccionadas([]); setMostrarLista(true); posicionScrollRef.current = window.scrollY; };
  const subirA = (elemento: HTMLElement | null) => {
    ignorandoScrollRef.current = true;
    setTimeout(() => { elemento?.scrollIntoView({ behavior: "smooth", block: "center" }); }, 50);
    setTimeout(() => { ignorandoScrollRef.current = false; posicionScrollRef.current = window.scrollY; }, 1200);
  };
  const pedirCiudad = () => {
    if (!localidad) {
      setErrorCiudad(true);
      setMostrarSugerencias(true);
      subirA(ciudadRef.current);
      return false;
    }
    setErrorCiudad(false);
    if (esMalaga && distritos.length > 1 && !distrito) {
      setErrorDistrito(true);
      subirA(distritoRef.current);
      return false;
    }
    setErrorDistrito(false);
    return true;
  };
  const usarMiUbicacion = () => {
    setMostrarAvisoUbicacion(false);
    if (!navigator.geolocation) { setMensajeUbicacion("Este móvil no permite usar la ubicación. Elige tu ciudad o pedanía a mano."); return; }
    setBuscandoUbicacion(true);
    setMensajeUbicacion("");
    navigator.geolocation.getCurrentPosition(async (posicion) => {
      try {
        const respuesta = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${posicion.coords.latitude}&lon=${posicion.coords.longitude}&zoom=10&accept-language=es`);
        const datos = await respuesta.json();
        const direccion = datos.address || {};
        const nombres = [direccion.city, direccion.town, direccion.village, direccion.municipality, direccion.suburb, direccion.hamlet].filter(Boolean) as string[];
        const encontrada = localidades.find((l) => nombres.some((n) => normalizar(l) === normalizar(n) || normalizar(l).includes(normalizar(n)) || normalizar(n).includes(normalizar(l))));
        if (encontrada) { elegirCiudad(encontrada); setMensajeUbicacion(`📍 Estás en ${encontrada}. Ya te hemos puesto esa ciudad.`); }
        else setMensajeUbicacion(nombres[0] ? `📍 Estás en ${nombres[0]}, pero no está en nuestra lista. Elige tu ciudad o pedanía a mano.` : "No hemos podido saber tu ciudad. Elige tu ciudad o pedanía a mano.");
      } catch (e) { setMensajeUbicacion("No hemos podido saber tu ciudad. Elige tu ciudad o pedanía a mano."); }
      setBuscandoUbicacion(false);
    }, () => { setBuscandoUbicacion(false); setMensajeUbicacion("No has dado permiso de ubicación. No pasa nada, elige tu ciudad o pedanía a mano."); }, { timeout: 10000 });
  };
  const guardarBusqueda = () => { const q = busquedaFarmacia.trim(); if (!q) return; if (!busquedasGuardadas.some((b) => normalizar(b) === normalizar(q))) setBusquedasGuardadas([q, ...busquedasGuardadas].slice(0, 20)); };
  const esProductoValido = (txt: string) => { const n = normalizar(txt); if (n.length < 3) return false; if (PALABRAS_NO_PRODUCTO.includes(n)) return false; return true; };
  const agregarProducto = () => { if (!pedirCiudad()) return; const limpio = corregirProducto(texto.trim()); if (!limpio) { setErrorEscribirProducto(true); subirA(productoRef.current); return; } if (productos.some((p) => normalizar(p) === normalizar(limpio))) { setErrorProducto("Ese producto ya lo has puesto, no se repite."); setTimeout(() => setErrorProducto(""), 3000); return; } if (!esProductoValido(limpio)) { setErrorProducto("Solo puedes escribir un producto de farmacia, por ejemplo: Paracetamol, Ibuprofeno, Synalar..."); setTimeout(() => setErrorProducto(""), 4000); return; } setErrorProducto(""); setErrorEscribirProducto(false); setAnotacionesFinalizadas(false); setErrorFinalizar(false); setProductos([...productos, limpio]); setTexto(""); setMostrarSugerenciasProducto(false); setTerminado(false); };
  const finalizarAnotaciones = () => { if (productos.length === 0) { setErrorEscribirProducto(true); subirA(productoRef.current); return; } setAnotacionesFinalizadas(true); setErrorFinalizar(false); setTerminado(true); };
  const nuevaConsulta = () => { setProductos([]); setTexto(""); setAnotacionesFinalizadas(false); setErrorFinalizar(false); setErrorEscribirProducto(false); setTerminado(false); subirA(productoRef.current); setTimeout(() => productoRef.current?.focus(), 600); };
  const yaConsultadoNo = (f: string[]) => { const bloqueados = noConsultables[f[4]] || []; return productos.length > 0 && productos.every((p) => bloqueados.some((b) => normalizar(b) === normalizar(p))); };
  const consultarFarmacia = (f: string[]) => {
    if (clienteBloqueado) return;
    if (!pedirCiudad()) return;
    if (productos.length === 0) { setErrorEscribirProducto(true); subirA(productoRef.current); return; }
    if (!anotacionesFinalizadas) { setErrorFinalizar(true); subirA(finalizarRef.current); return; }
    if (yaConsultadoNo(f)) return;
    setTerminado(false);
    if (!enviadasA.includes(f[4])) setEnviadasA([...enviadasA, f[4]]);
  };
  const responderComoFarmacia = (f: string[], idx: number, respuesta: string) => {
    setRespuestas({ ...respuestas, [idx]: respuesta });
    setRespuestasFarmacia({ ...respuestasFarmacia, [f[4]]: respuesta });
    if (respuesta.includes("NO TENGO") || respuesta.includes("OTRA MARCA") || respuesta.includes("DESABASTECIMIENTO")) {
      const anteriores = noConsultables[f[4]] || [];
      const nuevos = productos.filter((p) => !anteriores.some((b) => normalizar(b) === normalizar(p)));
      setNoConsultables({ ...noConsultables, [f[4]]: [...anteriores, ...nuevos] });
    }
    setVista("cliente");
    if ((respuesta.includes("TENGO") && !respuesta.includes("NO")) || respuesta.includes("PEDIDO")) {
      setPantallaNegra({ farmacia: f, idx, tipo: respuesta.includes("PEDIDO") ? "pedido" : "stock" });
    }
  };
  const bloquearCliente = () => { setClienteBloqueado(true); try { localStorage.setItem("farmacerca_cliente_bloqueado", "1"); } catch (e) {} };
  const desbloquearCliente = () => { setClienteBloqueado(false); try { localStorage.removeItem("farmacerca_cliente_bloqueado"); } catch (e) {} };
  const textoCompartir = "Mira FarmaCerca 24h, a un mensaje de ti. Consulta si tu farmacia tiene tu producto en stock y guarda el acceso directo en tu móvil: ";
  const abrirCompartir = () => { setMostrarCompartir(true); };
  const cerrarCompartir = () => { setMostrarCompartir(false); };
  const compartirProximidad = async () => { const url = window.location.href; try { if (navigator.share) { await navigator.share({ title: "FarmaCerca 24h - A un mensaje de ti", text: textoCompartir, url }); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); } else { await navigator.clipboard.writeText(textoCompartir + url); alert("Enlace copiado. Ahora activa Bluetooth y Wi-Fi y elige un dispositivo cercano."); } } catch (e) {} };
  const compartirWhatsApp = () => { window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const compartirCorreo = () => { window.open(`mailto:?subject=${encodeURIComponent("FarmaCerca 24h")}&body=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setMostrarCompartir(false); };
  const copiarEnlace = async () => { await navigator.clipboard.writeText(window.location.href); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=16a34a&data=${encodeURIComponent(urlActual || "https://farmacerca24h.es")}`;
  const rojoCiudad = errorCiudad && !localidad;
  const rojoDistrito = errorDistrito && esMalaga && !distrito;
  const rojoProducto = errorEscribirProducto && productos.length === 0;
  const estiloCaja: React.CSSProperties = { background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 12, padding: "14px 6px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer", textAlign: "center" };
  const coloresFilo = ["#00bfa6", "#16a34a", "#0ea5e9", "#0f766e", "#22c55e", "#0369a1", "#14b8a6", "#15803d"];
  const colorFilo = (pagina: number) => coloresFilo[pagina % coloresFilo.length];
  const numeroConsulta = (idx: number) => `#${1024 - idx}`;
  const emailDeFarmacia = (nombre: string) => { const base = normalizar(nombre).replace("farmacia", "").trim().split(" ")[0] || "farmacia"; return `${base}@farmacerca.es`; };
  const distanciaDeFarmacia = (idx: number) => { const lista = ["0,4 Km", "1,1 Km", "2,6 Km"]; return lista[idx % lista.length]; };
  const estadoDeFarmacia = (f: string[]) => { if (modoSoloGuardia) return { texto: `Guardia - ${f[3] || "Hasta 9:00"}`, color: "#16a34a" }; if (festivo) return { texto: "Guardia - Hasta 9:00", color: "#16a34a" }; if (diurno) return { texto: `Abierta - ${f[3] || "8:00 - 21:30"}`, color: "#16a34a" }; return { texto: "Cerrada", color: "#ef4444" }; };
  const hace = (idx: number) => ["Hace 12 min", "Hace 1h", "Hace 2h"][idx % 3];
  const direccionLimpia = (f: string[]) => { if (!f[5]) return f[2]; if (normalizar(f[2]).includes(normalizar(f[5]))) return f[2]; return `${f[2]} - ${f[5]}`; };
  const infoDistrito = (f: string[]) => f[5] ? `📍 Distrito: ${f[5]}` : "";
  const simboloFiltrar = (abierto: boolean, alPulsar: () => void) => (
    <button aria-label="Filtrar" title="Filtrar" onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) return; posicionScrollRef.current = window.scrollY; alPulsar(); }} style={{ position: "absolute", top: 8, right: 8, zIndex: 5, background: abierto ? "#00bfa6" : "#f0fdfa", color: abierto ? "#fff" : "#0f766e", border: "1.5px solid #00bfa6", borderRadius: 6, height: 36, padding: "0 10px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, cursor: "pointer", fontWeight: "bold", fontSize: 13 }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill={abierto ? "#fff" : "#0f766e"}><path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"/></svg>
      Filtrar
    </button>
  );
  const simboloMisConsultas = (abierto: boolean, alPulsar: () => void, titulo: string, filtrarVisible: boolean) => (
    <button aria-label={titulo} title={titulo} onClick={(e) => { e.stopPropagation(); posicionScrollRef.current = window.scrollY; alPulsar(); }} style={{ position: "absolute", top: 8, right: filtrarVisible ? 100 : 8, transition: "right 0.6s ease", zIndex: 5, background: abierto ? "#00bfa6" : "#f0fdfa", color: abierto ? "#fff" : "#0f766e", border: "1.5px solid #00bfa6", borderRadius: 6, height: 36, padding: "0 8px", display: "flex", alignItems: "center", justifyContent: "center", gap: 5, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={abierto ? "#fff" : "#0f766e"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>
      Recientes
    </button>
  );
  const irAPagina = (pagina: number, total: number, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => {
    const destino = Math.min(Math.max(pagina, 0), Math.max(total - 1, 0));
    setPagina(destino);
    deslizamientosRef.current[tipo] += 1;
    if (deslizamientosRef.current[tipo] >= 5) {
      if (tipo === "farmacia") setManoFarmacia(false);
      else setManoConsulta(false);
    }
  };
  const empezarDeslizar = (x: number, tipo: "farmacia" | "consulta") => { inicioDeslizarRef.current[tipo] = x; };
  const terminarDeslizar = (x: number, pagina: number, total: number, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => {
    const inicio = inicioDeslizarRef.current[tipo];
    inicioDeslizarRef.current[tipo] = null;
    if (inicio === null) return;
    const distancia = inicio - x;
    if (distancia > 40) irAPagina(pagina + 1, total, setPagina, tipo);
    else if (distancia < -40) irAPagina(pagina - 1, total, setPagina, tipo);
  };
  const renderBarraDesplazamiento = (progreso: number, total: number, pagina: number, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => {
    if (total <= 1) return null;
    const anchoIndicador = Math.max(14, 100 / total);
    const izquierda = progreso * (100 - anchoIndicador);
    const moverBarra = (e: React.PointerEvent<HTMLDivElement>) => {
      const inicio = inicioBarraRef.current[tipo];
      if (!inicio) return;
      const pasos = Math.round((e.clientX - inicio.x) / 90);
      irAPagina(inicio.pagina + pasos, total, setPagina, tipo);
    };
    return (
      <div aria-label="Barra de desplazamiento" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); inicioBarraRef.current[tipo] = { x: e.clientX, pagina }; }} onPointerMove={(e) => { if (e.buttons > 0) moverBarra(e); }} onPointerUp={() => { inicioBarraRef.current[tipo] = null; }} onPointerCancel={() => { inicioBarraRef.current[tipo] = null; }} style={{ position: "relative", height: 36, margin: "2px 2px 0", cursor: "grab", touchAction: "none" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 15, height: 6, borderRadius: 999, background: "#e5e7eb" }} />
        <div style={{ position: "absolute", left: `${izquierda}%`, top: 13, width: `${anchoIndicador}%`, height: 10, borderRadius: 999, background: "#00bfa6", transition: "left 1.1s ease" }} />
      </div>
    );
  };
  const renderDistrito = () => esCiudadGrande ? (
    <div ref={distritoRef} style={{ display: "flex", alignItems: "center", gap: 5, border: rojoDistrito ? "2px solid #dc2626" : "1.5px solid #00bfa6", borderRadius: 999, padding: "2px 10px", background: rojoDistrito ? "#fee2e2" : "#f0fdfa", margin: "8px 0 0", width: "fit-content", maxWidth: "82%", boxSizing: "border-box" }}>
      <span style={{ fontSize: 13 }}>📍</span>
      <select value={distrito} onChange={(e) => { cerrarRealizadas(); cerrarFiltros(); setDistrito(e.target.value); setErrorDistrito(false); setMostrarLista(true); posicionScrollRef.current = window.scrollY; }} onFocus={() => { cerrarRealizadas(); cerrarFiltros(); }} style={{ minWidth: 0, maxWidth: "100%", padding: "6px 0", border: "none", background: "transparent", outline: "none", fontSize: 13, fontWeight: "bold", color: rojoDistrito ? "#991b1b" : "#0f766e" }}>
        <option value="" disabled>Elige tu distrito</option>
        <option value="Todos los distritos">Todos los distritos</option>
        {distritos.map((d) => (<option key={d} value={d}>{d} ({farmaciasLista.filter((f) => f[1] === localidad && f[5] === d).length})</option>))}
      </select>
    </div>
  ) : null;
  const renderBuscador = (valor: string, cambiar: (v: string) => void, alBuscar: () => void, listaAutomatica: string[][], alElegir: (f: string[]) => void) => (
    <div style={{ position: "relative", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, border: "1.5px solid #d1d5db", borderRadius: 10, padding: "4px 4px 4px 10px", background: "#f9fafb", margin: "8px -2px 0", width: "calc(100% + 4px)", boxSizing: "border-box" }}>
        <span style={{ fontSize: 16 }}>🔍</span>
        <div style={{ position: "relative", flex: 1, minWidth: 0, overflow: "hidden" }}>
          {!valor && (
            <div style={{ position: "absolute", left: 0, right: 0, top: "50%", transform: "translateY(-50%)", overflow: "hidden", pointerEvents: "none" }}>
              <span className="letras-moviendose" style={{ display: "inline-block", whiteSpace: "nowrap", fontSize: 13, color: "#9ca3af" }}>Nombre o dirección de las farmacias</span>
            </div>
          )}
          <input value={valor} onChange={(e) => cambiar(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { if (!pedirCiudad()) return; alBuscar(); setListasCerradas(true); } }} onFocus={() => { cerrarRealizadas(); escribiendoEnBuscadorRef.current = true; setListasCerradas(false); if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} onBlur={() => { setTimeout(() => { escribiendoEnBuscadorRef.current = false; posicionScrollRef.current = window.scrollY; }, 400); }} style={{ width: "100%", padding: "9px 0", border: "none", background: "transparent", outline: "none", fontSize: 13, color: "#111", textAlign: "left", boxSizing: "border-box" }} />
        </div>
        {valor && <button onClick={() => cambiar("")} style={{ background: "none", border: "none", fontSize: 13, cursor: "pointer", padding: "4px 2px" }}>❌</button>}
        <button onClick={() => { if (!pedirCiudad()) return; alBuscar(); setListasCerradas(true); }} style={{ background: "#00bfa6", color: "#fff", border: "none", padding: "10px 14px", borderRadius: 8, fontWeight: "bold", fontSize: 14 }}>Buscar</button>
      </div>
      {listaAutomatica.length > 0 && (
        <div style={{ position: "relative", background: "#fff", border: "1.5px solid #00bfa6", borderTop: "none", borderRadius: "0 0 10px 10px", zIndex: 30, overflowY: "auto", maxHeight: 220, boxShadow: "0 6px 14px rgba(0,0,0,0.12)", margin: "0 -2px", width: "calc(100% + 4px)", boxSizing: "border-box" }}>
          {busquedasGuardadas.filter((b) => normalizar(b).includes(normalizar(valor))).slice(0, 2).map((b) => (
            <div key={"guardada-" + b} onClick={() => cambiar(b)} style={{ padding: "10px 12px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 13, color: "#0f766e" }}>🕐 {b}</div>
          ))}
          {listaAutomatica.map((f) => (
            <div key={f[4]} onClick={() => alElegir(f)} style={{ padding: "10px 12px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 13 }}>
              <b style={{ display: "block" }}>{f[0]}</b>
              <span style={{ color: "#666", fontSize: 12 }}>{direccionLimpia(f)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
  const renderFarmacia = (f: string[], idx: number) => { const est = estadoDeFarmacia(f); return (
    <div style={{ padding: "10px 4px 4px", display: "flex", gap: 10, alignItems: "stretch" }}>
      <div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <b style={{ fontSize: 15, display: "block", lineHeight: 1.3 }}>{f[0]} <span style={{ fontWeight: "normal", fontSize: 13 }}>{distanciaDeFarmacia(idx)}</span></b>
        <span style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}><span style={{ width: 9, height: 9, minWidth: 9, background: est.color, borderRadius: "50%", display: "inline-block" }}></span>{est.texto}</span>
        <span style={{ fontSize: 12, color: "#666", display: "block", lineHeight: 1.3, marginTop: 3 }}>{direccionLimpia(f)}</span>
        <span style={{ fontSize: 13, display: "flex", gap: 6, alignItems: "center", marginTop: 7 }}>
          <a href={`mailto:${emailDeFarmacia(f[0])}?subject=${encodeURIComponent("Consulta FarmaCerca 24h - " + f[0])}`} onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) e.preventDefault(); }} style={{ color: "#0f766e", textDecoration: "none", fontWeight: "bold" }}>✉️ Email</a>
          <span style={{ color: "#999" }}>|</span>
          <a href={`https://www.google.com/search?q=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]} ${f[1]}`)}`} target="_blank" rel="noreferrer" onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) e.preventDefault(); }} style={{ color: "#0f766e", textDecoration: "none", fontWeight: "bold" }}>🌐 Web</a>
        </span>
        {resultadosLlamada[f[4]] && <span style={{ fontSize: 12, fontWeight: "bold", color: resultadosLlamada[f[4]].includes("NO") ? "#dc2626" : "#16a34a", display: "block", marginTop: 4 }}>📞 Llamada: {resultadosLlamada[f[4]]}</span>}
      </div>
      <div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", gap: 7, justifyContent: "center" }}>
        <a href={`tel:${TELEFONO_PRUEBA}`} onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) { e.preventDefault(); return; } guardarLlamadaPendiente(f); }} style={{ background: "#00bfa6", color: "#fff", border: "2px solid #00bfa6", padding: "12px 6px", borderRadius: 10, fontSize: 15, fontWeight: "bold", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxSizing: "border-box" }}>📞 Llamar</a>
        <button onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) return; window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]} ${f[1]}`)}`, "_blank"); }} style={{ background: "transparent", color: "#000", border: "2px solid #0369a1", padding: "12px 6px", borderRadius: 10, fontSize: 15, fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxSizing: "border-box", cursor: "pointer", width: "100%" }}>📍 Cómo llegar</button>
      </div>
    </div>
  ); };
  const renderConsulta = (f: string[], idx: number) => { const yaEnviada = enviadasA.includes(f[4]); const resp = respuestasFarmacia[f[4]] || respuestas[idx]; const icono = resp?.includes("PEDIDO") ? "✏️" : resp?.includes("OTRA MARCA") ? "👁️" : resp?.includes("DESABASTECIMIENTO") ? "⚠️" : resp?.includes("NO") ? "❌" : resp ? "✅" : ""; const bloqueado = yaConsultadoNo(f); const disponible = resp?.includes("TENGO") && !resp?.includes("NO"); const esPedido = resp?.includes("PEDIDO"); return (
    <div style={{ padding: "10px 4px 4px" }}>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "flex-start" }}>
          <span style={{ fontSize: 12, lineHeight: "18px", textDecoration: "underline" }}>Consulta {numeroConsulta(idx)}</span>
          <b style={{ fontSize: 15, display: "block", lineHeight: 1.3, marginTop: 3 }}>{f[0]}</b>
          <span style={{ fontSize: 12, color: "#666", display: "block", lineHeight: 1.3, marginTop: 3 }}>{direccionLimpia(f)}</span>
          <span style={{ fontSize: 11, color: "#666", display: "block", marginTop: 4 }}>{hace(idx)}</span>
        </div>
        <div style={{ width: 1, minWidth: 1, background: "#d1d5db", alignSelf: "stretch" }} />
        <div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "flex-start" }}>
          <b style={{ fontSize: 12, lineHeight: "18px", display: "block" }}>Productos anotados</b>
          {productos.length === 0 ? <span style={{ fontSize: 12, color: "#666", display: "block", marginTop: 4 }}>Escribe un producto arriba</span> : productos.map((p, i) => (<span key={i} style={{ fontSize: 13, display: "block", marginTop: 4 }}><b>{i + 1}.</b> {p} {icono}</span>))}
          {!resp && productos.length > 0 && <span style={{ fontSize: 12, color: "#666", display: "block", marginTop: 6 }}>Esperando respuesta…</span>}
          {resp?.includes("OTRA MARCA") && <span style={{ fontSize: 12, color: "#666", display: "block", marginTop: 6 }}>👁️ No trabajamos con esa marca, pero le ofrecemos otra.</span>}
          {resp?.includes("DESABASTECIMIENTO") && <span style={{ fontSize: 12, color: "#92400e", display: "block", marginTop: 6 }}>⚠️ Problemas de desabastecimiento</span>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 10, width: "100%" }}>
        <div style={{ flex: "1 1 50%", display: "flex", justifyContent: "center" }}>
          <button onClick={() => { if (!pedirCiudad()) return; window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]}`)}`, "_blank"); }} style={{ width: "85%", background: "#b3e0ff", color: "#0369a1", border: "none", padding: "11px 2px", borderRadius: 10, fontWeight: "bold", fontSize: 13, whiteSpace: "nowrap" }}>Cómo llegar</button>
        </div>
        <div style={{ flex: "1 1 50%", display: "flex", justifyContent: "center" }}>
          <button disabled={bloqueado} onClick={() => consultarFarmacia(f)} style={{ width: "85%", background: bloqueado ? "#d1d5db" : yaEnviada ? "#999" : "#00bfa6", color: bloqueado ? "#666" : "#fff", border: "none", padding: "11px 2px", borderRadius: 10, fontWeight: "bold", fontSize: 13, whiteSpace: "nowrap" }}>{bloqueado ? "Ya consultado" : yaEnviada ? "✅ Consultado" : "Consultar"}</button>
        </div>
      </div>
      {bloqueado && <p style={{ background: "#fee2e2", border: "1px solid #ef4444", color: "#991b1b", padding: 8, borderRadius: 8, fontSize: 12, fontWeight: "bold", textAlign: "center", margin: "10px 0 0" }}>Has consultado ya a esta farmacia. Para más información llame a la farmacia en Llamar a farmacias.</p>}
      {disponible && (
        <a href={`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(`Hola ${f[0]}, Consulta ${numeroConsulta(idx)}. Producto: ${productos.join(", ")}. Acepto y quiero recoger en tienda. ¿A qué hora puedo pasar?`)}`} target="_blank" rel="noreferrer" onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) e.preventDefault(); }} style={{ display: "block", textAlign: "center", background: "#16a34a", color: "#fff", border: "2px solid #166534", padding: "12px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 14, textDecoration: "none", marginTop: 10 }}>🛍️ Aceptar y recoger en tienda</a>
      )}
      {esPedido && (
        <a href={`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(`Hola ${f[0]}, Consulta ${numeroConsulta(idx)}. Producto: ${productos.join(", ")}. Quiero solicitar en tienda bajo pedido. ¿Cuándo estaría?`)}`} target="_blank" rel="noreferrer" onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) e.preventDefault(); }} style={{ display: "block", textAlign: "center", background: "#f59e0b", color: "#fff", border: "2px solid #b45309", padding: "12px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 14, textDecoration: "none", marginTop: 10 }}>✏️ Solicitar en tienda</a>
      )}
      {(resp || bloqueado) && (
        <button onClick={(e) => { e.stopPropagation(); nuevaConsulta(); }} style={{ width: "100%", marginTop: 8, padding: "11px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 13, cursor: "pointer", background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6" }}>✏️ Escribir una nueva consulta</button>
      )}
    </div>
  ); };
  const puntitos = (pagina: number, total: number, lista: string[][], mostrarMano: boolean, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 72, marginTop: 2 }}>
        <button aria-label="Anterior" onClick={() => irAPagina(pagina - 1, total, setPagina, tipo)} style={{ border: "none", background: "none", color: "#9ca3af", fontSize: 24, cursor: "pointer", padding: "8px 20px", lineHeight: 1 }}>‹</button>
        <span style={{ fontSize: 13, color: "#444", fontWeight: "bold", minWidth: 60, textAlign: "center" }}>{pagina + 1} de {total}</span>
        <button aria-label="Siguiente" onClick={() => irAPagina(pagina + 1, total, setPagina, tipo)} style={{ border: "none", background: "none", color: "#9ca3af", fontSize: 24, cursor: "pointer", padding: "8px 20px", lineHeight: 1 }}>›</button>
      </div>
      {total <= 12 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 5, marginTop: 4 }}>
          {lista.map((f, i) => (<span key={f[4]} style={{ width: 8, height: 8, borderRadius: "50%", background: i === pagina ? colorFilo(pagina) : "#d1d5db", display: "inline-block" }}></span>))}
        </div>
      )}
      <p style={{ fontSize: 12, color: "#0f766e", fontWeight: "bold", textAlign: "center", margin: "5px 0 0" }}>{mostrarMano && <span className="flecha-movil">👆 ↔ </span>}Desliza para ver la siguiente</p>
    </>
  );
  const estiloVentana: React.CSSProperties = { overflow: "hidden", marginTop: 8, background: "#fff", touchAction: "pan-y", userSelect: "none" };
  const estiloDeslizar = (pagina: number): React.CSSProperties => ({ display: "flex", transform: `translateX(-${pagina * 100}%)`, transition: "transform 1.1s ease", background: "#fff" });
  const estiloHoja: React.CSSProperties = { flex: "0 0 100%", minWidth: "100%", boxSizing: "border-box", background: "#fff" };
  const nombreFarmaciaPorClave = (clave: string) => farmaciasLista.find((f) => f[4] === clave)?.[0] || guardiasLista.find((f) => f[4] === clave)?.[0] || "Farmacia";
  const soloBusquedasLlamadas = mostrarMisConsultasLlamadas || (mostrarBuscador && listaAutomaticaFarmacia.length > 0);
  const soloBusquedasEscribir = mostrarMisConsultasEscribir || (mostrarBuscadorRespuestas && listaAutomaticaConsulta.length > 0);
  const botonCruz = (alQuitar: () => void) => (<button aria-label="Quitar" onClick={(e) => { e.stopPropagation(); alQuitar(); }} style={{ border: "none", background: "none", fontSize: 13, cursor: "pointer", padding: "2px 4px", marginLeft: "auto" }}>❌</button>);
  const significados = [
    { simbolo: "✅", texto: "En stock", color: "#166534", fondo: "#dcfce7" },
    { simbolo: "✏️", texto: "Bajo pedido", color: "#92400e", fondo: "#fef3c7" },
    { simbolo: "👁️", texto: "Otra marca", color: "#374151", fondo: "#f3f4f6" },
    { simbolo: "⚠️", texto: "Desabastecimiento", color: "#92400e", fondo: "#fffbeb" },
    { simbolo: "❌", texto: "Sin stock", color: "#991b1b", fondo: "#fee2e2" },
  ];
  return (
    <main style={{ maxWidth: esAccesoDirecto ? 480 : 1100, width: "100%", margin: "0 auto", padding: 12, fontFamily: "sans-serif", background: "#fff", boxSizing: "border-box", overflowX: "hidden", paddingBottom: 0 }}>
      <style>{`html,body{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}@keyframes deslizaFlecha{0%,100%{transform:translateX(-14px)}50%{transform:translateX(14px)}}.flecha-movil{display:inline-block;animation:deslizaFlecha 1.2s ease-in-out infinite}@keyframes moverLetras{0%,20%{transform:translateX(0)}80%,100%{transform:translateX(-55px)}}.letras-moviendose{animation:moverLetras 7s ease-in-out infinite alternate}.barra-gris::placeholder{color:#9ca3af;opacity:1}.deslizar::-webkit-scrollbar{display:none}`}</style>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: "100%", padding: "2px 0 6px" }}>
        <img src="/logo.png" alt="Farmacerca24h" style={{ height: "72px", width: "auto", maxWidth: "100%", display: "block" }} />
        {!esAccesoDirecto && <b style={{ fontSize: 22, color: "#0f766e" }}>Farmacerca24h</b>}
        <div style={{ display: "flex", gap: 8, width: "100%" }}>
          <button onClick={abrirCompartir} style={{ flex: 1, background: "transparent", color: "#000", border: "none", padding: "10px 2px", fontWeight: "bold", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, cursor: "pointer" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>
            Compartir
          </button>
          <button onClick={() => setMostrarDescargar(true)} style={{ flex: 1, background: "transparent", color: "#000", border: "none", padding: "10px 2px", fontWeight: "bold", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, cursor: "pointer" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/></svg>
            Descargar
          </button>
        </div>
        {compartido && <p style={{ fontSize: 12, color: "#16a34a", fontWeight: "bold", margin: 0 }}>Elige WhatsApp y mándalo.</p>}
      </div>
      <div style={{ display: "flex", gap: 8, margin: "4px 0 12px" }}>
        <button onClick={() => setVista("cliente")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "cliente" ? "#16a34a" : "#eee", color: vista === "cliente" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>👤 Soy CLIENTE</button>
        <button onClick={() => setVista("farmacia")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "farmacia" ? "#0ea5e9" : "#eee", color: vista === "farmacia" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>🏪 Soy FARMACIA (Prueba)</button>
      </div>
      {clienteBloqueado && vista === "cliente" && <p style={{ background: "#fee2e2", border: "1.5px solid #dc2626", color: "#991b1b", padding: 12, borderRadius: 10, fontWeight: "bold", textAlign: "center" }}>🚫 Has sido bloqueado. No puedes hacer consultas en Farmacerca24h.</p>}
      {vista === "cliente" && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "10px 0 6px" }}>
            <span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 16 }}>1</span>
            <b style={{ fontSize: 19 }}>Elige tu ciudad o pedanía:</b>
          </div>
          <div style={{ position: "relative", width: "100%" }}>
            <span style={{ position: "absolute", left: 12, top: 13, fontSize: 18, zIndex: 2 }}>📍</span>
            <input ref={ciudadRef} value={busquedaCiudad} onChange={(e) => { cerrarRealizadas(); cerrarFiltros(); setBusquedaCiudad(e.target.value); setMostrarSugerencias(true); if (e.target.value === "") setLocalidad(""); }} onFocus={() => { cerrarRealizadas(); cerrarFiltros(); setMostrarSugerencias(true); }} placeholder="Buscar por ciudad o pedanía" style={{ width: "100%", padding: "14px 40px 14px 40px", borderRadius: 999, border: rojoCiudad ? "2px solid #dc2626" : "2px solid #0f766e", fontSize: 16, background: rojoCiudad ? "#fee2e2" : "#fff", boxSizing: "border-box", outline: "none" }} />
            {localidad && <span style={{ position: "absolute", right: 36, top: 15, fontSize: 12, fontWeight: "bold", color: "#16a34a", background: "#dcfce7", border: "1px solid #16a34a", borderRadius: 999, padding: "3px 8px", zIndex: 2 }}>{listaActiva.filter((f) => f[1] === localidad).length} farmacias</span>}
            <button onClick={() => setMostrarSugerencias(!mostrarSugerencias)} style={{ position: "absolute", right: 14, top: 13, background: "transparent", color: "#0f766e", border: "none", fontSize: 14, fontWeight: "bold", zIndex: 3 }}>▼</button>
            {mostrarSugerencias && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: rojoCiudad ? "2px solid #dc2626" : "2px solid #0f766e", borderTop: "none", borderRadius: "0 0 12px 12px", maxHeight: 220, overflowY: "auto", zIndex: 20 }}>
                {sugerencias.length === 0 && <div style={{ padding: 12, fontSize: 14, color: "#666" }}>No hay ninguna ciudad que empiece así. Prueba con otra letra.</div>}
                {sugerencias.map((l) => (<div key={l} onClick={() => elegirCiudad(l)} style={{ padding: "12px 14px", borderBottom: "1px solid #eee", fontSize: 16, cursor: "pointer", background: localidad === l ? "#f0fdf4" : "#fff", fontWeight: localidad === l ? "bold" : "normal" }}>{l} <span style={{ color: "#16a34a", fontSize: 13 }}>({listaActiva.filter((f) => f[1] === l).length})</span></div>))}
              </div>
            )}
          </div>
          <button onClick={() => setMostrarAvisoUbicacion(true)} style={{ width: "fit-content", maxWidth: "88%", marginTop: 8, background: "#fff", color: "#000", border: "1.5px solid #0f766e", padding: "8px 12px", borderRadius: 999, fontSize: 14, display: "flex", alignItems: "center", gap: 7, cursor: "pointer", boxSizing: "border-box", textAlign: "left" }}>
            <span style={{ color: "#00bfa6", fontSize: 18, lineHeight: 1 }}>◎</span>
            <span>{buscandoUbicacion ? "Buscando tu ubicación…" : "Usar mi ubicación"} <span style={{ color: "#666", fontSize: 12 }}>(opcional)</span></span>
          </button>
          <p style={{ fontSize: 12, color: "#666", margin: "5px 4px 0" }}>Puedes consultar las farmacias sin activar tu ubicación.</p>
          {mensajeUbicacion && <p style={{ fontSize: 13, color: "#0f766e", fontWeight: "bold", margin: "6px 4px 0" }}>{mensajeUbicacion}</p>}
          {renderDistrito()}
          <div onClick={() => { if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} style={{ display: "flex", alignItems: "center", gap: 8, margin: "14px 0 6px", cursor: "pointer" }}>
            <span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 16 }}>2</span>
            <b style={{ fontSize: 19 }}>Llamar a las farmacias</b>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0369a1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 2, flexShrink: 0 }}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          </div>
          <div onClick={() => { setCuadroLlamarAbierto(true); if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} style={{ position: "relative", border: "2px solid #0f766e", borderRadius: 14, padding: "10px 10px 34px", background: "#fff", boxSizing: "border-box", height: mostrarLista ? undefined : 300, overflow: "hidden" }}>
            {simboloMisConsultas(mostrarMisConsultasLlamadas, () => { setMostrarLista(true); setMostrarBuscador(false); setMostrarMisConsultasLlamadas(!mostrarMisConsultasLlamadas); }, "Llamadas realizadas", cuadroLlamarAbierto)}
            {cuadroLlamarAbierto && simboloFiltrar(mostrarBuscador, () => { setMostrarLista(true); setMostrarMisConsultasLlamadas(false); setMostrarBuscadorRespuestas(false); setMostrarBuscador(mostrarMisConsultasLlamadas ? true : !mostrarBuscador); })}
            <button aria-label="Desplegable" onClick={(e) => { e.stopPropagation(); setCuadroLlamarAbierto(true); posicionScrollRef.current = window.scrollY; setMostrarLista(!mostrarLista); }} style={{ position: "absolute", right: 10, bottom: 6, zIndex: 6, background: "#f0fdfa", color: "#0f766e", border: "1.5px solid #00bfa6", borderRadius: 999, width: 34, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 13, fontWeight: "bold" }}>{mostrarLista ? "▲" : "▼"}</button>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingRight: 190 }}>
              <button onClick={(e) => { e.stopPropagation(); setCuadroLlamarAbierto(true); if (!pedirCiudad()) return; posicionScrollRef.current = window.scrollY; setMostrarLista(!mostrarLista); }} style={{ background: "none", border: "none", display: "flex", alignItems: "center", gap: 8, textAlign: "left", cursor: "pointer", padding: "2px 0" }}>
                <span style={{ color: "#00bfa6", fontSize: 20, fontWeight: "bold" }}>☰</span>
                <span style={{ fontSize: 17, fontWeight: "bold" }}>Lista telefónica</span>
              </button>
            </div>
            {mostrarLista && localidad && farmaciasFiltradasBusqueda.length > 0 && <p style={{ fontSize: 13, fontWeight: "bold", color: "#0f766e", margin: "6px 0 0" }}>Farmacia {paginaFarmaciaSegura + 1}</p>}
            {mostrarLista && (
              <>
                {mostrarMisConsultasLlamadas && (
                  <div style={{ background: "#f0fdfa", border: "1.5px solid #00bfa6", borderRadius: 10, padding: "8px 10px", marginTop: 8 }}>
                    <b style={{ fontSize: 13, display: "block" }}>Llamadas realizadas</b>
                    {Object.keys(resultadosLlamada).length === 0 && busquedasGuardadas.length === 0 && <span style={{ fontSize: 12, color: "#666", display: "block", marginTop: 4 }}>Todavía no tienes llamadas realizadas.</span>}
                    {Object.entries(resultadosLlamada).map(([clave, resultado]) => (
                      <span key={clave} style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>📞 {nombreFarmaciaPorClave(clave)}: <b>{resultado}</b>{botonCruz(() => { const copia = { ...resultadosLlamada }; delete copia[clave]; setResultadosLlamada(copia); })}</span>
                    ))}
                    {busquedasGuardadas.map((b) => (
                      <span key={b} style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4, marginTop: 4, color: "#0f766e" }}><span onClick={() => { setMostrarMisConsultasLlamadas(false); setMostrarBuscador(true); cambiarBusquedaFarmacia(b); }} style={{ cursor: "pointer" }}>🕐 {b}</span>{botonCruz(() => setBusquedasGuardadas(busquedasGuardadas.filter((x) => x !== b)))}</span>
                    ))}
                  </div>
                )}
                {!mostrarMisConsultasLlamadas && mostrarBuscador && (
                  <>
                    {renderBuscador(busquedaFarmacia, cambiarBusquedaFarmacia, guardarBusqueda, listaAutomaticaFarmacia, (f) => { setBusquedaFarmacia(f[0]); setListasCerradas(true); setPaginaFarmacia(0); })}
                    {!soloBusquedasLlamadas && busquedasGuardadas.length > 0 && (
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
                        {busquedasGuardadas.map((b) => (
                          <span key={b} style={{ display: "inline-flex", alignItems: "center", gap: 4, border: "1.5px solid #00bfa6", borderRadius: 999, padding: "4px 6px 4px 10px", fontSize: 12, background: "#f0fdfa" }}>
                            <span onClick={() => cambiarBusquedaFarmacia(b)} style={{ cursor: "pointer" }}>🔍 {b}</span>
                            <button onClick={() => setBusquedasGuardadas(busquedasGuardadas.filter((x) => x !== b))} style={{ border: "none", background: "none", fontSize: 12, cursor: "pointer" }}>❌</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                )}
                {!soloBusquedasLlamadas && (!localidad ? <p style={{ fontSize: 14, textAlign: "center", margin: "12px 0 6px" }}>👆 Primero elige tu ciudad o pedanía arriba.</p> : (
                  <>
                    {farmaciasFiltradasBusqueda.length === 0 && <p style={{ fontSize: 13, color: "#666", textAlign: "center", margin: "12px 0 6px" }}>No hay farmacias con ese nombre en {localidad}.</p>}
                    {farmaciasFiltradasBusqueda.length > 0 && (
                      <section>
                        <div style={estiloVentana} onTouchStart={(e) => empezarDeslizar(e.touches[0].clientX, "farmacia")} onTouchEnd={(e) => terminarDeslizar(e.changedTouches[0].clientX, paginaFarmaciaSegura, farmaciasFiltradasBusqueda.length, setPaginaFarmacia, "farmacia")} onMouseDown={(e) => empezarDeslizar(e.clientX, "farmacia")} onMouseUp={(e) => terminarDeslizar(e.clientX, paginaFarmaciaSegura, farmaciasFiltradasBusqueda.length, setPaginaFarmacia, "farmacia")}>
                          <div style={estiloDeslizar(paginaFarmaciaSegura)}>
                            {farmaciasFiltradasBusqueda.map((f, idx) => (
                              <div key={f[4]} style={estiloHoja}>
                                {infoDistrito(f) && <p style={{ margin: "10px 0 0", fontSize: 12, fontWeight: "bold", color: "#0f766e", background: "#f0fdfa", padding: "5px 8px", borderRadius: 8, textAlign: "center" }}>{infoDistrito(f)}</p>}
                                {renderFarmacia(f, idx)}
                              </div>
                            ))}
                          </div>
                        </div>
                        {renderBarraDesplazamiento(progresoFarmacia, farmaciasFiltradasBusqueda.length, paginaFarmaciaSegura, setPaginaFarmacia, "farmacia")}
                        {puntitos(paginaFarmaciaSegura, farmaciasFiltradasBusqueda.length, farmaciasFiltradasBusqueda, manoFarmacia, setPaginaFarmacia, "farmacia")}
                      </section>
                    )}
                  </>
                ))}
              </>
            )}
          </div>
          <div onClick={() => { if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} style={{ display: "flex", alignItems: "center", gap: 8, margin: "14px 0 6px", cursor: "pointer" }}>
            <span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 16 }}>3</span>
            <b style={{ fontSize: 19 }}>Escribir a las farmacias</b>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#00bfa6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 2, flexShrink: 0 }}><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><circle cx="8" cy="11.5" r="1" fill="#00bfa6" stroke="none"/><circle cx="12" cy="11.5" r="1" fill="#00bfa6" stroke="none"/><circle cx="16" cy="11.5" r="1" fill="#00bfa6" stroke="none"/></svg>
          </div>
          <div style={{ position: "relative", width: "100%" }}>
            <div onClick={() => { if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} style={{ display: "flex", alignItems: "center", border: `2px solid ${rojoProducto ? "#dc2626" : localidad ? "#0f766e" : "#ccc"}`, borderRadius: 999, overflow: "hidden", background: rojoProducto ? "#fee2e2" : localidad ? "#fff" : "#f5f5f5", width: "100%", boxSizing: "border-box", padding: "4px 4px 4px 10px", gap: 4 }}>
              <span style={{ fontSize: 17 }}>🔍</span>
              <div style={{ position: "relative", flex: 1, minWidth: 0, overflow: "hidden" }}>
                {!texto && (
                  <div style={{ position: "absolute", left: 0, right: 0, top: "50%", transform: "translateY(-50%)", overflow: "hidden", pointerEvents: "none" }}>
                    <span className={rojoProducto ? "" : "letras-moviendose"} style={{ display: "inline-block", whiteSpace: "nowrap", fontSize: 14, fontWeight: rojoProducto ? "bold" : "normal", color: rojoProducto ? "#991b1b" : "#9ca3af" }}>{rojoProducto ? "Escribir el producto" : "Escribe el nombre del producto..."}</span>
                  </div>
                )}
                <input ref={productoRef} value={texto} onChange={(e) => { cerrarRealizadas(); cerrarFiltros(); setErrorEscribirProducto(false); setTexto(e.target.value); setErrorProducto(""); setMostrarSugerenciasProducto(true); if (e.target.value && (!localidad || (esMalaga && !distrito))) pedirCiudad(); }} onKeyDown={(e) => { if (e.key === "Enter") { agregarProducto(); } }} onFocus={() => { cerrarRealizadas(); cerrarFiltros(); escribiendoEnBuscadorRef.current = true; setMostrarSugerenciasProducto(true); if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} onBlur={() => { setTimeout(() => { escribiendoEnBuscadorRef.current = false; posicionScrollRef.current = window.scrollY; }, 400); }} style={{ width: "100%", padding: "10px 2px", border: "none", background: "transparent", fontSize: 14, color: "#111", outline: "none", boxSizing: "border-box" }} />
              </div>
              <button onClick={agregarProducto} style={{ background: "#fff", color: "#000", border: "1.5px solid #9ca3af", padding: "6px 10px", borderRadius: 6, fontWeight: "bold", fontSize: 18, lineHeight: 1 }}>+</button>
              <button onClick={agregarProducto} style={{ background: "#00bfa6", color: "#fff", border: "none", padding: "10px 14px", borderRadius: 8, fontWeight: "bold", fontSize: 14 }}>Anotar</button>
            </div>
            {mostrarSugerenciasProducto && sugerenciasProducto.length > 0 && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1.5px solid #00bfa6", borderTop: "none", borderRadius: "0 0 12px 12px", zIndex: 30, overflowY: "auto", maxHeight: 220, boxShadow: "0 6px 14px rgba(0,0,0,0.12)" }}>
                {sugerenciasProducto.map((p) => (
                  <div key={p} onClick={() => { cerrarRealizadas(); cerrarFiltros(); setErrorEscribirProducto(false); setTexto(p); setMostrarSugerenciasProducto(false); }} style={{ padding: "10px 14px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 14 }}>
                    💊 {p}
                  </div>
                ))}
              </div>
            )}
          </div>
          {errorProducto && <p style={{ background: "#fee2e2", border: "1px solid #ef4444", padding: 8, borderRadius: 8, fontSize: 13, margin: "8px 0 0", color: "#991b1b", fontWeight: "bold" }}>⚠️ {errorProducto}</p>}
          {productos.map((p, i) => (<div key={i} style={{ display: "flex", justifyContent: "space-between", background: "#f0fdf4", padding: 10, borderRadius: 10, marginTop: 8, border: "1px solid #bbf7d0" }}><span><b>{i + 1}.</b> {p}</span><button onClick={() => { setProductos(productos.filter((_, x) => x !== i)); setAnotacionesFinalizadas(false); setTerminado(false); }} style={{ border: "none", background: "none", fontSize: 16 }}>❌</button></div>))}
          {productos.length > 0 && (
            <button ref={finalizarRef} onClick={finalizarAnotaciones} style={{ width: "100%", marginTop: 10, padding: "12px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 15, cursor: "pointer", background: errorFinalizar && !anotacionesFinalizadas ? "#fee2e2" : anotacionesFinalizadas ? "#16a34a" : "#fff", color: errorFinalizar && !anotacionesFinalizadas ? "#991b1b" : anotacionesFinalizadas ? "#fff" : "#0f766e", border: `2px solid ${errorFinalizar && !anotacionesFinalizadas ? "#dc2626" : "#0f766e"}` }}>
              {anotacionesFinalizadas ? "✅ Anotaciones finalizadas" : "Finalizar las Anotaciones"}
            </button>
          )}
          {terminado && <p style={{ background: "#dcfce7", border: "1.5px solid #16a34a", padding: 10, borderRadius: 10, fontSize: 14, fontWeight: "bold", textAlign: "center", margin: "8px 0 0" }}>Listo. Ya puedes tocar Consultar en la farmacia que quieras.</p>}
          <div style={{ margin: "12px 0 6px", textAlign: "left" }}>
            <button onClick={() => { if (!pedirCiudad()) return; posicionScrollRef.current = window.scrollY; setMostrarRespuestas(!mostrarRespuestas); }} style={{ background: "none", border: "none", display: "block", textAlign: "left", cursor: "pointer", padding: 0, width: "100%" }}>
              <b style={{ fontSize: 15, display: "block" }}>Anotaciones y respuestas de las farmacias:</b>
            </button>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 7 }}>
              {significados.map((s) => (
                <span key={s.texto} style={{ display: "inline-flex", alignItems: "center", gap: 5, background: s.fondo, color: s.color, borderRadius: 999, padding: "4px 9px", fontSize: 12, fontWeight: "bold", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 13 }}>{s.simbolo}</span>{s.texto}
                </span>
              ))}
            </div>
          </div>
          <div onClick={() => { setCuadroAnotacionesAbierto(true); if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} style={{ position: "relative", border: "2px solid #0f766e", borderRadius: 14, padding: "48px 10px 8px", marginTop: 6, background: "#fff", boxSizing: "border-box", minHeight: 52 }}>
            {localidad && consultasFiltradas.length > 0 && <span style={{ position: "absolute", top: 12, left: 10, fontSize: 13, fontWeight: "bold", color: "#0f766e" }}>Farmacia {paginaConsultaSegura + 1}</span>}
            {!mostrarRespuestas && <span style={{ position: "absolute", top: 12, left: 10, fontSize: 15, fontWeight: "bold", color: "#0f766e" }}>💬 Mensajes</span>}
            {simboloMisConsultas(mostrarMisConsultasEscribir, () => { setMostrarRespuestas(true); setMostrarBuscadorRespuestas(false); setMostrarMisConsultasEscribir(!mostrarMisConsultasEscribir); }, "Consultas realizadas", cuadroAnotacionesAbierto)}
            {cuadroAnotacionesAbierto && simboloFiltrar(mostrarBuscadorRespuestas, () => { setMostrarRespuestas(true); setMostrarMisConsultasEscribir(false); setMostrarBuscador(false); setMostrarBuscadorRespuestas(mostrarMisConsultasEscribir ? true : !mostrarBuscadorRespuestas); })}
            {mostrarRespuestas && (
              <>
                {mostrarMisConsultasEscribir && (
                  <div style={{ background: "#f0fdfa", border: "1.5px solid #00bfa6", borderRadius: 10, padding: "8px 10px" }}>
                    <b style={{ fontSize: 13, display: "block" }}>Consultas realizadas</b>
                    {productos.length === 0 && enviadasA.length === 0 && <span style={{ fontSize: 12, color: "#666", display: "block", marginTop: 4 }}>Todavía no tienes consultas realizadas.</span>}
                    {productos.map((p, i) => (
                      <span key={p + i} style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>💊 {p}{botonCruz(() => { setProductos(productos.filter((_, x) => x !== i)); setAnotacionesFinalizadas(false); setTerminado(false); })}</span>
                    ))}
                    {enviadasA.map((clave) => (
                      <span key={clave} style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>💬 Consultado: {nombreFarmaciaPorClave(clave)}{botonCruz(() => setEnviadasA(enviadasA.filter((x) => x !== clave)))}</span>
                    ))}
                  </div>
                )}
                {!mostrarMisConsultasEscribir && mostrarBuscadorRespuestas && renderBuscador(busquedaConsulta, cambiarBusquedaConsulta, () => {}, listaAutomaticaConsulta, (f) => { setBusquedaConsulta(f[0]); setListasCerradas(true); setPaginaConsulta(0); })}
                {!soloBusquedasEscribir && (!localidad ? <p style={{ fontSize: 13, textAlign: "center", margin: "12px 0 6px" }}>👆 Primero elige tu ciudad o pedanía arriba.</p> : (
                  <>
                    {consultasFiltradas.length === 0 && <p style={{ fontSize: 13, color: "#666", textAlign: "center", margin: "12px 0 6px" }}>No hay consultas.</p>}
                    {consultasFiltradas.length > 0 && (
                      <section>
                        <div style={estiloVentana} onTouchStart={(e) => empezarDeslizar(e.touches[0].clientX, "consulta")} onTouchEnd={(e) => terminarDeslizar(e.changedTouches[0].clientX, paginaConsultaSegura, consultasFiltradas.length, setPaginaConsulta, "consulta")} onMouseDown={(e) => empezarDeslizar(e.clientX, "consulta")} onMouseUp={(e) => terminarDeslizar(e.clientX, paginaConsultaSegura, consultasFiltradas.length, setPaginaConsulta, "consulta")}>
                          <div style={estiloDeslizar(paginaConsultaSegura)}>
                            {consultasFiltradas.map((f, idx) => (
                              <div key={f[4]} style={estiloHoja}>
                                {infoDistrito(f) && <p style={{ margin: "10px 0 0", fontSize: 12, fontWeight: "bold", color: "#0f766e", background: "#f0fdfa", padding: "5px 8px", borderRadius: 8, textAlign: "center" }}>{infoDistrito(f)}</p>}
                                {renderConsulta(f, idx)}
                              </div>
                            ))}
                          </div>
                        </div>
                        {renderBarraDesplazamiento(progresoConsulta, consultasFiltradas.length, paginaConsultaSegura, setPaginaConsulta, "consulta")}
                        {puntitos(paginaConsultaSegura, consultasFiltradas.length, consultasFiltradas, manoConsulta, setPaginaConsulta, "consulta")}
                      </section>
                    )}
                  </>
                ))}
              </>
            )}
          </div>
        </>
      )}
      {vista === "farmacia" && (
        <div>
          <p style={{ background: "#e0f2fe", padding: 10, borderRadius: 10 }}>🏪 <b>Vista FARMACIA - Prueba</b><br />Te ha llegado este WhatsApp al 634467345:</p>
          <div style={{ background: "#dcfce7", padding: 12, borderRadius: 12 }}><b>Hola, soy FarmaCerca 24h.</b><br />Cliente en {localidad || "Málaga"} ({horario}) pregunta:<br />{productos.length === 0 ? <i>1. Ibuprofeno 600mg - escribe un producto como cliente primero</i> : productos.map((p, i) => <div key={i}>{i + 1}. {p}</div>)}<p><b>¿Lo tienes? Elige una opción:</b></p></div>
          {tres.slice(0, 3).map((f, idx) => (<div key={idx} style={{ border: "1px solid #ccc", borderRadius: 12, padding: 10, marginTop: 10 }}><b>Consulta {numeroConsulta(idx)} - {idx + 1}. {f[0]} - {f[1]}</b><div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}><button onClick={() => responderComoFarmacia(f, idx, "✅ TENGO")} style={{ flex: "1 1 30%", padding: 10, background: "#16a34a", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>✅ TENGO</button><button onClick={() => responderComoFarmacia(f, idx, "❌ NO TENGO")} style={{ flex: "1 1 30%", padding: 10, background: "#ef4444", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>❌ NO TENGO</button><button onClick={() => responderComoFarmacia(f, idx, "✏️ BAJO PEDIDO")} style={{ flex: "1 1 30%", padding: 10, background: "#f59e0b", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>✏️ PEDIDO</button><button onClick={() => responderComoFarmacia(f, idx, "👁️ OTRA MARCA")} style={{ flex: "1 1 45%", padding: 10, background: "#fff", color: "#000", border: "1.5px solid #9ca3af", borderRadius: 10, fontWeight: "bold" }}>👁️ No trabajamos con esa marca, pero le ofrecemos otra.</button><button onClick={() => responderComoFarmacia(f, idx, "⚠️ DESABASTECIMIENTO")} style={{ flex: "1 1 45%", padding: 10, background: "#fef3c7", color: "#92400e", border: "1.5px solid #f59e0b", borderRadius: 10, fontWeight: "bold" }}>⚠️ Problemas de desabastecimiento</button></div></div>))}
          <div style={{ border: "1.5px solid #dc2626", borderRadius: 12, padding: 12, marginTop: 14, background: "#fff7f7" }}>
            <b style={{ fontSize: 15 }}>🚫 Bloquear a este cliente</b>
            <p style={{ fontSize: 13, color: "#444", lineHeight: 1.5, margin: "8px 0" }}>La farmacia puede bloquear a un cliente sin problema, y Farmacerca24h también puede bloquearlo en la web y en el acceso directo. Si hay un problema grave, solo se podrá facilitar a la policía la información que el cliente haya dado y que conste en la política de privacidad y en los términos aceptados. No se debe prometer identificar a nadie más allá de esos datos.</p>
            {!clienteBloqueado ? <button onClick={bloquearCliente} style={{ width: "100%", padding: 12, background: "#dc2626", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>🚫 Bloquear cliente</button> : <button onClick={desbloquearCliente} style={{ width: "100%", padding: 12, background: "#16a34a", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold" }}>✅ Desbloquear cliente</button>}
          </div>
        </div>
      )}
      <div style={{ background: "#00bfa6", color: "#fff", textAlign: "center", padding: "14px 10px 18px", margin: "14px -12px -12px", fontSize: 13, lineHeight: 1.5 }}>
        <p style={{ margin: 0 }}><u>Términos y condiciones</u> &nbsp;|&nbsp; <u>Aviso legal</u> &nbsp;|&nbsp; <u>Política de privacidad</u> &nbsp;|&nbsp; <u>Política de cookies</u><br /><u>Contacto</u> &nbsp;|&nbsp; <u>Quiénes somos</u></p>
        <p style={{ margin: "10px 0 0", fontSize: 14 }}>Farmacerca24h, tu buscador de farmacias en Málaga<br />Solo informamos de su localización y stock. No vendemos.</p>
        <p style={{ margin: "6px 0 0", fontSize: 11, opacity: 0.9 }}>{farmaciasLista.length} farmacias • {localidades.length} ciudades y pedanías • Solo informa de disponibilidad. La venta la realiza la farmacia autorizada.</p>
      </div>
      {mostrarRecuperar && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 320, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", width: "100%", maxWidth: 420, borderRadius: 20, padding: 20, textAlign: "center", boxSizing: "border-box" }}>
            <img src="/logo.png" alt="Farmacerca24h" style={{ height: 56, width: "auto", display: "block", margin: "0 auto 8px" }} />
            <b style={{ fontSize: 19, display: "block" }}>Recuperar conversación</b>
            <p style={{ fontSize: 14, color: "#444", lineHeight: 1.5, margin: "10px 0 16px" }}>Te habías salido sin querer. ¿Quieres seguir donde estabas{conversacionGuardada?.localidad ? ` en ${conversacionGuardada.localidad}` : ""}{conversacionGuardada?.productos?.length ? ` con ${conversacionGuardada.productos.join(", ")}` : ""}?</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button onClick={recuperarConversacion} style={{ padding: 14, background: "#00bfa6", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 16 }}>Recuperar conversación</button>
              <button onClick={empezarDeNuevo} style={{ padding: 13, background: "#fff", color: "#000", border: "1.5px solid #9ca3af", borderRadius: 12, fontWeight: "bold", fontSize: 15 }}>Empezar de nuevo</button>
            </div>
          </div>
        </div>
      )}
      {pantallaNegra && (
        <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 330, display: "flex", alignItems: "center", justifyContent: "center", padding: 18 }}>
          <div style={{ width: "100%", maxWidth: 420, textAlign: "center", color: "#fff" }}>
            <img src="/logo.png" alt="Farmacerca24h" style={{ height: 64, width: "auto", display: "block", margin: "0 auto 14px" }} />
            <p style={{ fontSize: 34, margin: 0 }}>{pantallaNegra.tipo === "pedido" ? "✏️" : "✅"}</p>
            <b style={{ fontSize: 20, display: "block", marginTop: 8 }}>{pantallaNegra.tipo === "pedido" ? "Te lo pueden pedir" : "Está disponible"}</b>
            <p style={{ fontSize: 15, lineHeight: 1.5, margin: "10px 0 18px" }}>Consulta {numeroConsulta(pantallaNegra.idx)}<br />{pantallaNegra.farmacia[0]}<br />Producto: {productos.join(", ")}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <a href={`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(`Hola ${pantallaNegra.farmacia[0]}, Consulta ${numeroConsulta(pantallaNegra.idx)}. Producto: ${productos.join(", ")}. ${pantallaNegra.tipo === "pedido" ? "Quiero solicitar en tienda bajo pedido. ¿Cuándo estaría?" : "Acepto y quiero recoger en tienda. ¿A qué hora puedo pasar?"}`)}`} target="_blank" rel="noreferrer" onClick={() => setPantallaNegra(null)} style={{ display: "block", padding: 15, background: pantallaNegra.tipo === "pedido" ? "#f59e0b" : "#16a34a", color: "#fff", borderRadius: 12, fontWeight: "bold", fontSize: 16, textDecoration: "none" }}>{pantallaNegra.tipo === "pedido" ? "✏️ Solicitar en tienda" : "🛍️ Aceptar y recoger en tienda"}</a>
              <button onClick={() => setPantallaNegra(null)} style={{ padding: 14, background: "transparent", color: "#fff", border: "1.5px solid #fff", borderRadius: 12, fontWeight: "bold", fontSize: 15 }}>No lo quiero</button>
            </div>
          </div>
        </div>
      )}
      {mostrarAvisoUbicacion && (
        <div onClick={() => setMostrarAvisoUbicacion(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 310, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: "100%", maxWidth: 420, borderRadius: 20, padding: 20, boxSizing: "border-box", textAlign: "center" }}>
            <p style={{ fontSize: 34, margin: 0, color: "#00bfa6" }}>◎</p>
            <b style={{ fontSize: 18, display: "block", marginTop: 6 }}>Usar mi ubicación</b>
            <p style={{ fontSize: 14, color: "#444", lineHeight: 1.5, margin: "10px 0" }}>Usaremos tu ubicación solo para buscar tu ciudad o pedanía y mostrarte las farmacias cercanas. No la guardamos ni la compartimos.</p>
            <p style={{ fontSize: 13, color: "#666", lineHeight: 1.5, margin: "0 0 16px" }}>Es opcional. Puedes consultar las farmacias sin activar tu ubicación, eligiendo tu ciudad a mano.</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setMostrarAvisoUbicacion(false)} style={{ flex: 1, padding: 13, background: "#fff", color: "#000", border: "1.5px solid #9ca3af", borderRadius: 12, fontWeight: "bold", fontSize: 15 }}>Ahora no</button>
              <button onClick={usarMiUbicacion} style={{ flex: 1, padding: 13, background: "#00bfa6", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 15 }}>Aceptar</button>
            </div>
          </div>
        </div>
      )}
      {llamadaPendiente && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", width: "100%", maxWidth: 420, borderRadius: 20, padding: 18, textAlign: "center", boxSizing: "border-box" }}>
            <img src="/logo.png" alt="FarmaCerca 24h" style={{ height: 56, width: "auto", display: "block", margin: "0 auto 8px" }} />
            <p style={{ fontSize: 28, margin: 0 }}>📞</p>
            <b style={{ fontSize: 18, display: "block", marginTop: 6 }}>Has llamado a {llamadaPendiente[0]}</b>
            <p style={{ fontSize: 13, color: "#555", margin: "6px 0 14px" }}>{llamadaPendiente[2]}<br />¿Qué te han dicho? Elige una opción para quitar esta imagen.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button onClick={() => terminarLlamadaPendiente("✅ TENGO")} style={{ padding: 14, background: "#16a34a", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 16 }}>✅ TENGO</button>
              <button onClick={() => terminarLlamadaPendiente("❌ NO TENGO")} style={{ padding: 14, background: "#ef4444", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 16 }}>❌ NO TENGO</button>
              <button onClick={() => terminarLlamadaPendiente("✏️ BAJO PEDIDO")} style={{ padding: 14, background: "#f59e0b", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 16 }}>✏️ BAJO PEDIDO</button>
            </div>
          </div>
        </div>
      )}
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
