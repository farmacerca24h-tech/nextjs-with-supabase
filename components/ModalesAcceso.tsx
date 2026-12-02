"use client";

import React, { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    __promptGuardado?: BeforeInstallPromptEvent | null;
  }
}

type ModalesAccesoProps = {
  mostrarCompartir: boolean;
  mostrarDescargar: boolean;
  urlActual: string;
  onCerrarCompartir: () => void;
  onCerrarDescargar: () => void;
  onCompartido: () => void;
};

const TEXTO_COMPARTIR =
  "Mira FarmaCerca 24h, a un mensaje de ti. Consulta si tu farmacia tiene tu producto en stock y guarda el acceso directo en tu móvil: ";

const estiloCaja: React.CSSProperties = {
  background: "#fff",
  border: "1.5px solid #e5e7eb",
  borderRadius: 12,
  padding: "14px 6px 10px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 6,
  cursor: "pointer",
  textAlign: "center",
  boxShadow: "none",
};

export default function ModalesAcceso({
  mostrarCompartir,
  mostrarDescargar,
  urlActual,
  onCerrarCompartir,
  onCerrarDescargar,
  onCompartido,
}: ModalesAccesoProps) {
  const [promptInstalacion, setPromptInstalacion] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [instalada, setInstalada] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.__promptGuardado) {
      setPromptInstalacion(window.__promptGuardado);
    }
    const manejarPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__promptGuardado = promptEvent;
      setPromptInstalacion(promptEvent);
    };
    const manejarInstalada = () => {
      setInstalada(true);
      setPromptInstalacion(null);
      window.__promptGuardado = null;
    };
    window.addEventListener("beforeinstallprompt", manejarPrompt);
    window.addEventListener("appinstalled", manejarInstalada);
    return () => {
      window.removeEventListener("beforeinstallprompt", manejarPrompt);
      window.removeEventListener("appinstalled", manejarInstalada);
    };
  }, []);

  const url =
    urlActual || (typeof window !== "undefined" ? window.location.href : "https://farmacerca24h.es");

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=16a34a&data=${encodeURIComponent(
    url
  )}`;

  const instalarAccesoDirecto = async () => {
    const prompt = promptInstalacion || window.__promptGuardado;
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") {
      setInstalada(true);
    }
    setPromptInstalacion(null);
    window.__promptGuardado = null;
  };

  const compartirProximidad = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "FarmaCerca 24h - A un mensaje de ti",
          text: TEXTO_COMPARTIR,
          url,
        });
        onCompartido();
        onCerrarCompartir();
      } else {
        await navigator.clipboard.writeText(TEXTO_COMPARTIR + url);
        alert(
          "Enlace copiado. Ahora activa Bluetooth y Wi-Fi y elige un dispositivo cercano."
        );
      }
    } catch {
      // Cancelado por el usuario
    }
  };

  const compartirWhatsApp = () => {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(TEXTO_COMPARTIR + url)}`,
      "_blank"
    );
    onCompartido();
    onCerrarCompartir();
    onCerrarDescargar();
  };

  const compartirCorreo = () => {
    window.open(
      `mailto:?subject=${encodeURIComponent("FarmaCerca 24h")}&body=${encodeURIComponent(
        TEXTO_COMPARTIR + url
      )}`,
      "_blank"
    );
    onCerrarCompartir();
  };

  const copiarEnlace = async () => {
    await navigator.clipboard.writeText(url);
    onCompartido();
    onCerrarCompartir();
    onCerrarDescargar();
  };

  return (
    <>
      {mostrarCompartir && (
        <div
          onClick={onCerrarCompartir}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 200,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: 480,
              borderRadius: "20px 20px 0 0",
              padding: "16px 14px 22px",
              boxSizing: "border-box",
              boxShadow: "none",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <b style={{ fontSize: 17 }}>Compartir FarmaCerca 24h</b>
              <button
                type="button"
                onClick={onCerrarCompartir}
                style={{
                  border: "none",
                  background: "#eee",
                  borderRadius: "50%",
                  width: 30,
                  height: 30,
                  fontSize: 16,
                  boxShadow: "none",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>
            <p style={{ fontSize: 13, color: "#666", margin: "6px 0 12px" }}>
              Elige cómo quieres mandarlo:
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 10,
              }}
            >
              <div
                onClick={compartirWhatsApp}
                style={{ ...estiloCaja, background: "#dcfce7", borderColor: "#25D366" }}
              >
                <span style={{ fontSize: 28 }}>💬</span>
                <b style={{ fontSize: 12, color: "#075e54" }}>WhatsApp</b>
                <span style={{ fontSize: 11, color: "#666" }}>Mandar</span>
              </div>
              <div
                onClick={compartirProximidad}
                style={{ ...estiloCaja, background: "#fffbeb", borderColor: "#fde68a" }}
              >
                <span style={{ fontSize: 28 }}>📡</span>
                <b style={{ fontSize: 12, color: "#92400e" }}>En proximidad</b>
                <span style={{ fontSize: 11, color: "#666" }}>Bluetooth y Wi-Fi</span>
              </div>
              <div
                onClick={copiarEnlace}
                style={{ ...estiloCaja, background: "#f3f4f6", borderColor: "#9ca3af" }}
              >
                <span style={{ fontSize: 28 }}>🔗</span>
                <b style={{ fontSize: 12, color: "#374151" }}>Copiar enlace</b>
                <span style={{ fontSize: 11, color: "#666" }}>Para pegar</span>
              </div>
              <div
                onClick={compartirCorreo}
                style={{ ...estiloCaja, background: "#fee2e2", borderColor: "#ea4335" }}
              >
                <span style={{ fontSize: 28 }}>✉️</span>
                <b style={{ fontSize: 12, color: "#991b1b" }}>Correo</b>
                <span style={{ fontSize: 11, color: "#666" }}>Gmail / Outlook</span>
              </div>
              <div
                onClick={() => {
                  window.open(
                    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
                    "_blank"
                  );
                  onCerrarCompartir();
                }}
                style={{ ...estiloCaja, background: "#dbeafe", borderColor: "#1877F2" }}
              >
                <span style={{ fontSize: 28 }}>📘</span>
                <b style={{ fontSize: 12, color: "#1e40af" }}>Facebook</b>
                <span style={{ fontSize: 11, color: "#666" }}>Publicar</span>
              </div>
              <div
                onClick={() => {
                  window.open(
                    `https://twitter.com/intent/tweet?text=${encodeURIComponent(
                      TEXTO_COMPARTIR
                    )}&url=${encodeURIComponent(url)}`,
                    "_blank"
                  );
                  onCerrarCompartir();
                }}
                style={{ ...estiloCaja, background: "#f3f4f6", borderColor: "#000" }}
              >
                <span style={{ fontSize: 28 }}>✖️</span>
                <b style={{ fontSize: 12, color: "#000" }}>X / Twitter</b>
                <span style={{ fontSize: 11, color: "#666" }}>Publicar</span>
              </div>
            </div>
            <p
              style={{
                fontSize: 12,
                color: "#666",
                textAlign: "center",
                margin: "14px 0 0",
              }}
            >
              Para En proximidad, ten Bluetooth y Wi-Fi activados en los dos móviles.
            </p>
          </div>
        </div>
      )}

      {mostrarDescargar && (
        <div
          onClick={onCerrarDescargar}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 210,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: 480,
              borderRadius: "20px 20px 0 0",
              padding: "16px 14px 22px",
              boxSizing: "border-box",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "none",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <b style={{ fontSize: 17 }}>⬇️ Descargar acceso directo</b>
              <button
                type="button"
                onClick={onCerrarDescargar}
                style={{
                  border: "none",
                  background: "#eee",
                  borderRadius: "50%",
                  width: 30,
                  height: 30,
                  fontSize: 16,
                  boxShadow: "none",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {promptInstalacion && !instalada && (
              <button
                type="button"
                onClick={instalarAccesoDirecto}
                style={{
                  width: "100%",
                  marginTop: 12,
                  padding: "13px 10px",
                  borderRadius: 12,
                  border: "none",
                  background: "#16a34a",
                  color: "#fff",
                  fontWeight: "bold",
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                📲 Instalar acceso directo ahora (1 toque)
              </button>
            )}

            {instalada && (
              <p
                style={{
                  marginTop: 12,
                  padding: 10,
                  borderRadius: 10,
                  background: "#dcfce7",
                  border: "1px solid #16a34a",
                  color: "#166534",
                  fontSize: 13,
                  fontWeight: "bold",
                  textAlign: "center",
                }}
              >
                ✅ Acceso directo instalado en tu móvil.
              </p>
            )}

            <p
              style={{
                fontSize: 13,
                color: "#666",
                margin: "10px 0 12px",
                textAlign: "center",
              }}
            >
              Escanea este QR con otro móvil para abrir FarmaCerca 24h
            </p>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <img
                src={qrUrl}
                alt="Código QR FarmaCerca 24h"
                style={{
                  width: 220,
                  height: 220,
                  border: "2px solid #16a34a",
                  borderRadius: 12,
                  display: "block",
                  boxShadow: "none",
                }}
              />
              <b style={{ fontSize: 14, color: "#16a34a" }}>
                FarmaCerca 24h - A un mensaje de ti
              </b>
              <p
                style={{
                  fontSize: 12,
                  color: "#666",
                  margin: 0,
                  textAlign: "center",
                  wordBreak: "break-all",
                }}
              >
                {url}
              </p>
            </div>
            <div
              style={{
                background: "#f0fdf4",
                border: "1.5px solid #16a34a",
                borderRadius: 12,
                padding: 10,
                marginTop: 14,
              }}
            >
              <b style={{ fontSize: 14 }}>📱 En Android (Chrome):</b>
              <p style={{ fontSize: 13, margin: "6px 0 0", lineHeight: 1.5 }}>
                1. Toca los 3 puntitos arriba a la derecha
                <br />
                2. Toca <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>
                <br />
                3. Toca <b>Añadir</b>. Ya tienes el icono en tu móvil.
              </p>
            </div>
            <div
              style={{
                background: "#e0f2fe",
                border: "1.5px solid #0090ff",
                borderRadius: 12,
                padding: 10,
                marginTop: 8,
              }}
            >
              <b style={{ fontSize: 14 }}>🍎 En iPhone (Safari):</b>
              <p style={{ fontSize: 13, margin: "6px 0 0", lineHeight: 1.5 }}>
                1. Toca el cuadradito con la flecha hacia arriba (abajo)
                <br />
                2. Baja y toca <b>Añadir a pantalla de inicio</b>
                <br />
                3. Toca <b>Añadir</b>. Ya tienes el icono en tu móvil.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button
                type="button"
                onClick={copiarEnlace}
                style={{
                  flex: 1,
                  background: "#fff",
                  color: "#16a34a",
                  border: "1.5px solid #16a34a",
                  padding: "10px 6px",
                  borderRadius: 10,
                  fontWeight: "bold",
                  fontSize: 13,
                  boxShadow: "none",
                  cursor: "pointer",
                }}
              >
                🔗 Copiar enlace
              </button>
              <button
                type="button"
                onClick={compartirWhatsApp}
                style={{
                  flex: 1,
                  background: "#25D366",
                  color: "#fff",
                  border: "none",
                  padding: "10px 6px",
                  borderRadius: 10,
                  fontWeight: "bold",
                  fontSize: 13,
                  boxShadow: "none",
                  cursor: "pointer",
                }}
              >
                💬 Mandar por WhatsApp
              </button>
            </div>
            <p
              style={{
                fontSize: 11,
                color: "#999",
                textAlign: "center",
                margin: "10px 0 0",
              }}
            >
              No ocupa espacio, no es de Play Store. Es un acceso directo a tu web.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
