'use client';

import { useState } from 'react';

type Farmacia = {
  nombre: string;
  pueblo: string;
  direccion: string;
  telefono: string;
  horario: string;
  guardia: boolean;
};

const farmacias: Farmacia[] = [
  {
    nombre: 'Farmacia Casarabonela',
    pueblo: 'Casarabonela',
    direccion: 'Calle Real, 12, Casarabonela',
    telefono: '952 45 61 23',
    horario: 'L-V: 9:00 - 14:00 / 17:00 - 20:00',
    guardia: true,
  },
  {
    nombre: 'Farmacia Carratraca',
    pueblo: 'Carratraca',
    direccion: 'Calle Málaga, 5, Carratraca',
    telefono: '952 45 65 67',
    horario: 'L-V: 9:00 - 14:00 / 17:00 - 20:00',
    guardia: false,
  },
  {
    nombre: 'Farmacia Alozaina',
    pueblo: 'Alozaina',
    direccion: 'Plaza de la Constitución, 1, Alozaina',
    telefono: '952 48 02 34',
    horario: 'L-V: 9:00 - 14:00 / 17:00 - 20:00',
    guardia: true,
  },
  {
    nombre: 'Farmacia Pizarra',
    pueblo: 'Pizarra',
    direccion: 'Calle Doctor Flemig, 8, Pizarra',
    telefono: '952 48 32 10',
    horario: 'L-V: 9:00 - 14:00 / 17:00 - 20:00',
    guardia: false,
  },
];

export default function Page() {
  const [busqueda, setBusqueda] = useState('');
  const [copiado, setCopiado] = useState(false);

  const ahora = new Date();
  const hora = ahora.getHours();
  const dia = ahora.getDay();
  const esFestivo = dia === 0;
  const esGuardia = hora >= 20 || hora < 9;

  const textoHorario = esFestivo
    ? 'Horario festivo'
    : esGuardia
    ? 'Horario de guardia'
    : 'Horario diurno';

  const filtradas = farmacias.filter((f) =>
    (f.nombre + ' ' + f.pueblo).toLowerCase().includes(busqueda.toLowerCase())
  );

  const url = typeof window !== 'undefined' ? window.location.href : '';
  const textoCompartir = 'Mira las farmacias de guardia cerca de Casarabonela';

  const compartir = (red: string) => {
    if (red === 'whatsapp') window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir + ' ' + url)}`, '_blank');
    if (red === 'facebook') window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
    if (red === 'telegram') window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(textoCompartir)}`, '_blank');
    if (red === 'tiktok') window.open('https://www.tiktok.com/', '_blank');
    if (red === 'instagram') window.open('https://www.instagram.com/', '_blank');
    if (red === 'correo') window.open(`mailto:?subject=${encodeURIComponent(textoCompartir)}&body=${encodeURIComponent(url)}`, '_blank');
    if (red === 'copiar') {
      navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  const estiloCaja = (fondo: string, borde: string): React.CSSProperties => ({
    backgroundColor: fondo,
    border: `1.5px solid ${borde}`,
    borderRadius: 12,
    padding: '12px',
    textAlign: 'center',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 14,
  });

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: 16, fontFamily: 'sans-serif' }}>
      <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ marginBottom: 12, padding: '8px 14px', borderRadius: 20, border: '1px solid #ccc', background: 'white', cursor: 'pointer' }}>
        ← Volver al inicio
      </button>

      <h1 style={{ fontSize: 28, fontWeight: 800 }}>Farmacias de guardia</h1>
      <p style={{ color: '#555' }}>Casarabonela, Carratraca, Alozaina y Pizarra</p>

      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: 12, borderRadius: 12, margin: '16px 0' }}>
        <span>Ahora disponibles. </span>
        <strong>{textoHorario}</strong>
      </div>

      <input
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por pueblo o farmacia..."
        style={{ width: '100%', padding: 12, borderRadius: 12, border: '1px solid #ddd', marginBottom: 16 }}
      />

      {filtradas.map((f) => (
        <div key={f.nombre} style={{ border: '1px solid #e5e5e5', borderRadius: 16, padding: 16, marginBottom: 12 }}>
          <h2 style={{ fontSize: 18, margin: 0 }}>{f.nombre}</h2>
          <p style={{ margin: '4px 0', color: '#666' }}>{f.pueblo} - {f.direccion}</p>
          <p style={{ margin: '4px 0' }}>📞 {f.telefono}</p>
          <p style={{ margin: '4px 0' }}>🕒 {f.horario}</p>
          <p style={{ margin: '8px 0 0' }}>
            Disponibles ahora. <strong>{textoHorario}</strong>
          </p>
          <a href={`tel:${f.telefono.replaceAll(' ', '')}`} style={{ display: 'inline-block', marginTop: 10, background: '#16a34a', color: 'white', padding: '10px 16px', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
            Llamar
          </a>
        </div>
      ))}

      <h3 style={{ marginTop: 24 }}>Compartir</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div onClick={() => compartir('whatsapp')} style={estiloCaja('#dcfce7', '#22c55e')}>WhatsApp</div>
        <div onClick={() => compartir('facebook')} style={estiloCaja('#dbeafe', '#3b82f6')}>Facebook</div>
        <div onClick={() => compartir('instagram')} style={estiloCaja('#fce7f3', '#ec4899')}>Instagram</div>
        <div onClick={() => compartir('tiktok')} style={estiloCaja('#fefce8', '#eab308')}>TikTok</div>
        <div onClick={() => compartir('telegram')} style={estiloCaja('#e0f2fe', '#0ea5e9')}>Telegram</div>
        <div onClick={() => compartir('correo')} style={estiloCaja('#f3f4f6', '#9ca3af')}>Correo</div>
      </div>
      <div onClick={() => compartir('copiar')} style={{ ...estiloCaja('#f3f4f6', '#9ca3af'), marginTop: 10 }}>
        {copiado ? '¡Enlace copiado!' : 'Copiar enlace'}
      </div>

      <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ width: '100%', marginTop: 20, padding: 12, borderRadius: 12, border: '1px solid #ccc', background: 'white', cursor: 'pointer', fontWeight: 700 }}>
        ← Atrás / Volver al inicio
      </button>
    </div>
  );
}
