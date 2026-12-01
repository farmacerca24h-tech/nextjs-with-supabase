import { useState } from "react";

type Farmacia = {
  id: number;
  nombre: string;
  localidad: string;
  direccion: string;
  telefono: string;
  diurno: boolean;
  guardia: boolean;
  festivo: boolean;
};

const farmacias: Farmacia[] = [
  {
    id: 1,
    nombre: "Farmacia Casarabonela",
    localidad: "Casarabonela",
    direccion: "Calle Real 12, Casarabonela",
    telefono: "952 456 789",
    diurno: true,
    guardia: false,
    festivo: false,
  },
  {
    id: 2,
    nombre: "Farmacia El Burgo",
    localidad: "El Burgo",
    direccion: "Calle Málaga 5, El Burgo",
    telefono: "952 456 790",
    diurno: true,
    guardia: false,
    festivo: false,
  },
  {
    id: 3,
    nombre: "Farmacia Alozaina",
    localidad: "Alozaina",
    direccion: "Plaza del Ayuntamiento 3, Alozaina",
    telefono: "952 456 791",
    diurno: false,
    guardia: true,
    festivo: false,
  },
  {
    id: 4,
    nombre: "Farmacia Yunquera",
    localidad: "Yunquera",
    direccion: "Calle Calvario 8, Yunquera",
    telefono: "952 456 792",
    diurno: false,
    guardia: false,
    festivo: true,
  },
  {
    id: 5,
    nombre: "Farmacia Tolox",
    localidad: "Tolox",
    direccion: "Calle Iglesia 10, Tolox",
    telefono: "952 456 793",
    diurno: true,
    guardia: false,
    festivo: false,
  },
];

export default function FarmaCerca() {
  const [vista, setVista] = useState<"cliente" | "compartir" | "descargar">("cliente");
  const [mostrarCompartir, setMostrarCompartir] = useState(false);
  const [mostrarDescargar, setMostrarDescargar] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const enlaceApp = "https://farmacercasierra.es";
  const textoCompartir = "Mira FarmaCerca, las farmacias de guardia de la Sierra de las Nieves siempre actualizadas: " + enlaceApp;

  const getHorarioTexto = (f: Farmacia) => {
    if (f.festivo) return "Horario festivo";
    if (f.guardia) return "Horario de guardia";
    return "Horario diurno";
  };

  // ---------- VOLVER AL INICIO / ATRÁS ----------
  const volverAlInicio = () => {
    setMostrarCompartir(false);
    setMostrarDescargar(false);
    setVista("cliente");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------- COMPARTIR ----------
  const compartirWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir)}`, "_blank");
  };

  const compartirFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(enlaceApp)}`, "_blank");
  };

  const compartirInstagram = async () => {
    try {
      await navigator.clipboard.writeText(textoCompartir);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {}
    window.open("https://www.instagram.com/", "_blank");
  };

  const compartirTikTok = async () => {
    try {
      await navigator.clipboard.writeText(textoCompartir);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {}
    window.open("https://www.tiktok.com/", "_blank");
  };

  const compartirTelegram = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(enlaceApp)}&text=${encodeURIComponent(textoCompartir)}`, "_blank");
  };

  const compartirCorreo = () => {
    window.location.href = `mailto:?subject=${encodeURIComponent("FarmaCerca - Farmacias de guardia")}&body=${encodeURIComponent(textoCompartir)}`;
  };

  const copiarEnlace = async () => {
    try {
      await navigator.clipboard.writeText(enlaceApp);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {}
  };

  const disponibles = farmacias.filter((f) => f.diurno || f.guardia || f.festivo);

  return (
    <div style={{ fontFamily: "system-ui", background: "#f8f8f8", minHeight: "100vh", paddingBottom: 90 }}>
      {/* CABECERA */}
      <div style={{ background: "#16a34a", color: "white", padding: 18, textAlign: "center" }}>
        <h1 style={{ margin: 0 }}>💊 FarmaCerca</h1>
        <p style={{ margin: "6px 0 0" }}>Farmacias de guardia - Sierra de las Nieves</p>
      </div>

      {/* BOTONES PRINCIPALES */}
      <div style={{ display: "flex", gap: 10, padding: 14 }}>
        <button onClick={() => setMostrarCompartir(true)} style={{ flex: 1, padding: 12, borderRadius: 12, border: "none", background: "#22c55e", color: "white", fontWeight: "bold" }}>
          📤 Compartir
        </button>
        <button onClick={() => setMostrarDescargar(true)} style={{ flex: 1, padding: 12, borderRadius: 12, border: "none", background: "#2563eb", color: "white", fontWeight: "bold" }}>
          ⬇️ Descargar
        </button>
      </div>

      {/* DISPONIBLES AHORA + HORARIO EN NEGRITA */}
      <div style={{ padding: "0 14px" }}>
        <h2 style={{ fontSize: 19, margin: "6px 0 12px" }}>
          Disponibles ahora -{" "}
          {disponibles.length > 0 ? (
            <b>{getHorarioTexto(disponibles[0])}</b>
          ) : (
            <b>Horario diurno</b>
          )}
        </h2>

        {/* LISTA DE FARMACIAS - NO SE BORRA NADA */}
        {farmacias.map((f) => (
          <div key={f.id} style={{ background: "white", borderRadius: 14, padding: 14, marginBottom: 12, border: "1px solid #e5e5e5" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <b style={{ fontSize: 17 }}>{f.nombre}</b>
              <span style={{ fontSize: 12, background: f.guardia ? "#fef3c7" : f.festivo ? "#fee2e2" : "#dcfce7", padding: "4px 8px", borderRadius: 20, fontWeight: "bold" }}>
                {getHorarioTexto(f)}
              </span>
            </div>
            <p style={{ margin: "8px 0 2px", color: "#444" }}>{f.localidad} - {f.direccion}</p>
            <p style={{ margin: "2px 0 10px", color: "#444" }}>📞 {f.telefono}</p>
            <div style={{ display: "flex", gap: 8 }}>
              <a href={`tel:${f.telefono.replaceAll(" ", "")}`} style={{ flex: 1, textAlign: "center", background: "#16a34a", color: "white", padding: 10, borderRadius: 10, textDecoration: "none", fontWeight: "bold" }}>
                Llamar
              </a>
              <a href={`https://www.google.com/maps/search/${encodeURIComponent(f.nombre + " " + f.localidad)}`} target="_blank" rel="noreferrer" style={{ flex: 1, textAlign: "center", background: "#f3f4f6", color: "#111", padding: 10, borderRadius: 10, textDecoration: "none", fontWeight: "bold" }}>
                Cómo llegar
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL COMPARTIR */}
      {mostrarCompartir && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", zIndex: 50 }}>
          <div style={{ background: "white", width: "100%", borderRadius: "20px 20px 0 0", padding: 18, maxHeight: "85vh", overflowY: "auto" }}>
            <h3 style={{ marginTop: 0 }}>Compartir FarmaCerca</h3>
            <p style={{ color: "#555", fontSize: 14 }}>Elige dónde quieres compartirlo. Si te sales de la app, abajo tienes el botón para volver.</p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {/* WHATSAPP */}
              <button onClick={compartirWhatsApp} style={{ background: "#dcfce7", border: "1px solid #86efac", padding: 14, borderRadius: 12, fontWeight: "bold" }}>💬 WhatsApp</button>
              {/* FACEBOOK */}
              <button onClick={compartirFacebook} style={{ background: "#dbeafe", border: "1px solid #93c5fd", padding: 14, borderRadius: 12, fontWeight: "bold" }}>📘 Facebook</button>
              {/* INSTAGRAM */}
              <button onClick={compartirInstagram} style={{ background: "#fce7f3", border: "1px solid #f9a8d4", padding: 14, borderRadius: 12, fontWeight: "bold" }}>📸 Instagram</button>
              {/* TIKTOK - AMARILLO CLARITO CON BORDE AMARILLO MÁS OSCURO */}
              <button onClick={compartirTikTok} style={{ background: "#fefce8", border: "2px solid #eab308", padding: 14, borderRadius: 12, fontWeight: "bold", color: "#111" }}>🎵 TikTok</button>
              {/* TELEGRAM */}
              <button onClick={compartirTelegram} style={{ background: "#e0f2fe", border: "1px solid #7dd3fc", padding: 14, borderRadius: 12, fontWeight: "bold" }}>✈️ Telegram</button>
              {/* CORREO */}
              <button onClick={compartirCorreo} style={{ background: "#e0e7ff", border: "1px solid #a5b4fc", padding: 14, borderRadius: 12, fontWeight: "bold" }}>✉️ Correo</button>
              {/* COPIAR ENLACE */}
              <button onClick={copiarEnlace} style={{ background: "#f3f4f6", border: "1px solid #d1d5db", padding: 14, borderRadius: 12, fontWeight: "bold", gridColumn: "span 2" }}>🔗 Copiar enlace</button>
            </div>

            {copiado && <p style={{ textAlign: "center", color: "#16a34a", fontWeight: "bold" }}>✅ Copiado, ya lo puedes pegar</p>}

            <button onClick={volverAlInicio} style={{ width: "100%", marginTop: 14, padding: 12, borderRadius: 12, border: "none", background: "#111827", color: "white", fontWeight: "bold" }}>
              ← Volver al inicio
            </button>
            <button onClick={() => setMostrarCompartir(false)} style={{ width: "100%", marginTop: 8, padding: 12, borderRadius: 12, border: "1px solid #ddd", background: "white" }}>
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* MODAL DESCARGAR */}
      {mostrarDescargar && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", zIndex: 50 }}>
          <div style={{ background: "white", width: "100%", borderRadius: "20px 20px 0 0", padding: 18 }}>
            <h3 style={{ marginTop: 0 }}>Descargar FarmaCerca</h3>
            <p>Guarda la app en tu móvil desde el menú de tu navegador: Compartir → Añadir a pantalla de inicio.</p>
            <button onClick={volverAlInicio} style={{ width: "100%", padding: 12, borderRadius: 12, border: "none", background: "#111827", color: "white", fontWeight: "bold" }}>← Volver al inicio</button>
            <button onClick={() => setMostrarDescargar(false)} style={{ width: "100%", marginTop: 8, padding: 12, borderRadius: 12, border: "1px solid #ddd", background: "white" }}>Cerrar</button>
          </div>
        </div>
      )}

      {/* BARRA FIJA VOLVER AL INICIO / ATRÁS - SIEMPRE VISIBLE CUANDO TE SALES AL COMPARTIR */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "white", borderTop: "1px solid #e5e5e5", padding: "10px 14px", display: "flex", gap: 10, zIndex: 40 }}>
        <button onClick={volverAlInicio} style={{ flex: 1, padding: 12, borderRadius: 12, border: "none", background: "#111827", color: "white", fontWeight: "bold" }}>
          ← Volver al inicio
        </button>
        <button onClick={() => window.history.back()} style={{ padding: "12px 18px", borderRadius: 12, border: "1px solid #ddd", background: "#f9fafb", fontWeight: "bold" }}>
          Atrás
        </button>
      </div>
    </div>
  );
}
