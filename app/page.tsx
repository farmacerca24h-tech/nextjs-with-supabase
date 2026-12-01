'use client';
import { useState } from 'react';

// ========== INFORMACION DE LAS FARMACIAS - NO BORRAR ==========
type Farmacia = {
  id: number;
  nombre: string;
  localidad: string;
  direccion: string;
  telefono: string;
  horario: string;
  guardia: boolean;
  festivo: boolean;
};

const FARMACIAS: Farmacia[] = [
  { id: 1, nombre: 'Farmacia Casarabonela Centro', localidad: 'Casarabonela', direccion: 'Calle Real, 25 - Casarabonela, Málaga', telefono: '952 456 087', horario: 'L-V 9:00 - 14:00 y 17:00 - 20:00, S 9:00 - 14:00', guardia: true, festivo: false },
  { id: 2, nombre: 'Farmacia La Joya', localidad: 'Casarabonela', direccion: 'Calle La Joya, 8 - Casarabonela, Málaga', telefono: '952 456 214', horario: 'L-V 9:00 - 14:00 y 17:00 - 20:00', guardia: false, festivo: false },
  { id: 3, nombre: 'Farmacia El Burgo', localidad: 'El Burgo', direccion: 'Calle Iglesia, 2 - El Burgo, Málaga', telefono: '952 456 759', horario: 'L-V 9:30 - 13:30 y 17:00 - 20:00', guardia: true, festivo: false },
  { id: 4, nombre: 'Farmacia Alozaina', localidad: 'Alozaina', direccion: 'Plaza de la Constitución, 1 - Alozaina, Málaga', telefono: '952 480 012', horario: 'L-V 9:00 - 14:00 y 17:00 - 20:00', guardia: false, festivo: false },
];

function getTipoHorario() {
  const ahora = new Date();
  const dia = ahora.getDay(); // 0 = domingo
  const hora = ahora.getHours();
  const esDomingo = dia === 0;
  const esGuardia = hora >= 20 || hora < 9;
  if (esDomingo) return 'Horario festivo';
  if (esGuardia) return 'Horario de guardia';
  return 'Horario diurno';
}

export default function Page() {
  const [busqueda, setBusqueda] = useState('');
  const [copiado, setCopiado] = useState(false);
  const tipoHorario = getTipoHorario();

  const filtradas = FARMACIAS.filter((f) =>
    (f.nombre + ' ' + f.localidad).toLowerCase().includes(busqueda.toLowerCase())
  );

  const urlWeb = typeof window !== 'undefined' ? window.location.href : 'https://farmacias-casarabonela.vercel.app';
  const textoCompartir = 'Farmacias de guardia en Casarabonela y alrededores - Horarios y teléfonos';

  const compartirWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir + ' ' + urlWeb)}`, '_blank');
  };
  const compartirFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(urlWeb)}`, '_blank');
  };
  const compartirTelegram = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(urlWeb)}&text=${encodeURIComponent(textoCompartir)}`, '_blank');
  };
  const compartirCorreo = () => {
    window.location.href = `mailto:?subject=${encodeURIComponent(textoCompartir)}&body=${encodeURIComponent(textoCompartir + ' ' + urlWeb)}`;
  };
  const copiarEnlace = async () => {
    try {
      await navigator.clipboard.writeText(urlWeb);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      alert(urlWeb);
    }
  };

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: 16, fontFamily: 'system-ui, Arial', background: '#f8fafc', minHeight: '100vh' }}>
      <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ marginBottom: 12, padding: '8px 14px', borderRadius: 999, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' }}>
        ← Volver al inicio / Atrás
      </button>

      <h1 style={{ fontSize: 28, margin: '4px 0' }}>💊 Farmacias de Guardia</h1>
      <p style={{ color: '#475569' }}>Casarabonela y alrededores · Teléfonos, dirección y horarios</p>

      <div style={{ background: '#fff', padding: 16, borderRadius: 16, border: '1px solid #e2e8f0', marginTop: 12 }}>
        <p style={{ margin: 0, fontSize: 16 }}>
          Ahora disponibles. <strong>{tipoHorario}</strong>
        </p>
        <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: 14 }}>Disponibles ahora. <strong>{tipoHorario}</strong></p>
      </div>

      <input
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por farmacia o pueblo... Ej: Casarabonela, El Burgo"
        style={{ width: '100%', padding: 12, borderRadius: 12, border: '1px solid #ddd', marginTop: 14, boxSizing: 'border-box' }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
        {filtradas.map((f) => (
          <div key={f.id} style={{ background: '#fff', padding: 16, borderRadius: 16, border: '1px solid #e2e8f0' }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 19 }}>{f.nombre}</h2>
            <p style={{ margin: 0, color: '#475569' }}>📍 {f.direccion}</p>
            <p style={{ margin: '6px 0' }}>📞 <a href={`tel:${f.telefono.replaceAll(' ', '')}`}>{f.telefono}</a> · {f.localidad}</p>
            <p style={{ margin: 0, fontSize: 14 }}>🕒 {f.horario}</p>
            <p style={{ margin: '8px 0 0' }}>
              {f.guardia && <span style={{ background: '#dcfce7', padding: '4px 8px', borderRadius: 999, fontSize: 13 }}>✅ De guardia</span>}{' '}
              {f.festivo && <span style={{ background: '#fef9c3', padding: '4px 8px', borderRadius: 999, fontSize: 13 }}>🎉 Festivo</span>}
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <a href={`tel:${f.telefono.replaceAll(' ', '')}`} style={{ background: '#16a34a', color: '#fff', padding: '8px 12px', borderRadius: 999, textDecoration: 'none' }}>Llamar</a>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.nombre + ' ' + f.direccion)}`} target="_blank" rel="noreferrer" style={{ background: '#eef2ff', padding: '8px 12px', borderRadius: 999, textDecoration: 'none', color: '#000' }}>Cómo llegar</a>
              <a href={`https://wa.me/34${f.telefono.replaceAll(' ', '')}`} target="_blank" rel="noreferrer" style={{ background: '#dcfce7', padding: '8px 12px', borderRadius: 999, textDecoration: 'none', color: '#000' }}>WhatsApp</a>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: '#fff', padding: 16, borderRadius: 16, border: '1px solid #e2e8f0', marginTop: 16 }}>
        <h3 style={{ margin: '0 0 12px' }}>Compartir esta página</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button onClick={compartirWhatsApp} style={{ background: '#dcfce7', border: '1px solid #86efac', padding: '10px 14px', borderRadius: 12, cursor: 'pointer' }}>💬 WhatsApp</button>
          <button onClick={compartirFacebook} style={{ background: '#dbeafe', border: '1px solid #93c5fd', padding: '10px 14px', borderRadius: 12, cursor: 'pointer' }}>📘 Facebook</button>
          <button onClick={() => window.open('https://www.instagram.com/', '_blank')} style={{ background: '#fce7f3', border: '1px solid #f9a8d4', padding: '10px 14px', borderRadius: 12, cursor: 'pointer' }}>📸 Instagram</button>
          {/* TikTok - amarillo clarito con borde amarillo más oscuro */}
          <button onClick={() => window.open('https://www.tiktok.com/', '_blank')} style={{ background: '#fefce8', border: '1.5px solid #eab308', padding: '10px 14px', borderRadius: 12, cursor: 'pointer', color: '#000' }}>🎵 TikTok</button>
          <button onClick={compartirTelegram} style={{ background: '#e0f2fe', border: '1px solid #7dd3fc', padding: '10px 14px', borderRadius: 12, cursor: 'pointer' }}>✈️ Telegram</button>
          <button onClick={compartirCorreo} style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '10px 14px', borderRadius: 12, cursor: 'pointer' }}>✉️ Correo</button>
          <button onClick={copiarEnlace} style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '10px 14px', borderRadius: 12, cursor: 'pointer' }}>{copiado ? '✅ ¡Copiado!' : '🔗 Copiar enlace'}</button>
        </div>
        <p style={{ fontSize: 13, color: '#64748b', marginTop: 10 }}>Instagram y TikTok no dejan compartir con un botón directo, al pulsar se abre la app para que lo pegues tú.</p>
      </div>

      <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ width: '100%', marginTop: 16, padding: 12, borderRadius: 12, border: 'none', background: '#0f172a', color: '#fff', cursor: 'pointer' }}>
        ↑ Volver al inicio
      </button>
    </main>
  );
}
