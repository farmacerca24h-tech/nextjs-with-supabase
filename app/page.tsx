"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import ModalesAcceso from "../components/ModalesAcceso";
import {
  Coordenadas,
  EMAIL_CONTACTO,
  FESTIVOS_GENERALES,
  FESTIVOS_LOCALES,
  FarmaciaItem,
  FarmaciaRow,
  GuardiaRow,
  PALABRAS_NO_PRODUCTO,
  TELEFONO_PRUEBA,
  TiemposViaje,
  buscarCoordsEnDirectorio,
  construirUrlGoogleMaps,
  distanciaKm,
  getAhoraMadrid,
  getFechaGuardiaActivaMadrid,
  normalizarTexto,
  obtenerTiemposOSRM,
} from "../lib/farmacercaHelpers";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const MAX_FARMACIAS = 3;
const TIMEOUT_MINUTOS = 15;

type EstadoProducto = "en_stock" | "sin_stock" | "otra_marca" | "bajo_pedido";

type SolicitudLocal = {
  id: string;
  estado: string | null;
  respuestas: Record<string, EstadoProducto> | null;
  nota_farmacia: string | null;
  created_at: string;
  responded_at: string | null;
};

type EstadoUbicacion = "inactivo" | "cargando" | "activo" | "denegado";

function tieneRespuestaPositiva(s?: SolicitudLocal): boolean {
  if (!s || !s.respuestas) return false;
  return Object.values(s.respuestas).some(
    (v) => v === "en_stock" || v === "otra_marca" || v === "bajo_pedido"
  );
}

function formatearRestante(ms: number): string {
  const totalSeg = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSeg / 60);
  const seg = totalSeg % 60;
  return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
}

function iconoEstadoProducto(estado?: EstadoProducto): { texto: string; color: string } {
  if (estado === "en_stock") return { texto: "✓", color: "#16a34a" };
  if (estado === "sin_stock") return { texto: "✗", color: "#dc2626" };
  if (estado === "otra_marca") return { texto: "👁️", color: "#0369a1" };
  if (estado === "bajo_pedido") return { texto: "✏️", color: "#d97706" };
  return { texto: "—", color: "#999" };
}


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
  const [errorCiudad, setErrorCiudad] = useState(false);
  const [errorConsulta, setErrorConsulta] = useState("");

  const [farmaciasDb, setFarmaciasDb] = useState<FarmaciaRow[]>([]);
  const [guardiasReales, setGuardiasReales] = useState<GuardiaRow[]>([]);

  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);
  const [mostradasCiclo, setMostradasCiclo] = useState<string[]>([]);
  const [enviadasA, setEnviadasA] = useState<string[]>([]);
  const [solicitudesPorKey, setSolicitudesPorKey] = useState<Record<string, SolicitudLocal>>({});
  const [respuestasPrueba, setRespuestasPrueba] = useState<Record<string, string>>({});
  const [terminado, setTerminado] = useState(false);
  const [enviandoConsulta, setEnviandoConsulta] = useState(false);
  const [ahoraMs, setAhoraMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setAhoraMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const [ubicacion, setUbicacion] = useState<Coordenadas | null>(null);
  const [estadoUbicacion, setEstadoUbicacion] = useState<EstadoUbicacion>("inactivo");
  const [tiemposPorKey, setTiemposPorKey] = useState<Record<string, TiemposViaje>>({});

  const [compartido, setCompartido] = useState(false);
  const [mostrarCompartir, setMostrarCompartir] = useState(false);
  const [mostrarDescargar, setMostrarDescargar] = useState(false);
  const [urlActual, setUrlActual] = useState("");

  const seccionDisponiblesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      setUrlActual(window.location.href);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const guardados = localStorage.getItem("farmacerca_productos");
      if (guardados) setProductos(JSON.parse(guardados));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("farmacerca_productos", JSON.stringify(productos));
    } catch {
      // ignore
    }
  }, [productos]);

  const cargarDatos = useCallback(async () => {
    const fechaActiva = getFechaGuardiaActivaMadrid();
    const [farmRes, guardRes] = await Promise.all([
      supabase
        .from("farmacias_malaga")
        .select(
          "pharmacy_key, titular, direccion, codigo_postal, localidad, sector, horario_habitual, service_status, lat, lng"
        )
        .order("localidad", { ascending: true })
        .range(0, 999),
      supabase
        .from("guardias_malaga")
        .select("id, fecha, localidad, sector, direccion, tipo_guardia, horario, titular")
        .eq("fecha", fechaActiva)
        .order("tipo_guardia", { ascending: true }),
    ]);
    if (!farmRes.error && farmRes.data) setFarmaciasDb(farmRes.data as FarmaciaRow[]);
    if (!guardRes.error && guardRes.data) setGuardiasReales(guardRes.data as GuardiaRow[]);
  }, []);

  useEffect(() => {
    cargarDatos();
    const alVolver = () => {
      if (document.visibilityState === "visible") {
        cargarDatos();
      }
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => document.removeEventListener("visibilitychange", alVolver);
  }, [cargarDatos]);

  useEffect(() => {
    const { horaDecimal, diaMes } = getAhoraMadrid();
    const festivosCiudad = FESTIVOS_LOCALES[localidad] || [];
    const esFestivo =
      FESTIVOS_GENERALES.includes(diaMes) || festivosCiudad.includes(diaMes);
    if (esFestivo) {
      setFestivo(true);
      setDiurno(false);
      setGuardia(true);
    } else if (horaDecimal >= 9 && horaDecimal < 21.5) {
      setDiurno(true);
      setGuardia(false);
      setFestivo(false);
    } else {
      setDiurno(false);
      setGuardia(true);
      setFestivo(false);
    }
  }, [localidad]);

  const modoSoloGuardia = guardia && !diurno;

  const farmaciasItems: FarmaciaItem[] = useMemo(
    () =>
      farmaciasDb.map((f) => ({
        key: f.pharmacy_key,
        nombre: f.titular || "Farmacia",
        localidad: f.localidad,
        direccion: f.direccion,
        direccionMostrar: `${f.direccion}${f.codigo_postal ? ` - ${f.codigo_postal}` : ""}`,
        horarioExtra: f.service_status !== "STANDARD" ? f.horario_habitual : "",
        esGuardia: false,
        lat: f.lat,
        lng: f.lng,
      })),
    [farmaciasDb]
  );

  const guardiasItems: FarmaciaItem[] = useMemo(
    () =>
      guardiasReales.map((g) => {
        const coords = buscarCoordsEnDirectorio(g, farmaciasDb);
        return {
          key: `guardia-${g.id}`,
          nombre:
            g.titular ||
            (g.tipo_guardia === "24H"
              ? "Farmacia de Guardia 24H"
              : "Farmacia Horario Ampliado"),
          localidad: g.localidad,
          direccion: g.direccion,
          direccionMostrar: `${g.direccion}${g.sector ? ` (${g.sector})` : ""}`,
          horarioExtra: g.horario,
          esGuardia: true,
          lat: coords.lat,
          lng: coords.lng,
        };
      }),
    [guardiasReales, farmaciasDb]
  );

  const listaActiva = modoSoloGuardia ? guardiasItems : farmaciasItems;

  const localidades = useMemo(
    () =>
      Array.from(
        new Set([
          ...farmaciasItems.map((f) => f.localidad),
          ...guardiasItems.map((g) => g.localidad),
        ])
      ).sort(),
    [farmaciasItems, guardiasItems]
  );

  const horario =
    [diurno ? "Diurno" : "", guardia ? "De guardia" : "", festivo ? "Festivo" : ""]
      .filter(Boolean)
      .join(", ") || "Diurno";

  const filtradasOrdenadas = useMemo(() => {
    const deLocalidad = listaActiva.filter((f) => !localidad || f.localidad === localidad);
    if (!ubicacion) return deLocalidad;
    return [...deLocalidad].sort((a, b) => {
      const dA =
        a.lat !== null && a.lng !== null
          ? distanciaKm(ubicacion, { lat: a.lat, lng: a.lng })
          : Number.POSITIVE_INFINITY;
      const dB =
        b.lat !== null && b.lng !== null
          ? distanciaKm(ubicacion, { lat: b.lat, lng: b.lng })
          : Number.POSITIVE_INFINITY;
      return dA - dB;
    });
  }, [listaActiva, localidad, ubicacion]);

  const seleccionadasLista = useMemo(
    () => filtradasOrdenadas.filter((f) => seleccionadas.includes(f.key)),
    [filtradasOrdenadas, seleccionadas]
  );

  useEffect(() => {
    if (!localidad) return;
    const iniciales = filtradasOrdenadas.slice(0, 3).map((f) => f.key);
    setSeleccionadas(iniciales);
    setMostradasCiclo(iniciales);
  }, [localidad, modoSoloGuardia, ubicacion, filtradasOrdenadas.length]);

  useEffect(() => {
    if (!ubicacion || seleccionadasLista.length === 0) return;
    let cancelado = false;

    const calcular = async () => {
      for (const item of seleccionadasLista) {
        if (item.lat === null || item.lng === null) continue;
        if (tiemposPorKey[item.key]) continue;
        const tiempos = await obtenerTiemposOSRM(ubicacion, {
          lat: item.lat,
          lng: item.lng,
        });
        if (!cancelado) {
          setTiemposPorKey((prev) => ({ ...prev, [item.key]: tiempos }));
        }
      }
    };
    calcular();
    return () => {
      cancelado = true;
    };
  }, [ubicacion, seleccionadasLista, tiemposPorKey]);

  useEffect(() => {
    const pendientes = Object.entries(solicitudesPorKey).filter(
      ([, s]) => s.estado !== "respondido" && !s.responded_at
    );
    if (pendientes.length === 0) return;

    const comprobarRespuestas = async () => {
      const ids = pendientes.map(([, s]) => s.id);
      const { data, error } = await supabase
        .from("solicitudes_farmacias")
        .select("id, estado, respuestas, nota_farmacia, created_at, responded_at")
        .in("id", ids);

      if (error || !data) return;

      setSolicitudesPorKey((prev) => {
        let huboCambio = false;
        const siguiente = { ...prev };
        for (const row of data as SolicitudLocal[]) {
          const entry = Object.entries(siguiente).find(
            ([, val]) => String(val.id) === String(row.id)
          );
          if (!entry) continue;
          const [key, actual] = entry;
          if (
            actual.estado !== row.estado ||
            actual.responded_at !== row.responded_at ||
            JSON.stringify(actual.respuestas) !== JSON.stringify(row.respuestas)
          ) {
            siguiente[key] = row;
            huboCambio = true;
          }
        }
        return huboCambio ? siguiente : prev;
      });
    };

    comprobarRespuestas();
    const timer = setInterval(comprobarRespuestas, 4000);
    return () => clearInterval(timer);
  }, [solicitudesPorKey]);

  const solicitarUbicacion = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setEstadoUbicacion("denegado");
      return;
    }
    setEstadoUbicacion("cargando");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUbicacion({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setEstadoUbicacion("activo");
        setTiemposPorKey({});
      },
      () => {
        setUbicacion(null);
        setEstadoUbicacion("denegado");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const ciudadYaElegida = localidad !== "" && busquedaCiudad === localidad;
  const sugerencias = ciudadYaElegida
    ? localidades
    : busquedaCiudad.trim() === ""
    ? localidades
    : localidades.filter((l) =>
        normalizarTexto(l).includes(normalizarTexto(busquedaCiudad))
      );

  const pedirCiudad = () => {
    if (!localidad) {
      setErrorCiudad(true);
      setMostrarSugerencias(true);
      setTimeout(() => setErrorCiudad(false), 3000);
      return false;
    }
    setErrorCiudad(false);
    return true;
  };

  const elegirCiudad = (ciudad: string) => {
    setLocalidad(ciudad);
    setBusquedaCiudad(ciudad);
    setMostrarSugerencias(false);
    setErrorCiudad(false);
    setErrorConsulta("");
    setEnviadasA([]);
    setTerminado(false);
  };

  const elegirSiguientesTres = () => {
    if (!pedirCiudad()) return;
    const restantes = filtradasOrdenadas.filter(
      (f) => !mostradasCiclo.includes(f.key)
    );
    if (restantes.length > 0) {
      const lote = restantes.slice(0, 3).map((f) => f.key);
      setSeleccionadas(lote);
      setMostradasCiclo([...mostradasCiclo, ...lote]);
    } else {
      const reinicio = filtradasOrdenadas.slice(0, 3).map((f) => f.key);
      setSeleccionadas(reinicio);
      setMostradasCiclo(reinicio);
    }
  };

  const agregarFarmaciaDesdeLista = (key: string) => {
    if (!key) return;
    if (seleccionadas.includes(key)) return;
    if (seleccionadas.length >= MAX_FARMACIAS) {
      setErrorConsulta(`Máximo ${MAX_FARMACIAS} farmacias a la vez. Quita una con ❌ para añadir otra.`);
      return;
    }
    setErrorConsulta("");
    setSeleccionadas([...seleccionadas, key]);
    if (!mostradasCiclo.includes(key)) {
      setMostradasCiclo([...mostradasCiclo, key]);
    }
  };

  const quitarFarmacia = (key: string) => {
    setSeleccionadas(seleccionadas.filter((x) => x !== key));
  };

  const esProductoValido = (txt: string) => {
    const n = normalizarTexto(txt);
    if (n.length < 3) return false;
    if (PALABRAS_NO_PRODUCTO.includes(n)) return false;
    return true;
  };

  const agregarProducto = () => {
    if (!pedirCiudad()) return;
    const limpio = texto.trim();
    if (!limpio) return;
    if (productos.some((p) => normalizarTexto(p) === normalizarTexto(limpio))) {
      setErrorProducto("Ese producto ya lo has puesto, no se repite.");
      setTimeout(() => setErrorProducto(""), 3000);
      return;
    }
    if (!esProductoValido(limpio)) {
      setErrorProducto(
        "Solo puedes escribir un producto de farmacia, por ejemplo: Paracetamol, Ibuprofeno, Synalar..."
      );
      setTimeout(() => setErrorProducto(""), 4000);
      return;
    }
    setErrorProducto("");
    setProductos([...productos, limpio]);
    setTexto("");
    setTerminado(false);
  };

  const pulsarTerminado = () => {
    if (!pedirCiudad()) return;
    if (texto.trim()) {
      const limpio = texto.trim();
      if (productos.some((p) => normalizarTexto(p) === normalizarTexto(limpio))) {
        setErrorProducto("Ese producto ya lo has puesto, no se repite.");
        return;
      }
      if (!esProductoValido(limpio)) {
        setErrorProducto("Solo puedes escribir un producto de farmacia.");
        return;
      }
      setProductos([...productos, limpio]);
      setTexto("");
    }
    setTerminado(true);
    setEnviadasA([]);
    setErrorConsulta("");
  };

  const consultarSeleccionadas = async () => {
    if (!pedirCiudad()) return;
    setErrorConsulta("");

    const listaProductos =
      productos.length > 0
        ? productos
        : texto.trim()
        ? [texto.trim()]
        : [];

    if (listaProductos.length === 0) {
      setErrorProducto("Añade al menos un producto antes de consultar.");
      setTimeout(() => setErrorProducto(""), 3500);
      return;
    }

    const objetivo = seleccionadasLista.slice(0, MAX_FARMACIAS);
    if (objetivo.length === 0) {
      setErrorConsulta("Selecciona al menos 1 farmacia (máximo 3).");
      return;
    }

    setEnviandoConsulta(true);
    const grupoId = crypto.randomUUID();

    const filas = objetivo.map((f) => ({
      consulta_grupo_id: grupoId,
      localidad: localidad || f.localidad,
      horario,
      farmacia_key: f.key,
      farmacia_nombre: f.nombre,
      farmacia_direccion: f.direccionMostrar,
      productos: listaProductos,
      estado: "pendiente",
    }));

    const { data, error } = await supabase
      .from("solicitudes_farmacias")
      .insert(filas)
      .select("id, farmacia_key, estado, respuestas, nota_farmacia, created_at, responded_at");

    setEnviandoConsulta(false);

    if (error || !data) {
      setErrorConsulta(
        `No se pudo registrar la consulta en Supabase: ${error?.message || "error desconocido"}`
      );
      return;
    }

    const nuevoMapa: Record<string, SolicitudLocal> = { ...solicitudesPorKey };
    const nuevasEnviadas = new Set(enviadasA);

    for (const row of data as (SolicitudLocal & { farmacia_key: string })[]) {
      nuevoMapa[row.farmacia_key] = {
        id: row.id,
        estado: row.estado,
        respuestas: row.respuestas,
        nota_farmacia: row.nota_farmacia,
        created_at: row.created_at,
        responded_at: row.responded_at,
      };
      nuevasEnviadas.add(row.farmacia_key);
    }

    setSolicitudesPorKey(nuevoMapa);
    setEnviadasA(Array.from(nuevasEnviadas));
    setTerminado(true);
  };

  const contactoWhatsApp = (f: FarmaciaItem, solicitud: SolicitudLocal) => {
    const confirmados = Object.entries(solicitud.respuestas || {})
      .filter(([, v]) => v === "en_stock" || v === "otra_marca" || v === "bajo_pedido")
      .map(([prod, v]) => {
        const etq =
          v === "en_stock" ? "En stock" : v === "otra_marca" ? "Otra marca" : "Bajo pedido";
        return `- ${prod} (${etq})`;
      })
      .join("\n");

    const textoPlano = `Hola ${f.nombre}, soy el cliente de FarmaCerca 24h en ${localidad || f.localidad}. He visto que habéis confirmado:\n${confirmados}\n¿Podemos coordinar la recogida?`;

    window.open(
      `https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(textoPlano)}`,
      "_blank"
    );
  };

  const verGuardiasHoy = () => {
    if (!pedirCiudad()) return;
    setGuardia(true);
    setDiurno(false);
    setTimeout(() => {
      seccionDisponiblesRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const verFarmaciasDiurnas = () => {
    if (!pedirCiudad()) return;
    setGuardia(false);
    setDiurno(true);
    setTimeout(() => {
      seccionDisponiblesRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const marcarCompartido = () => {
    setCompartido(true);
    setTimeout(() => setCompartido(false), 3000);
  };

  const rojoCiudad = errorCiudad && !localidad;
  const estiloFlechaGris: React.CSSProperties = {
    background: "#d1d5db",
    color: "#374151",
    borderRadius: 4,
    padding: "2px 4px",
    fontSize: 12,
    lineHeight: 1,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 18,
    minHeight: 18,
    boxShadow: "none",
  };
  const estiloLeyenda: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 1,
    whiteSpace: "nowrap",
    fontSize: 10,
    lineHeight: 1,
    letterSpacing: "-0.2px",
  };

  const respuestasRecibidas = seleccionadasLista
    .map((f) => ({
      nombre: f.nombre,
      respuesta: solicitudesPorKey[f.key]?.respuesta || respuestasPrueba[f.key] || null,
    }))
    .filter((r) => Boolean(r.respuesta));

  return (
    <main
      style={{
        maxWidth: 480,
        width: "100%",
        margin: "0 auto",
        padding: 12,
        fontFamily: "sans-serif",
        background: "#fff",
        boxSizing: "border-box",
        overflowX: "hidden",
        paddingBottom: 80,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          width: "100%",
          boxSizing: "border-box",
          padding: "6px 0 10px",
        }}
      >
        <img
          src="/logo.png"
          alt="Farmacerca 24h - A un mensaje de ti"
          style={{
            height: "110px",
            width: "auto",
            maxWidth: "100%",
            display: "block",
            boxShadow: "none",
            filter: "none",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: 8,
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <button
            type="button"
            onClick={() => setMostrarCompartir(true)}
            style={{
              flex: 1,
              minWidth: 0,
              background: "#f0fdf4",
              color: "#16a34a",
              border: "2px solid #16a34a",
              padding: "11px 2px",
              borderRadius: 12,
              fontWeight: "bold",
              fontSize: 13,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              whiteSpace: "nowrap",
              boxSizing: "border-box",
              boxShadow: "none",
              outline: "none",
              cursor: "pointer",
            }}
          >
            {compartido ? (
              "✅ ¡Compartido!"
            ) : (
              <>
                <span style={estiloFlechaGris}>↗️</span> Compartir
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMostrarDescargar(true)}
            style={{
              flex: 1,
              minWidth: 0,
              background: "#f0fdf4",
              color: "#16a34a",
              border: "2px solid #16a34a",
              padding: "11px 2px",
              borderRadius: 12,
              fontWeight: "bold",
              fontSize: 13,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              whiteSpace: "nowrap",
              boxSizing: "border-box",
              boxShadow: "none",
              outline: "none",
              cursor: "pointer",
            }}
          >
            <span style={estiloFlechaGris}>⬇️</span> Descargar
          </button>
        </div>
        {compartido && (
          <p
            style={{
              fontSize: 12,
              color: "#16a34a",
              fontWeight: "bold",
              margin: 0,
              textAlign: "center",
            }}
          >
            Elige WhatsApp y mándalo.
          </p>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, margin: "4px 0 12px" }}>
        <button
          type="button"
          onClick={() => setVista("cliente")}
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            background: vista === "cliente" ? "#16a34a" : "#eee",
            color: vista === "cliente" ? "#fff" : "#000",
            border: "none",
            fontWeight: "bold",
            boxShadow: "none",
            cursor: "pointer",
          }}
        >
          👤 Soy CLIENTE
        </button>
        <button
          type="button"
          onClick={() => setVista("farmacia")}
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            background: vista === "farmacia" ? "#0ea5e9" : "#eee",
            color: vista === "farmacia" ? "#fff" : "#000",
            border: "none",
            fontWeight: "bold",
            boxShadow: "none",
            cursor: "pointer",
          }}
        >
          🏪 Soy FARMACIA (Prueba)
        </button>
      </div>

      {vista === "cliente" && (
        <>
          <p style={{ fontWeight: "bold", margin: "8px 0 4px", fontSize: 18 }}>
            1º Elige tu ciudad o pedanía:
          </p>
          <div style={{ position: "relative", width: "100%", boxSizing: "border-box" }}>
            <span style={{ position: "absolute", left: 12, top: 13, fontSize: 18, zIndex: 2 }}>
              📌
            </span>
            <input
              value={busquedaCiudad}
              onChange={(e) => {
                setBusquedaCiudad(e.target.value);
                setMostrarSugerencias(true);
                setErrorCiudad(false);
                if (e.target.value === "") setLocalidad("");
              }}
              onFocus={() => setMostrarSugerencias(true)}
              placeholder="Escribe tu ciudad o pedanía"
              style={{
                width: "100%",
                padding: "14px 95px 14px 40px",
                borderRadius: 12,
                border: rojoCiudad ? "2px solid #dc2626" : "2px solid #16a34a",
                fontSize: 16,
                background: rojoCiudad ? "#fee2e2" : "#f0fdf4",
                boxSizing: "border-box",
                boxShadow: "none",
                outline: "none",
              }}
            />
            {localidad && (
              <span
                style={{
                  position: "absolute",
                  right: 32,
                  top: 15,
                  fontSize: 12,
                  fontWeight: "bold",
                  color: "#16a34a",
                  background: "#dcfce7",
                  border: "1px solid #16a34a",
                  borderRadius: 999,
                  padding: "3px 8px",
                  zIndex: 2,
                  whiteSpace: "nowrap",
                }}
              >
                {filtradasOrdenadas.length} farmacias
              </span>
            )}
            <button
              type="button"
              onClick={() => setMostrarSugerencias(!mostrarSugerencias)}
              style={{
                position: "absolute",
                right: 12,
                top: 13,
                background: "transparent",
                color: "#16a34a",
                border: "none",
                fontSize: 14,
                fontWeight: "bold",
                zIndex: 3,
                padding: 0,
                cursor: "pointer",
              }}
            >
              ▼
            </button>
            {mostrarSugerencias && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  background: "#fff",
                  border: "2px solid #16a34a",
                  borderTop: "none",
                  borderRadius: "0 0 12px 12px",
                  maxHeight: 220,
                  overflowY: "auto",
                  zIndex: 20,
                  boxShadow: "none",
                  boxSizing: "border-box",
                }}
              >
                {sugerencias.length === 0 && (
                  <div style={{ padding: 12, fontSize: 14, color: "#666" }}>
                    No hay ninguna ciudad con ese nombre. Prueba con otra.
                  </div>
                )}
                {sugerencias.map((l) => (
                  <div
                    key={l}
                    onClick={() => elegirCiudad(l)}
                    style={{
                      padding: "12px 14px",
                      borderBottom: "1px solid #eee",
                      fontSize: 16,
                      cursor: "pointer",
                      background: localidad === l ? "#f0fdf4" : "#fff",
                      fontWeight: localidad === l ? "bold" : "normal",
                    }}
                  >
                    {l}{" "}
                    <span style={{ color: "#16a34a", fontSize: 13 }}>
                      ({listaActiva.filter((f) => f.localidad === l).length})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: 8 }}>
            <button
              type="button"
              onClick={solicitarUbicacion}
              style={{
                width: "100%",
                padding: "9px 10px",
                borderRadius: 10,
                border:
                  estadoUbicacion === "activo"
                    ? "1.5px solid #16a34a"
                    : "1.5px solid #0369a1",
                background: estadoUbicacion === "activo" ? "#dcfce7" : "#f0f9ff",
                color: estadoUbicacion === "activo" ? "#166534" : "#0369a1",
                fontWeight: "bold",
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {estadoUbicacion === "cargando"
                ? "📍 Buscando tu ubicación..."
                : estadoUbicacion === "activo"
                ? "📍 Ubicación activa · Ordenadas por cercanía (toca para actualizar)"
                : estadoUbicacion === "denegado"
                ? "📍 Ubicación desactivada · Toca para reintentar"
                : "📍 Activar ubicación para ordenar por cercanía y ver tiempos"}
            </button>
          </div>

          <h3
            style={{
              color: localidad ? "#16a34a" : "#999",
              fontSize: 22,
              margin: "10px 0 4px",
              fontWeight: "bold",
              fontFamily: "sans-serif",
              letterSpacing: 0,
            }}
          >
            💬 Chats de consultas
          </h3>
          <div
            onClick={() => {
              if (!localidad) pedirCiudad();
            }}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              border: `2px solid ${localidad ? "#16a34a" : "#ccc"}`,
              borderRadius: 12,
              overflow: "hidden",
              background: localidad ? "#f0fdf4" : "#f5f5f5",
              width: "100%",
              boxSizing: "border-box",
              paddingRight: 4,
              gap: 4,
              boxShadow: "none",
            }}
          >
            <span
              style={{
                position: "absolute",
                left: 10,
                top: 13,
                fontSize: 17,
                zIndex: 2,
                pointerEvents: "none",
              }}
            >
              🔍
            </span>
            <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 4 }}>
              <input
                value={texto}
                onChange={(e) => {
                  setTexto(e.target.value);
                  setErrorProducto("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") agregarProducto();
                }}
                onFocus={() => {
                  if (!localidad) pedirCiudad();
                }}
                placeholder="Escribe el producto"
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: "14px 2px 14px 36px",
                  border: "none",
                  background: "transparent",
                  fontSize: 16,
                  color: "#333",
                  boxShadow: "none",
                  outline: "none",
                }}
              />
              <button
                type="button"
                onClick={agregarProducto}
                style={{
                  background: "#e5e7eb",
                  color: "#333",
                  border: "1px solid #d1d5db",
                  padding: "6px 10px",
                  borderRadius: 8,
                  fontWeight: "bold",
                  fontSize: 24,
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  boxShadow: "none",
                  cursor: "pointer",
                }}
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={pulsarTerminado}
              style={{
                background: terminado ? "#15803d" : "#16a34a",
                color: "#fff",
                border: "none",
                padding: "10px 12px",
                borderRadius: 10,
                fontWeight: "bold",
                fontSize: 14,
                whiteSpace: "nowrap",
                flexShrink: 0,
                boxShadow: "none",
                cursor: "pointer",
              }}
            >
              Listo
            </button>
          </div>

          {errorProducto && (
            <p
              style={{
                background: "#fee2e2",
                border: "1px solid #ef4444",
                padding: 8,
                borderRadius: 8,
                fontSize: 13,
                margin: "8px 0 0",
                color: "#991b1b",
                fontWeight: "bold",
              }}
            >
              ⚠️ {errorProducto}
            </p>
          )}
          {errorConsulta && (
            <p
              style={{
                background: "#fee2e2",
                border: "1px solid #ef4444",
                padding: 8,
                borderRadius: 8,
                fontSize: 12,
                margin: "8px 0 0",
                color: "#991b1b",
                fontWeight: "bold",
              }}
            >
              ⚠️ {errorConsulta}
            </p>
          )}

          {productos.map((p, i) => (
            <div
              key={`${p}-${i}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                background: "#f0fdf4",
                padding: 10,
                borderRadius: 10,
                marginTop: 8,
                border: "1px solid #bbf7d0",
              }}
            >
              <span>
                <b>{i + 1}.</b> {p}
              </span>
              <button
                type="button"
                onClick={() => setProductos(productos.filter((_, x) => x !== i))}
                style={{ border: "none", background: "none", fontSize: 16, cursor: "pointer" }}
              >
                ❌
              </button>
            </div>
          ))}

          {terminado && (
            <p
              style={{
                background: "#dcfce7",
                border: "1.5px solid #16a34a",
                padding: 10,
                borderRadius: 10,
                fontSize: 14,
                fontWeight: "bold",
                textAlign: "center",
                margin: "8px 0 0",
              }}
            >
              Listo. Ya puedes tocar Consultar en la farmacia que quieras.
            </p>
          )}

          {localidad && (
            <div ref={seccionDisponiblesRef}>
              <h3
                style={{
                  color: "#16a34a",
                  fontSize: 22,
                  margin: "12px 0 4px",
                  fontWeight: "bold",
                  fontFamily: "sans-serif",
                  letterSpacing: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    width: 15,
                    height: 15,
                    minWidth: 15,
                    border: "1.5px solid #16a34a",
                    borderRadius: "50%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    boxSizing: "border-box",
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      background: "#16a34a",
                      borderRadius: "50%",
                      display: "block",
                    }}
                  />
                </span>
                {modoSoloGuardia ? "Guardias hoy" : "Disponibles ahora"}
              </h3>

              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "nowrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 2,
                  fontWeight: "bold",
                  margin: "0 0 8px",
                  background: "#f9fafb",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  padding: "8px 4px",
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  boxSizing: "border-box",
                  width: "100%",
                }}
              >
                <span style={estiloLeyenda}>
                  <span style={{ color: "#16a34a", fontSize: 11 }}>✓</span> En stock
                </span>
                <span style={estiloLeyenda}>
                  <span style={{ color: "#dc2626", fontSize: 11 }}>✗</span> Sin stock
                </span>
                <span style={estiloLeyenda}>
                  <span style={{ fontSize: 11 }}>👁️</span> Otra marca
                </span>
                <span style={estiloLeyenda}>
                  <span style={{ fontSize: 11 }}>✏️</span> Bajo pedido
                </span>
              </div>

              {filtradasOrdenadas.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    marginBottom: 8,
                  }}
                >
                  {filtradasOrdenadas.length > 3 && (
                    <button
                      type="button"
                      onClick={elegirSiguientesTres}
                      style={{
                        width: "100%",
                        padding: "9px 10px",
                        borderRadius: 10,
                        border: "1.5px solid #16a34a",
                        background: "#dcfce7",
                        color: "#166534",
                        fontWeight: "bold",
                        fontSize: 13,
                        cursor: "pointer",
                      }}
                    >
                      🎯 Elegir siguientes 3 ({seleccionadasLista.length} mostradas de{" "}
                      {filtradasOrdenadas.length})
                    </button>
                  )}
                  <select
                    value=""
                    disabled={seleccionadasLista.length >= MAX_FARMACIAS}
                    onChange={(e) => agregarFarmaciaDesdeLista(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "9px 10px",
                      borderRadius: 10,
                      border: "1.5px solid #d1d5db",
                      background: seleccionadasLista.length >= MAX_FARMACIAS ? "#f3f4f6" : "#fff",
                      fontSize: 13,
                      color: "#374151",
                    }}
                  >
                    <option value="">
                      {seleccionadasLista.length >= MAX_FARMACIAS
                        ? `Máximo ${MAX_FARMACIAS} farmacias seleccionadas (quita una con ❌ para cambiar)`
                        : `+ Añadir manualmente otra farmacia de ${localidad} (${filtradasOrdenadas.length})`}
                    </option>
                    {filtradasOrdenadas.map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.nombre} — {f.direccion}
                      </option>
                    ))}
                  </select>
                </div>
              )}


              {filtradasOrdenadas.length === 0 && (
                <p
                  style={{
                    background: "#fef3c7",
                    border: "1px solid #f59e0b",
                    borderRadius: 10,
                    padding: 10,
                    fontSize: 13,
                  }}
                >
                  No hay {modoSoloGuardia ? "guardias registradas hoy" : "farmacias"} en{" "}
                  <b>{localidad}</b>.
                </p>
              )}

              {seleccionadasLista.map((f, idx) => {
                const solicitud = solicitudesPorKey[f.key];
                const yaEnviada = Boolean(solicitud);
                const yaRespondida =
                  solicitud?.estado === "respondido" || Boolean(solicitud?.responded_at);
                const expiraMs = solicitud
                  ? new Date(solicitud.created_at).getTime() + TIMEOUT_MINUTOS * 60 * 1000
                  : 0;
                const restanteMs = solicitud ? expiraMs - ahoraMs : 0;
                const caducada = yaEnviada && !yaRespondida && restanteMs <= 0;
                const positiva = yaRespondida && tieneRespuestaPositiva(solicitud);
                const tiempos = ubicacion ? tiemposPorKey[f.key] : undefined;

                return (
                  <div
                    key={f.key}
                    style={{
                      position: "relative",
                      border: "2.5px solid #16a34a",
                      borderRadius: 10,
                      padding: 10,
                      marginTop: 8,
                      marginBottom: 0,
                      display: "flex",
                      gap: 0,
                      boxSizing: "border-box",
                      minHeight: 150,
                      alignItems: "stretch",
                      background: "#f0fdf4",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: 4,
                        left: 4,
                        background: "#16a34a",
                        color: "#fff",
                        width: 20,
                        height: 20,
                        minWidth: 20,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "bold",
                        fontSize: 11,
                        zIndex: 2,
                      }}
                    >
                      {idx + 1}
                    </div>
                    <button
                      type="button"
                      onClick={() => quitarFarmacia(f.key)}
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        background: "none",
                        border: "none",
                        fontSize: 16,
                        zIndex: 3,
                        padding: 2,
                        lineHeight: 1,
                        cursor: "pointer",
                      }}
                    >
                      ❌
                    </button>

                    <div
                      style={{
                        flex: "1 1 50%",
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 8,
                        padding: "8px 10px 4px 18px",
                        borderRight: "1.5px solid #ccc",
                      }}
                    >
                      <div
                        style={{
                          color: "#dc2626",
                          fontWeight: "bold",
                          fontSize: 14,
                          textAlign: "center",
                          borderBottom: "1.5px solid #dc2626",
                          paddingBottom: 4,
                        }}
                      >
                        Productos
                      </div>
                      <div
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          gap: 8,
                          fontSize: 14,
                          lineHeight: 1.4,
                        }}
                      >
                        {productos.length === 0 ? (
                          <div
                            style={{
                              textAlign: "center",
                              color: "#666",
                              fontSize: 12,
                              padding: "10px 0",
                            }}
                          >
                            Sin productos todavía.
                            <br />
                            Escribe arriba y toca +
                          </div>
                        ) : (
                          productos.map((prod, pi) => {
                            const ic = iconoEstadoProducto(solicitud?.respuestas?.[prod]);
                            return (
                              <div
                                key={`${prod}-${pi}`}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  gap: 6,
                                  padding: "7px 0",
                                  borderBottom: "1px solid #e5e7eb",
                                }}
                              >
                                <span style={{ flex: 1, textAlign: "left" }}>
                                  <b>{pi + 1}.</b> {prod}
                                </span>
                                <span
                                  style={{
                                    color: ic.color,
                                    fontSize: 14,
                                    minWidth: 22,
                                    textAlign: "center",
                                    fontWeight: "bold",
                                  }}
                                >
                                  {ic.texto}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                      <div
                        style={{
                          color: positiva
                            ? "#166534"
                            : caducada || (yaRespondida && !positiva)
                            ? "#991b1b"
                            : "#dc2626",
                          fontWeight: "bold",
                          fontSize: 12,
                          textAlign: "center",
                          borderTop: "1.5px solid #dc2626",
                          paddingTop: 6,
                        }}
                      >
                        {!yaEnviada
                          ? "Pendiente de consultar"
                          : yaRespondida
                          ? positiva
                            ? "✅ Disponible"
                            : "❌ Sin stock"
                          : caducada
                          ? "⏰ Sin respuesta (15 min)"
                          : `⏳ Esperando (${formatearRestante(restanteMs)})`}
                      </div>
                    </div>

                    <div
                      style={{
                        flex: "1 1 50%",
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 6,
                        padding: "4px 10px 4px 10px",
                      }}
                    >
                      <div
                        style={{
                          color: "#16a34a",
                          fontWeight: "bold",
                          fontSize: 14,
                          textAlign: "center",
                          borderBottom: "1.5px solid #16a34a",
                          paddingBottom: 4,
                        }}
                      >
                        {f.nombre}
                      </div>
                      <div>
                        <span
                          style={{
                            fontSize: 11,
                            lineHeight: 1.3,
                            display: "block",
                            marginTop: 6,
                          }}
                        >
                          {f.direccionMostrar} - {f.localidad}
                        </span>
                        {f.horarioExtra && (
                          <span
                            style={{
                              fontSize: 11,
                              color: "#0369a1",
                              fontWeight: "bold",
                              display: "block",
                              marginTop: 4,
                            }}
                          >
                            🕒 {f.horarioExtra}
                          </span>
                        )}
                        {ubicacion && tiempos && (tiempos.cocheMin || tiempos.andandoMin) && (
                          <span
                            style={{
                              fontSize: 11,
                              color: "#166534",
                              fontWeight: "bold",
                              display: "block",
                              marginTop: 4,
                            }}
                          >
                            {tiempos.cocheMin ? `🚗 ${tiempos.cocheMin} min` : ""}
                            {tiempos.cocheMin && tiempos.andandoMin ? " · " : ""}
                            {tiempos.andandoMin ? `🚶 ${tiempos.andandoMin} min` : ""}
                          </span>
                        )}
                        {solicitud?.nota_farmacia && (
                          <span
                            style={{
                              fontSize: 11,
                              color: "#334155",
                              display: "block",
                              marginTop: 4,
                            }}
                          >
                            📝 {solicitud.nota_farmacia}
                          </span>
                        )}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {positiva && solicitud && (
                          <button
                            type="button"
                            onClick={() => contactoWhatsApp(f, solicitud)}
                            style={{
                              background: "#25D366",
                              color: "#fff",
                              border: "none",
                              padding: "8px 6px",
                              borderRadius: 8,
                              fontWeight: "bold",
                              fontSize: 11,
                              width: "100%",
                              cursor: "pointer",
                            }}
                          >
                            💬 Conectar por WhatsApp
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (!pedirCiudad()) return;
                            window.open(construirUrlGoogleMaps(f), "_blank");
                          }}
                          style={{
                            background: "#b3e0ff",
                            color: "#0369a1",
                            border: "1.5px solid #0369a1",
                            padding: "6px 5px",
                            borderRadius: 8,
                            fontWeight: "bold",
                            width: "100%",
                            fontSize: 11,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 4,
                            cursor: "pointer",
                          }}
                        >
                          <span style={{ display: "inline-flex", alignItems: "center" }}>
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#0369a1"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 21s-6.5-5.5-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.5 12 21 12 21z" />
                            </svg>
                          </span>
                          Cómo llegar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {seleccionadasLista.length > 0 && (
                <button
                  type="button"
                  disabled={enviandoConsulta}
                  onClick={consultarSeleccionadas}
                  style={{
                    width: "100%",
                    marginTop: 10,
                    padding: "14px 10px",
                    borderRadius: 12,
                    border: "none",
                    background: enviandoConsulta ? "#9ca3af" : "#16a34a",
                    color: "#fff",
                    fontWeight: "bold",
                    fontSize: 16,
                    cursor: enviandoConsulta ? "not-allowed" : "pointer",
                  }}
                >
                  {enviandoConsulta
                    ? "Enviando consulta..."
                    : seleccionadasLista.length === 1
                    ? "Consultar esta farmacia"
                    : `Consultar estas ${seleccionadasLista.length} farmacias`}
                </button>
              )}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button
              type="button"
              onClick={verGuardiasHoy}
              style={{
                flex: 1,
                padding: 8,
                borderRadius: 10,
                fontWeight: "bold",
                background: modoSoloGuardia ? "#bfdbfe" : "#dbeafe",
                border: "1.5px solid #0090ff",
                fontSize: 13,
                color: "#000",
                cursor: "pointer",
              }}
            >
              🌙 Farmacias de guardia →
              <br />
              <span style={{ fontWeight: "normal", fontSize: 11 }}>
                Ver guardias oficiales de hoy
              </span>
            </button>
            <button
              type="button"
              onClick={verFarmaciasDiurnas}
              style={{
                flex: 1,
                padding: 8,
                borderRadius: 10,
                fontWeight: "bold",
                background: !modoSoloGuardia ? "#bbf7d0" : "#e6f7ee",
                border: "1.5px solid #16a34a",
                fontSize: 13,
                color: "#000",
                cursor: "pointer",
              }}
            >
              Farmacias diurnas →
              <br />
              <span style={{ fontWeight: "normal", fontSize: 11 }}>
                Listado completo por cercanía
              </span>
            </button>
          </div>

          <div
            style={{
              background: "#e6f7ee",
              border: "1.5px solid #16a34a",
              borderRadius: 10,
              padding: "6px 8px 8px",
              marginTop: 8,
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              gap: 8,
              boxShadow: "none",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: "0 0 42%", minWidth: 0 }}>
              <button
                type="button"
                onClick={() =>
                  window.open(
                    `https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(
                      "Hola FarmaCerca 24h, tengo una duda, ¿me ayudáis?"
                    )}`,
                    "_blank"
                  )
                }
                style={{
                  width: "100%",
                  background: "#fff",
                  color: "#16a34a",
                  border: "1.5px solid #16a34a",
                  padding: "9px 4px",
                  borderRadius: 8,
                  fontWeight: "bold",
                  fontSize: 12,
                  whiteSpace: "nowrap",
                  boxShadow: "none",
                  cursor: "pointer",
                }}
              >
                💬 Chat de ayuda →
              </button>
              <a
                href={`mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent(
                  "Duda FarmaCerca 24h"
                )}&body=${encodeURIComponent("Hola FarmaCerca 24h, tengo una duda: ")}`}
                style={{
                  width: "100%",
                  background: "#fff",
                  color: "#0369a1",
                  border: "1.5px solid #0369a1",
                  padding: "9px 2px",
                  borderRadius: 8,
                  fontWeight: "bold",
                  fontSize: 10,
                  whiteSpace: "nowrap",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 3,
                  boxSizing: "border-box",
                  boxShadow: "none",
                }}
              >
                ✉️ {EMAIL_CONTACTO} →
              </a>
            </div>
            <img
              src="/logo.png"
              alt="FarmaCerca 24h - A un mensaje de ti"
              style={{
                flex: 1,
                minWidth: 0,
                width: "100%",
                height: "78px",
                objectFit: "contain",
                display: "block",
                mixBlendMode: "multiply",
                background: "transparent",
                boxShadow: "none",
                filter: "none",
              }}
            />
          </div>
        </>
      )}

      {vista === "farmacia" && (
        <div>
          <p style={{ background: "#e0f2fe", padding: 10, borderRadius: 10, fontSize: 13 }}>
            🏪 <b>Vista FARMACIA (Pruebas sin Meta)</b>
            <br />
            Aquí aparecen las consultas que acabas de enviar como cliente. Abre la encuesta de cada farmacia para responder producto por producto.
          </p>
          {Object.keys(solicitudesPorKey).length === 0 ? (
            <p style={{ fontSize: 13, color: "#666", textAlign: "center", padding: 12 }}>
              Todavía no has enviado ninguna consulta. Pulsa primero el botón verde en la vista de cliente.
            </p>
          ) : (
            seleccionadasLista
              .filter((f) => Boolean(solicitudesPorKey[f.key]))
              .map((f, idx) => {
                const sol = solicitudesPorKey[f.key];
                const urlEncuesta = `/responder/${sol.id}`;
                return (
                  <div
                    key={f.key}
                    style={{
                      border: "1.5px solid #16a34a",
                      background: "#f0fdf4",
                      borderRadius: 12,
                      padding: 10,
                      marginTop: 10,
                    }}
                  >
                    <b>
                      {idx + 1}. {f.nombre} ({f.localidad})
                    </b>
                    <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
                      Estado: <b>{sol.estado || "pendiente"}</b>
                    </div>
                    <a
                      href={urlEncuesta}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: "block",
                        marginTop: 8,
                        textAlign: "center",
                        padding: 10,
                        background: "#16a34a",
                        color: "#fff",
                        borderRadius: 8,
                        fontWeight: "bold",
                        textDecoration: "none",
                        fontSize: 13,
                      }}
                    >
                      📋 Abrir encuesta de esta farmacia
                    </a>
                  </div>
                );
              })
          )}
        </div>
      )}

      <footer style={{ textAlign: "center", padding: "12px 0 6px" }}>
        <div
          style={{
            background: "#e6f7ee",
            border: "1.5px solid #16a34a",
            borderRadius: 16,
            padding: 8,
            margin: "8px 0",
            fontWeight: "bold",
            fontSize: 13,
          }}
        >
          Aviso Legal &nbsp;•&nbsp; Privacidad &nbsp;•&nbsp; Términos &nbsp;•&nbsp; Cookies
        </div>
        <p style={{ fontSize: 12 }}>
          Farmacerca 24 h solo informa de disponibilidad.
          <br />
          La venta y dispensación la realiza la farmacia autorizada.
        </p>
        <p style={{ fontSize: 11, color: "#666" }}>
          {farmaciasItems.length} farmacias • {localidades.length} ciudades y pedanías
        </p>
      </footer>

      <ModalesAcceso
        mostrarCompartir={mostrarCompartir}
        mostrarDescargar={mostrarDescargar}
        urlActual={urlActual}
        onCerrarCompartir={() => setMostrarCompartir(false)}
        onCerrarDescargar={() => setMostrarDescargar(false)}
        onCompartido={marcarCompartido}
      />
    </main>
  );
}
