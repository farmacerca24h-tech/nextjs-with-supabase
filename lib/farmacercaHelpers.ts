
export type FarmaciaRow = {
  pharmacy_key: string;
  titular: string;
  direccion: string;
  codigo_postal: string;
  localidad: string;
  sector: string;
  horario_habitual: string;
  service_status: string;
  lat: number | null;
  lng: number | null;
};

export type GuardiaRow = {
  id: number;
  fecha: string;
  localidad: string;
  sector: string;
  direccion: string;
  tipo_guardia: string;
  horario: string;
  titular: string;
};

export type FarmaciaItem = {
  key: string;
  nombre: string;
  localidad: string;
  direccion: string;
  direccionMostrar: string;
  horarioExtra: string;
  esGuardia: boolean;
  lat: number | null;
  lng: number | null;
};

export type Coordenadas = {
  lat: number;
  lng: number;
};

export type TiemposViaje = {
  cocheMin: number | null;
  andandoMin: number | null;
};

export const TELEFONO_PRUEBA = "34634467345";
export const EMAIL_CONTACTO = "contacto@farmacerca24h.es";

export const PALABRAS_NO_PRODUCTO = [
  "hola", "gracias", "adios", "buenos dias", "buenas tardes", "buenas noches",
  "que tal", "como estas", "casa", "coche", "perro", "gato", "hijo", "hija",
  "marido", "mujer", "novio", "novia", "amigo", "amiga", "quiero", "necesito",
  "me hace falta", "tengo", "tienes", "vale", "ok", "si", "no", "por favor",
  "ayuda", "duda", "cuanto vale", "cuanto cuesta", "donde estas", "donde esta",
  "abierto", "cerrado", "horario", "telefono", "direccion", "cuando", "porque",
  "para que", "jajaja", "jeje", "prueba", "test", "asdf", "123", "xxx",
];

export const FESTIVOS_LOCALES: Record<string, string[]> = {
  "Málaga": ["19/8", "8/9"],
  "Coín": ["4/5", "1/6"],
  "Guaro": ["18/5", "31/8"],
  "Alhaurín de la Torre": ["20/1", "24/6"],
  "Alhaurín el Grande": ["29/5", "1/6"],
  "Comares": ["12/1", "25/5"],
  "Antequera": ["21/8", "8/9"],
  "Villanueva de Algaidas": ["15/5", "8/9"],
  "Campillos": ["10/7", "17/8"],
  "Jimera de Líbar": ["7/8", "10/8"],
  "Ronda": ["24/1", "3/9"],
  "Yunquera": ["4/6", "7/10"],
  "Montecorto": ["16/7", "16/10"],
  "Pujerra": ["13/6", "3/11"],
  "Faraján": ["10/8", "9/12"],
  "Júzcar": ["19/3", "6/4"],
  "Benadalid": ["27/4", "7/10"],
  "Carratraca": ["17/8", "7/9"],
  "Marbella": ["11/6", "19/10"],
  "Torremolinos": ["16/7", "29/9"],
  "Benalmádena": ["24/6", "16/7"],
  "Benalmádena Costa": ["24/6", "16/7"],
  "Arroyo de la Miel": ["24/6", "16/7"],
  "Fuengirola": ["16/7", "7/10"],
  "Mijas": ["8/9", "15/10"],
  "Mijas Costa": ["8/9", "15/10"],
  "Las Lagunas": ["8/9", "15/10"],
  "Vélez-Málaga": ["24/6", "29/9"],
  "Torre del Mar": ["24/6", "29/9"],
  "Caleta de Vélez": ["24/6", "29/9"],
  "Almayate": ["24/6", "29/9"],
  "Benajarafe": ["24/6", "29/9"],
  "Torre de Benagalbón": ["24/6", "29/9"],
  "Almáchar": ["4/5", "27/7"],
  "Torrox": ["5/8", "2/10"],
  "Nerja": ["15/5", "24/6"],
  "Rincón de la Victoria": ["2/2", "16/7"],
  "Cuevas del Becerro": ["7/1", "31/8"],
  "Pizarra": ["15/5", "19/8"],
  "Campanillas": ["19/8", "8/9"],
  "Álora": ["7/8", "8/9"],
  "Estepona": ["15/5", "16/7"],
  "San Pedro Alcántara": ["11/6", "19/10"],
  "Benahavís": ["17/8", "7/10"],
  "El Burgo": ["6/4", "28/8"],
};

export const FESTIVOS_GENERALES = [
  "1/1", "6/1", "28/2", "2/4", "3/4", "1/5",
  "15/8", "12/10", "2/11", "7/12", "8/12", "25/12",
];

export function normalizarTexto(s: string): string {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

export function getAhoraMadrid(): {
  fecha: string;
  horaDecimal: number;
  diaMes: string;
} {
  const ahora = new Date();
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(ahora);
  const getPart = (t: string) => partes.find((p) => p.type === t)?.value || "00";
  const horaDecimal = Number(getPart("hour")) + Number(getPart("minute")) / 60;
  const fecha = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
  const diaMes = `${Number(getPart("day"))}/${Number(getPart("month"))}`;
  return { fecha, horaDecimal, diaMes };
}

export function getFechaGuardiaActivaMadrid(): string {
  const { fecha, horaDecimal } = getAhoraMadrid();
  if (horaDecimal < 9.5) {
    const d = new Date(`${fecha}T12:00:00`);
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  }
  return fecha;
}

function limpiarCalle(direccion: string): string {
  return normalizarTexto(direccion)
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(calle|c\/|c\.|avenida|avda\.?|av\.?|plaza|pza\.?|paseo|ps\.?|carretera|ctra\.?|camino|cmno\.?|urbanizacion|urb\.?|numero|num\.?|nº|n°|local|lcal|bajo|edif\.?|edificio|blq\.?|bloque|de|del|la|las|el|los)\b/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extraerNumeroPortal(direccion: string): string | null {
  const match = (direccion || "").match(/\b(\d{1,4})\b/);
  return match ? match[1] : null;
}

export function buscarCoordsEnDirectorio(
  guardia: GuardiaRow,
  farmaciasDb: FarmaciaRow[]
): { lat: number | null; lng: number | null } {
  const locG = normalizarTexto(guardia.localidad);
  const calleG = limpiarCalle(guardia.direccion);
  const numG = extraerNumeroPortal(guardia.direccion);
  const tokensG = calleG.split(" ").filter((t) => t.length >= 3 && !/^\d+$/.test(t));

  if (tokensG.length === 0) return { lat: null, lng: null };

  const candidatas = farmaciasDb.filter(
    (f) => f.lat !== null && f.lng !== null && normalizarTexto(f.localidad) === locG
  );

  let mejor: FarmaciaRow | null = null;
  let mejorPuntos = 0;

  for (const f of candidatas) {
    const calleF = limpiarCalle(f.direccion);
    const numF = extraerNumeroPortal(f.direccion);
    if (numG && numF && numG !== numF) continue;

    const tokensF = new Set(
      calleF.split(" ").filter((t) => t.length >= 3 && !/^\d+$/.test(t))
    );
    const coincidencias = tokensG.filter((t) => tokensF.has(t)).length;
    if (coincidencias === 0) continue;

    const ratio = coincidencias / tokensG.length;
    const bonusNum = numG && numF && numG === numF ? 0.5 : 0;
    const puntos = ratio + bonusNum;

    if (ratio >= 0.6 && puntos > mejorPuntos) {
      mejorPuntos = puntos;
      mejor = f;
    }
  }

  return mejor ? { lat: mejor.lat, lng: mejor.lng } : { lat: null, lng: null };
}

export function distanciaKm(a: Coordenadas, b: Coordenadas): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinLng *
      sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export async function obtenerTiemposOSRM(
  origen: Coordenadas,
  destino: Coordenadas
): Promise<TiemposViaje> {
  const coords = `${origen.lng},${origen.lat};${destino.lng},${destino.lat}`;
  const consultar = async (url: string): Promise<number | null> => {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      const seg = data?.routes?.[0]?.duration;
      return typeof seg === "number" ? Math.max(1, Math.round(seg / 60)) : null;
    } catch {
      return null;
    }
  };

  const [cocheMin, andandoMin] = await Promise.all([
    consultar(
      `https://routing.openstreetmap.de/routed-car/route/v1/driving/${coords}?overview=false`
    ),
    consultar(
      `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${coords}?overview=false`
    ),
  ]);

  return { cocheMin, andandoMin };
}

export function construirUrlGoogleMaps(item: FarmaciaItem): string {
  if (item.lat !== null && item.lng !== null) {
    return `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`;
  }
  const direccionLimpia = item.direccion.replace(/\([^)]*\)/g, "").trim();
  const query = `Farmacia, ${direccionLimpia}, ${item.localidad}, Málaga`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
