'use client'
import { useState } from 'react'

// ============ INFORMACIÓN DE LAS FARMACIAS - NO BORRAR ============
type Farmacia = {
  id: number
  nombre: string
  localidad: string
  direccion: string
  telefono: string
  horario: string
  guardia: boolean
  festivo: boolean
}

const FARMACIAS: Farmacia[] = [
  { id: 1, nombre: 'Farmacia Casarabonela Centro', localidad: 'Casarabonela', direccion: 'Calle Real, 12 - Casarabonela, Málaga', telefono: '952 456 123', horario: '09:00 - 14:00 / 17:00 - 20:00', guardia: true, festivo: false },
  { id: 2, nombre: 'Farmacia La Joya', localidad: 'Casarabonela', direccion: 'Calle La Joya, 5 - Casarabonela', telefono: '952 456 456', horario: '09:00 - 14:00 / 17:00 - 20:00', guardia: false, festivo: false },
  { id: 3, nombre: 'Farmacia El Burgo', localidad: 'El Burgo', direccion: 'Calle Iglesia, 8 - El Burgo', telefono: '952 456 789', horario: '09:00 - 14:00 / 17:00 - 20:00', guardia: false, festivo: false },
  { id: 4, nombre: 'Farmacia Alozaina', localidad: 'Alozaina', direccion: 'Plaza del Ayuntamiento, 1 - Alozaina', telefono: '952 456 321', horario: '09:00 - 14:00 / 17:00 - 20:00', guardia: false, festivo: true },
  { id: 5, nombre: 'Farmacia Yunquera', localidad: 'Yunquera', direccion: 'Calle Calvario, 3 - Yunquera', telefono: '952 456 654', horario: '09:00 - 14:00 / 17:00 - 20:00', guardia: false, festivo: false },
]

const FESTIVOS = ['2026-01-01', '2026-01-06', '2026-02-28', '2026-05-01', '2026-08-15', '2026-12-08', '2026-12-25']

export default function Page() {
  const [vista, setVista] = useState<'inicio' | 'compartir' | 'descargar'>('inicio')
  const [busqueda, setBusqueda] = useState('')
  const [copiado, setCopiado] = useState(false)

  const ahora = new Date()
  const hoyStr = ahora.toISOString().slice(0, 10)
  const hora = ahora.getHours()
  const esFestivo = FESTIVOS.includes(hoyStr) || ahora.getDay() === 0
  const esGuardia = hora >= 20 || hora < 9
  const esDiurno = !esFestivo && !esGuardia

  // Texto que pediste en negrita después de "Ahora disponibles."
  const textoHorario = esFestivo ? 'Horario festivo' : esGuardia ? 'Horario de guardia' : 'Horario diurno'

  const filtradas = FARMACIAS.filter(f =>
    (f.nombre + f.localidad + f.direccion).toLowerCase().includes(busqueda.toLowerCase())
  )

  const urlApp = 'https://farmacercas.es'
  const textoCompartir = `FarmaCerca - Farmacias de guardia en Casarabonela y alrededores. Ahora disponibles. ${textoHorario}. Mira aquí: ${urlApp}`

  const volverAlInicio = () => {
    setVista('inicio')
    setCopiado(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const copiarEnlace = async () => {
    try { await navigator.clipboard.writeText(urlApp) } catch {}
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  const compartirWhatsApp = () => window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir)}`, '_blank')
  const compartirFacebook = () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(urlApp)}`, '_blank')
  const compartirTelegram = () => window.open(`https://t.me/share/url?url=${encodeURIComponent(urlApp)}&text=${encodeURIComponent(textoCompartir)}`, '_blank')
  const compartirCorreo = () => window.location.href = `mailto:?subject=${encodeURIComponent('FarmaCerca - Farmacias disponibles')}&body=${encodeURIComponent(textoCompartir)}`
  const compartirInstagram = async () => { await copiarEnlace(); window.open('https://www.instagram.com/', '_blank') }
  // TikTok no deja compartir directo, por eso copia y abre TikTok
  const compartirTikTok = async () => { await copiarEnlace(); window.open('https://www.tiktok.com/', '_blank') }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 16, paddingBottom: 90, fontFamily: 'system-ui, sans-serif', background: '#f8fafc', minHeight: '100vh' }}>
      
      {/* CABECERA */}
      <div style={{ background: '#16a34a', color: 'white', borderRadius: 16, padding: 20, textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 28 }}>💊 FarmaCerca</h1>
        <p style={{ margin: '6px 0 0', opacity: 0.9 }}>Farmacias cerca de ti - Casarabonela</p>
      </div>

      {/* BUSCADOR */}
      <input
        value={busqueda}
        onChange={e => setBusqueda(e.target.value)}
        placeholder="Buscar farmacia o pueblo..."
        style={{ width: '100%', boxSizing: 'border-box', marginTop: 14, padding: '12px 14px', borderRadius: 12, border: '1px solid #cbd5e1', fontSize: 15 }}
      />

      {/* AQUÍ VA EL CAMBIO QUE PEDISTE: HORARIO EN NEGRITA DESPUÉS DE "Ahora disponibles." */}
      <h2 style={{ fontSize: 19, margin: '18px 0 8px' }}>
        Ahora disponibles. <strong>{textoHorario}</strong>
      </h2>
      <p style={{ margin: '0 0 12px', color: '#475569', fontSize: 13 }}>
        Hoy {ahora.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })} - {ahora.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
      </p>

      {/* LISTA DE FARMACIAS - TODA LA INFORMACIÓN */}
      {filtradas.map(f => (
        <div key={f.id} style={{ background: 'white', borderRadius: 14, padding: 14, marginBottom: 12, border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <strong style={{ fontSize: 16 }}>{f.nombre}</strong>
            <span style={{ fontSize: 11, background: f.guardia ? '#dcfce7' : f.festivo ? '#fef9c3' : '#f1f5f9', padding: '4px 8px', borderRadius: 20, border: '1px solid #cbd5e1' }}>
              {f.festivo ? 'Festivo' : f.guardia ? 'De guardia' : 'Diurno'}
            </span>
          </div>
          <p style={{ margin: '8px 0 4px', color: '#334155', fontSize: 14 }}>📍 {f.direccion}</p>
          <p style={{ margin: '4px 0', color: '#334155', fontSize: 14 }}>📞 <a href={`tel:${f.telefono.replace(/\s/g, '')}`}>{f.telefono}</a> - {f.localidad}</p>
          <p style={{ margin: '4px 0 10px', color: '#64748b', fontSize: 13 }}>🕒 {f.horario}</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <a href={`tel:${f.telefono.replace(/\s/g, '')}`} style={{ flex: 1, textAlign: 'center', background: '#16a34a', color: 'white', padding: 10, borderRadius: 10, textDecoration: 'none', fontWeight: 600 }}>Llamar</a>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.direccion)}`} target="_blank" style={{ flex: 1, textAlign: 'center', background: '#e0f2fe', color: '#0369a1', padding: 10, borderRadius: 10, textDecoration: 'none', fontWeight: 600 }}>Cómo llegar</a>
          </div>
        </div>
      ))}

      {filtradas.length === 0 && <p>No hay farmacias con ese nombre.</p>}

      {/* BOTONES PRINCIPALES */}
      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button onClick={() => setVista('compartir')} style={{ flex: 1, background: '#111827', color: 'white', border: 0, padding: 13, borderRadius: 12, fontWeight: 700 }}>📤 Compartir</button>
        <button onClick={() => setVista('descargar')} style={{ flex: 1, background: 'white', border: '1px solid #cbd5e1', padding: 13, borderRadius: 12, fontWeight: 700 }}>⬇️ Descargar</button>
      </div>

      {/* VISTA COMPARTIR */}
      {vista === 'compartir' && (
        <div style={{ background: 'white', borderRadius: 16, padding: 16, marginTop: 16, border: '1px solid #e2e8f0' }}>
          <h3 style={{ marginTop: 0 }}>Compartir FarmaCerca</h3>
          <p style={{ fontSize: 13, color: '#475569' }}>{textoCompartir}</p>

          {/* WhatsApp */}
          <button onClick={compartirWhatsApp} style={{ width: '100%', textAlign: 'left', background: '#dcfce7', border: '1px solid #86efac', padding: 12, borderRadius: 12, marginBottom: 8, fontWeight: 600 }}>💬 WhatsApp</button>
          {/* Facebook */}
          <button onClick={compartirFacebook} style={{ width: '100%', textAlign: 'left', background: '#dbeafe', border: '1px solid #93c5fd', padding: 12, borderRadius: 12, marginBottom: 8, fontWeight: 600 }}>📘 Facebook</button>
          {/* Instagram */}
          <button onClick={compartirInstagram} style={{ width: '100%', textAlign: 'left', background: '#fce7f3', border: '1px solid #f9a8d4', padding: 12, borderRadius: 12, marginBottom: 8, fontWeight: 600 }}>📸 Instagram - copiar y pegar</button>
          {/* TikTok - AQUÍ EL CAMBIO: AMARILLO CLARITO COMO LOS DEMÁS CON BORDE UN PELÍN AMARILLO MÁS OSCURO */}
          <button onClick={compartirTikTok} style={{ width: '100%', textAlign: 'left', background: '#fefce8', border: '1.5px solid #eab308', padding: 12, borderRadius: 12, marginBottom: 8, fontWeight: 600, color: '#111827' }}>🎵 TikTok - copiar y pegar</button>
          {/* Telegram */}
          <button onClick={compartirTelegram} style={{ width: '100%', textAlign: 'left', background: '#e0f2fe', border: '1px solid #7dd3fc', padding: 12, borderRadius: 12, marginBottom: 8, fontWeight: 600 }}>✈️ Telegram</button>
          {/* Correo */}
          <button onClick={compartirCorreo} style={{ width: '100%', textAlign: 'left', background: '#f1f5f9', border: '1px solid #cbd5e1', padding: 12, borderRadius: 12, marginBottom: 8, fontWeight: 600 }}>✉️ Correo electrónico</button>
          {/* Copiar enlace */}
          <button onClick={copiarEnlace} style={{ width: '100%', textAlign: 'left', background: '#f1f5f9', border: '1px solid #cbd5e1', padding: 12, borderRadius: 12, marginBottom: 8, fontWeight: 600 }}>🔗 {copiado ? '¡Copiado! ✅' : 'Copiar enlace'}</button>

          <button onClick={volverAlInicio} style={{ width: '100%', marginTop: 6, background: '#111827', color: 'white', border: 0, padding: 12, borderRadius: 12, fontWeight: 700 }}>← Volver al inicio</button>
        </div>
      )}

      {/* VISTA DESCARGAR */}
      {vista === 'descargar' && (
        <div style={{ background: 'white', borderRadius: 16, padding: 16, marginTop: 16, border: '1px solid #e2e8f0', textAlign: 'center' }}>
          <h3 style={{ marginTop: 0 }}>Descargar / Guardar FarmaCerca</h3>
          <p style={{ fontSize: 13, color: '#475569' }}>Guarda esta página en tu móvil: Menú del navegador → Añadir a pantalla de inicio.</p>
          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(urlApp)}`} alt="QR FarmaCerca" style={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
          <p style={{ fontSize: 12, color: '#64748b' }}>{urlApp}</p>
          <button onClick={volverAlInicio} style={{ width: '100%', background: '#111827', color: 'white', border: 0, padding: 12, borderRadius: 12, fontWeight: 700 }}>← Volver al inicio</button>
        </div>
      )}

      {/* BOTÓN FIJO VOLVER AL INICIO / ATRÁS - SIEMPRE VISIBLE CUANDO SALES DEL INICIO */}
      {vista !== 'inicio' && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'white', borderTop: '1px solid #e2e8f0', padding: 12, display: 'flex', justifyContent: 'center', zIndex: 50 }}>
          <button onClick={volverAlInicio} style={{ background: '#16a34a', color: 'white', border: 0, padding: '12px 28px', borderRadius: 999, fontWeight: 800, fontSize: 15 }}>← Volver al inicio</button>
        </div>
      )}
      {vista === 'inicio' && (
        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: 12, marginTop: 18 }}>FarmaCerca • Casarabonela • Información de farmacias</p>
      )}
    </main>
  )
}
