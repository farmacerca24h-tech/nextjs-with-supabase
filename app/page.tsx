"use client";

import { useState } from "react";

type Pharmacy = {
  id: number;
  name: string;
  distance: string;
  hours: string;
  phone: string;
  email: string;
  status: "Abierta" | "Guardia" | "Cerrada";
};

type Reply = {
  id: number;
  pharmacy: string;
  product: string;
  status: string;
  time: string;
};

const initialPharmacies: Pharmacy[] = [
  {
    id: 1,
    name: "Farmacia Central",
    distance: "0,4 Km",
    hours: "Abierta · 8:00 - 21:30",
    phone: "952 123 456",
    email: "central@farmacerca.es",
    status: "Abierta",
  },
  {
    id: 2,
    name: "Farmacia San José",
    distance: "1,1 Km",
    hours: "Guardia · Hasta 9:00",
    phone: "952 789 012",
    email: "sanjose@farmacerca.es",
    status: "Guardia",
  },
  {
    id: 3,
    name: "Farmacia del Puerto",
    distance: "2,6 Km",
    hours: "Cerrada",
    phone: "652 456 789",
    email: "puerto@farmacerca.es",
    status: "Cerrada",
  },
];

const initialReplies: Reply[] = [
  {
    id: 1024,
    pharmacy: "Farmacia Central",
    product: "Synalar",
    status: "Bajo pedido",
    time: "Hace 12 min",
  },
  {
    id: 1023,
    pharmacy: "Farmacia San José",
    product: "Synalar",
    status: "Sin stock",
    time: "Hace 1 h",
  },
  {
    id: 1021,
    pharmacy: "Farmacia del Puerto",
    product: "Ibuprofeno",
    status: "En stock",
    time: "Hace 2 h",
  },
];

export default function Home() {
  const [city, setCity] = useState("Málaga");
  const [pharmacies] = useState(initialPharmacies);
  const [selected, setSelected] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [product, setProduct] = useState("");
  const [products, setProducts] = useState<string[]>([]);
  const [replies, setReplies] = useState(initialReplies);
  const [responseFilter, setResponseFilter] = useState("Todas");
  const [responseSearch, setResponseSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [showPharmacies, setShowPharmacies] = useState(true);
  const [showReplies, setShowReplies] = useState(true);

  function togglePharmacy(id: number) {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function addProduct() {
    const value = product.trim();

    if (!value) return;

    if (products.some((p) => p.toLowerCase() === value.toLowerCase())) {
      setNotice("Este producto ya está añadido.");
      return;
    }

    setProducts((previous) => [...previous, value]);
    setProduct("");
    setNotice("");
  }

  function removeProduct(index: number) {
    setProducts((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  function sendConsultation() {
    if (products.length === 0) {
      setNotice("Escribe o añade al menos un producto.");
      return;
    }

    if (selected.length === 0) {
      setNotice("Selecciona al menos una farmacia.");
      return;
    }

    const newReplies: Reply[] = [];

    selected.forEach((id) => {
      const pharmacy = pharmacies.find((p) => p.id === id);

      if (!pharmacy) return;

      products.forEach((item) => {
        newReplies.push({
          id: Date.now() + Math.floor(Math.random() * 100000),
          pharmacy: pharmacy.name,
          product: item,
          status: "Pendiente",
          time: "Ahora",
        });
      });
    });

    setReplies((previous) => [...newReplies, ...previous]);
    setProducts([]);
    setNotice(
      `Consulta preparada para ${selected.length} farmacias.`
    );
  }

  const filteredPharmacies = pharmacies.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredReplies = replies.filter((r) => {
    const matchesStatus =
      responseFilter === "Todas" ||
      r.status === responseFilter;

    const matchesSearch =
      `${r.pharmacy} ${r.product} ${r.id}`
        .toLowerCase()
        .includes(responseSearch.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  function statusColor(status: string) {
    if (status === "En stock") return "#269B60";
    if (status === "Sin stock") return "#DC414B";
    if (status === "Otra marca") return "#8053A5";
    if (status === "Bajo pedido") return "#C18B31";
    return "#687985";
  }

  return (
    <main className="app">

      {/* CABECERA */}

      <header className="header">
        <div className="logo">
          <div className="logoIcon">✚</div>

          <div>
            <h1>FarmaCerca <span>24h</span></h1>
            <p>A un mensaje de ti</p>
          </div>
        </div>

        <div className="headerButtons">
          <button onClick={() => navigator.share?.({
            title: "Farmacerca24h",
            url: window.location.href
          })}>
            ↗ Compartir
          </button>

          <button onClick={() => {
            const blob = new Blob(
              ["Farmacerca24h - A un mensaje de ti"],
              { type: "text/plain" }
            );
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "farmacerca24h.txt";
            a.click();
            URL.revokeObjectURL(url);
          }}>
            ↓ Descargar
          </button>
        </div>
      </header>

      {/* PASO 1 */}

      <section>
        <h2><b>1</b> Elige tu ciudad o pedanía:</h2>

        <select
          value={city}
          onChange={(e) => { setCity(e.target.value); setSelected([]); }}
          className="fullInput"
        >
          <option>Málaga</option>
          <option>Vélez-Málaga</option>
          <option>Torre del Mar</option>
          <option>Alhaurín de la Torre</option>
          <option>Rincón de la Victoria</option>
        </select>
      </section>

      {/* PASO 2 */}

      <section>
        <h2><b>2</b> Selección de las farmacias:</h2>

        <div className="panel">

          <div
            className="panelTitle"
            onClick={() => setShowPharmacies(!showPharmacies)}
          >
            ☷ Lista de farmacias
            <span>Para el chat o para llamar　⌄</span>
          </div>

          {showPharmacies && (
            <>
              <input
                className="fullInput"
                placeholder="Buscar por farmacia, dirección o ubicación"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {filteredPharmacies.map((pharmacy) => (
                <div className="pharmacy" key={pharmacy.id}>

                  <input
                    type="checkbox"
                    checked={selected.includes(pharmacy.id)}
                    onChange={() => togglePharmacy(pharmacy.id)}
                  />

                  <div className="pharmacyInfo">
                    <strong>
                      {pharmacy.name} · {pharmacy.distance}
                    </strong>

                    <small
                      style={{
                        color: pharmacy.status === "Cerrada"
                          ? "#D7474D"
                          : "#269B60"
                      }}
                    >
                      ● {pharmacy.hours}
                    </small>
                  </div>

                  <div className="pharmacyContact">
                    <a href={`tel:${pharmacy.phone.replaceAll(" ", "")}`}>
                      ☎ {pharmacy.phone}
                    </a>
                    <a href={`mailto:${pharmacy.email}`}>
                      ✉️ {pharmacy.email}
                    </a>
                  </div>

                </div>
              ))}

              <p className="smallText">
                {selected.length} farmacias seleccionadas
              </p>
            </>
          )}

        </div>
      </section>

      {/* PASO 3 */}

      <section>
        <h2><b>3</b> Chats de consultas:</h2>

        <p className="subtitle">
          Preguntar stock de productos en tienda
        </p>

        <div className="productBox">

          <div className="productInput">
            <span>⌕</span>

            <input
              placeholder="Escribe un producto o añade otros productos"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addProduct();
              }}
            />

            <button onClick={addProduct}>＋</button>
          </div>

          {products.map((item, index) => (
            <div className="productItem" key={index}>
              {item}
              <button onClick={() => removeProduct(index)}>✕</button>
            </div>
          ))}

          <button
            className="sendButton"
            onClick={sendConsultation}
          >
            Enviar consulta
          </button>

          {notice && <p className="notice">{notice}</p>}

        </div>
      </section>

      {/* RESPUESTAS */}

      <section>
        <div className="panel">

          <div
            className="panelTitle"
            onClick={() => setShowReplies(!showReplies)}
          >
            <span className="chatIcon">●●●</span>
            Respuestas de las farmacias
            <span>⌄</span>
          </div>

          {showReplies && (
            <>
              <div className="legend">
                <span style={{color:"#269B60"}}>✓ En stock</span>
                <span style={{color:"#DC414B"}}>✕ Sin stock</span>
                <span style={{color:"#8053A5"}}>◎ Otra marca</span>
                <span style={{color:"#C18B31"}}>✎ Bajo pedido</span>
              </div>

              <input
                className="fullInput"
                placeholder="Buscar consultas por farmacias o productos"
                value={responseSearch}
                onChange={(e) => setResponseSearch(e.target.value)}
              />

              <select
                className="fullInput"
                value={responseFilter}
                onChange={(e) => setResponseFilter(e.target.value)}
              >
                <option>Todas</option>
                <option>En stock</option>
                <option>Sin stock</option>
                <option>Otra marca</option>
                <option>Bajo pedido</option>
                <option>Pendiente</option>
              </select>

              {filteredReplies.map((reply) => (
                <div className="reply" key={reply.id}>
                  <div>
                    <strong>Consulta #{reply.id}</strong>
                    <span>{reply.time}</span>
                  </div>

                  <p>
                    {reply.pharmacy} · {reply.product}
                  </p>

                  <strong
                    style={{color: statusColor(reply.status)}}
                  >
                    {reply.status}
                  </strong>
                </div>
              ))}

              {filteredReplies.length === 0 && (
                <p className="smallText">
                  No hay respuestas que coincidan.
                </p>
              )}
            </>
          )}

        </div>
      </section>

      {/* PIE DE PÁGINA */}

      <footer>
        <p>
          Términos y condiciones　|　Aviso legal
        </p>
        <p>
          Política de privacidad　|　Política de cookies
        </p>
        <p>Contacto　|　Quiénes somos</p>

        <strong>Farmacerca24h</strong>

        <p>
          Tu buscador de farmacias en Málaga.
          <br />
          Solo informamos de su localización y stock.
          No vendemos.
        </p>
      </footer>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .app {
          max-width: 760px;
          margin: auto;
          padding: 18px;
          color: #102b40;
          font-family: Arial, sans-serif;
          background: #fff;
        }

        .header {
          margin-bottom: 28px;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .logoIcon {
          width: 75px;
          height: 75px;
          border-radius: 50%;
          background: #09b3a8;
          color: white;
          display: grid;
          place-items: center;
          font-size: 45px;
          border: 3px solid #d5efec;
        }

        h1 {
          font-size: clamp(26px, 6vw, 43px);
          margin: 0;
          letter-spacing: -2px;
        }

        h1 span {
          background: #09b3a8;
          color: white;
          border-radius: 30px;
          padding: 4px 10px;
          font-size: 20px;
        }

        .logo p {
          font-size: 19px;
          margin: 4px 0;
        }

        .headerButtons {
          display: flex;
          gap: 12px;
          margin-top: 20px;
          justify-content: center;
        }

        button {
          cursor: pointer;
          font: inherit;
        }

        .headerButtons button {
          border: 2px solid #087d7a;
          color: #102b40;
          background: white;
          border-radius: 30px;
          padding: 9px 22px;
          font-weight: bold;
        }

        section {
          margin-bottom: 24px;
        }

        h2 {
          font-size: 19px;
          margin: 0 0 10px;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        h2 b {
          width: 36px;
          height: 36px;
          background: #09b3a8;
          color: white;
          display: grid;
          place-items: center;
          border-radius: 50%;
        }

        .fullInput {
          width: 100%;
          padding: 13px;
          border: 1.5px solid #087d7a;
          border-radius: 13px;
          font-size: 15px;
          background: white;
          color: #102b40;
          margin-bottom: 8px;
        }

        .panel {
          border: 2px solid #087d7a;
          border-radius: 15px;
          padding: 13px;
        }

        .panelTitle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: bold;
          font-size: 18px;
          cursor: pointer;
          margin-bottom: 12px;
        }

        .panelTitle span {
          font-size: 12px;
          font-weight: normal;
        }

        .pharmacy {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 11px 0;
          border-bottom: 1px solid #ddd;
        }

        .pharmacy input {
          width: 20px;
          height: 20px;
          accent-color: #09b3a8;
        }

        .pharmacyInfo {
          display: flex;
          flex-direction: column;
          flex: 1;
          gap: 5px;
          min-width: 0;
        }

        .pharmacyInfo strong {
          font-size: 13px;
        }

        .pharmacyInfo small {
          font-size: 11px;
        }

        .pharmacyContact {
          display: flex;
          flex-direction: column;
          gap: 4px;
          align-items: flex-end;
          min-width: 0;
        }

        .pharmacyContact a {
          color: #087d7a;
          font-size: 11px;
          text-decoration: none;
          font-weight: bold;
          white-space: nowrap;
        }

        .pharmacyContact a:last-child {
          font-size: 10px;
          word-break: break-all;
          white-space: normal;
          text-align: right;
        }

        .smallText {
          font-size: 12px;
          color: #65737d;
        }

        .subtitle {
          margin: -4px 0 10px 45px;
          font-size: 13px;
        }

        .productBox {
          border: 2px solid #087d7a;
          padding: 10px;
          border-radius: 14px;
        }

        .productInput {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .productInput span {
          font-size: 27px;
        }

        .productInput input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          font-size: 14px;
          padding: 9px 0;
        }

        .productInput button {
          border: 1px solid #09a99f;
          background: white;
          color: #087d7a;
          font-size: 25px;
          border-radius: 8px;
        }

        .productItem {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid #ddd;
          padding: 8px;
        }

        .productItem button {
          color: #d33;
          border: none;
          background: transparent;
        }

        .sendButton {
          display: block;
          margin: 12px 0 0 auto;
          background: #09b3a8;
          color: white;
          border: none;
          border-radius: 10px;
          padding: 11px 22px;
          font-weight: bold;
        }

        .notice {
          font-size: 13px;
          color: #087d7a;
        }

        .legend {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 12px;
          margin: 12px 0;
        }

        .chatIcon {
          background: #09b3a8;
          color: white;
          border-radius: 50%;
          padding: 9px;
        }

        .reply {
          padding: 12px 0;
          border-bottom: 1px solid #ddd;
          font-size: 13px;
        }

        .reply div {
          display: flex;
          justify-content: space-between;
          gap: 8px;
        }

        .reply p {
          margin: 7px 0;
        }

        .reply div span {
          color: #71808a;
          font-size: 11px;
        }

        footer {
          background: #09b3a8;
          color: white;
          text-align: center;
          padding: 20px 10px;
          font-size: 12px;
          margin: 20px -18px -18px;
        }

        footer strong {
          font-size: 20px;
        }

        @media (max-width: 430px) {
          .app {
            padding: 12px;
          }

          .pharmacy {
            flex-wrap: wrap;
          }

          .pharmacyInfo {
            flex-basis: 65%;
          }

          .legend {
            gap: 7px;
          }
        }
      `}</style>

    </main>
  );
}
