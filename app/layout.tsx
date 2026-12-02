import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FarmaCerca 24h",
  description: "Preguntamos por ti a 3 farmacias a la vez",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#16a34a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="icon" href="/logo.png" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.__promptGuardado = null;
              window.addEventListener('beforeinstallprompt', function(e) {
                e.preventDefault();
                window.__promptGuardado = e;
              });
              if ('serviceWorker' in navigator) {
                var teniaControlador = Boolean(navigator.serviceWorker.controller);
                navigator.serviceWorker.addEventListener('controllerchange', function() {
                  if (teniaControlador) {
                    window.location.reload();
                  }
                });
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(function(reg) {
                    document.addEventListener('visibilitychange', function() {
                      if (document.visibilityState === 'visible') {
                        reg.update();
                      }
                    });
                  });
                });
              }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
