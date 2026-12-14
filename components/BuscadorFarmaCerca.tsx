"use client";

import { useState, useMemo } from "react";

type Farmacia = {
  id?: string | number;
  nombre: string;
  ciudad?: string;
  direccion?: string;
  telefono?: string;
  telefono2?: string;
  telefonoGuardia?: string;
  telefonos?: string[];
  distancia?: string;
  abierta?: boolean;
  guardia?: boolean;
};

export default function BuscadorFarmacerca({ farmacias = [] }: { farmacias: Farmacia[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [ciudad, setCiudad] = useState("Todas");
  const [mostrarLlamadas, setMostrarLlamadas] = useState(false);
  const [busquedaTelefono, setBusquedaTelefono] = useState("");

  // Ciudades para el desplegable
  const ciudades = useMemo(() => {
    const lista = Array.from(new Set(farmacias.map((f) => f.ciudad).filter(Boolean) as string[]));
    return ["Todas", ...lista.sort()];
  }, [farmacias]);

  // Farmacias filtradas por buscador
  const filtradas = useMemo(() => {
    return farmacias.filter((f) => {
      const coincideCiudad = ciudad === "Todas" || f.ciudad === ciudad;
      const coincideTexto = (f.nombre + " " + (f.direccion || "") + " " + (f.ciudad || ""))
        .toLowerCase()
        .includes(busqueda.toLowerCase());
      return coincideCiudad && coincideTexto;
    });
  }, [farmacias, busqueda, ciudad]);

  // --- BARRA DE LLAMADAS: TODOS LOS NÚMEROS DE TODAS LAS FARMACIAS ---
  const todosLosTelefonos = useMemo(() => {
    const lista: { nombre: string; ciudad: string; numero: string; tipo: string }[] = [];
    farmacias.forEach((f) => {
      if (f.telefono) lista.push({ nombre: f.nombre, ciudad: f.ciudad || "", numero: f.telefono, tipo: "Principal" });
      if (f.telefono2) lista.push({ nombre: f.nombre, ciudad: f.ciudad || "", numero: f.telefono2, tipo: "2º número" });
      if (f.telefonoGuardia) lista.push({ nombre: f.nombre, ciudad: f.ciudad || "", numero: f.telefonoGuardia, tipo: "Guardia" });
      if (f.telefonos) f.telefonos.forEach((t) => lista.push({ nombre: f.nombre, ciudad: f.ciudad || "", numero: t, tipo: "Extra" }));
    });
    // Quitamos duplicados
    return lista.filter((v, i, a) => a.findIndex((x) => x.numero === v.numero && x.nombre === v.nombre) === i);
  }, [farmacias]);

  const telefonosFiltrados = todosLosTelefonos.filter((t) =>
    (t.nombre + " " + t.numero + " " + t.ciudad).toLowerCase().includes(busquedaTelefono.toLowerCase())
  );

  const limpiarNumero = (n: string) => n.replace(/[^0-9+]/g, "");

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 12, fontFamily: "sans-serif" }}>
      {/* CABECERA */}
      <div style={{ background: "#16a34a", color: "#fff", padding: 16, borderRadius: 12, textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 28 }}>🌿 Farmacerca</h1>
        <p style={{ margin: "4px 0 0" }}>Encuentra tu farmacia de guardia</p>
      </div>

      {/* BUSCADOR */}
      <input
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="🔍 Busca por farmacia, ciudad..."
        style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #ccc", marginTop: 12, fontSize: 16, boxSizing: "border-box" }}
      />

      {/* CIUDAD */}
      <select
        value={ciudad}
        onChange={(e) => setCiudad(e.target.value)}
        style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #ccc", marginTop: 10, fontSize: 16 }}
      >
        {ciudades.map((c) => (
          <option key={c} value={c}>{c === "Todas" ? "Todas las ciudades" : c}</option>
        ))}
      </select>

      {/* ===== BARRA DE LLAMADAS - NO SALES DE LA APP ===== */}
      <div style={{ marginTop: 14 }}>
        <button
          onClick={() => setMostrarLlamadas(!mostrarLlamadas)}
          style={{ width: "100%", padding: 14, background: "#fff", border: "2px solid #16a34a", borderRadius: 12, fontSize: 18, fontWeight: "bold", textAlign: "left", cursor: "pointer" }}
        >
          📞 Llamar para consultar {mostrarLlamadas ? "▲" : "▼"} <span style={{ fontSize: 13, fontWeight: "normal" }}>({todosLosTelefonos.length} números)</span>
        </button>

        {mostrarLlamadas && (
          <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 10, background: "#fff", marginTop: 6, maxHeight: 450, overflowY: "auto" }}>
            <input
              value={busquedaTelefono}
              onChange={(e) => setBusquedaTelefono(e.target.value)}
              placeholder="🔍 Busca farmacia o número..."
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ccc", marginBottom: 8, boxSizing: "border-box" }}
            />

            {telefonosFiltrados.length === 0 && <p>No hay números para esa búsqueda</p>}

            {telefonosFiltrados.map((t, i) => (
              <a
                key={i}
                href={`tel:${limpiarNumero(t.numero)}`}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 4px", borderBottom: "1px solid #eee", textDecoration: "none", color: "#000" }}
              >
                <span>
                  <b>{t.nombre}</b><br />
                  <span style={{ fontSize: 13, color: "#666" }}>{t.ciudad} • {t.tipo} - {t.numero}</span>
                </span>
                <span style={{ background: "#16a34a", color: "#fff", padding: "8px 14px", borderRadius: 20, whiteSpace: "nowrap" }}>📞 Llamar</span>
              </a>
            ))}
            <p style={{ fontSize: 12, color: "#666", textAlign: "center" }}>
              Al colgar, vuelves aquí mismo a la lista para llamar a otra.
            </p>
          </div>
        )}
      </div>

      {/* LISTA DE FARMACIAS */}
      <p style={{ marginTop: 14, fontWeight: "bold" }}>{filtradas.length} farmacias encontradas</p>
      {filtradas.map((f, i) => (
        <div key={i} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12, marginBottom: 10, background: "#fff" }}>
          <b style={{ fontSize: 17 }}>{f.nombre}</b>
          <div style={{ color: "#555", fontSize: 14 }}>{f.direccion} {f.ciudad ? `- ${f.ciudad}` : ""}</div>
          <div style={{ marginTop: 8 }}>
            <a href={`tel:${limpiarNumero(f.telefono || "")}`} style={{ background: "#16a34a", color: "#fff", padding: "8px 12px", borderRadius: 8, textDecoration: "none", display: "inline-block" }}>
              📞 {f.telefono}
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
