"use client";
import { useState, useEffect } from "react";

const TELEFONO_PRUEBA = "34634467345";
const FARMACIAS: string[][] = [
  ["AGUILAR HURTADO FELISA", "Málaga", "C/ TOMÁS HEREDIA, 23 - 29001"],
  ["LEDRO CARABAÑO BLANCA", "Málaga", "C/ PASEO MARÍTIMO ANTONIO MACHADO, 60 - 29002"],
  ["MUÑOZ ESTRADA CARMEN", "Málaga", "C/ SOR TERESA PRAT, 54 - 29003"],
  ["CASTRO ROSALES MANUEL DE", "Málaga", "C/ CAMINO DEL PATIO, 21 EDIFICIO LAS PIRÁMIDES - 29004"],
  ["FAJARDO PAREDES PALOMA CRISTINA", "Málaga", "C/ PICO DE LAS PALOMAS, 34-36 - 29005"],
  ["RICO NISTAVES MARIA CRISTINA", "Málaga", "C/ PUERTA DEL MAR NUM. 5 Y 7 - 29005"],
  ["AMARES LABRADOR MARIA ESTELA", "Málaga", "C/ ORTEGA Y GASSET, 80 - 29006"],
  ["JURADO RUIZ ELVIRA PATRICIA - RUIZ LOBATO Mª ANGELES", "Málaga", "C/ AVDA. ANDALUCIA, 7C - HORACIO LENGO, 19 - 29006"],
  ["GARCÍA DELGADO PILAR", "Málaga", "C/ AV. JOSE ORTEGA Y GASSET, 190 - 29006"],
  ["CHACÓN AGUILAR ISABEL", "Málaga", "C/ CAPITÁN HUELIN, 40 - 29007"],
  ["RODRÍGUEZ SIERRAS FRANCISCO JOSE", "Málaga", "C/ DON JUAN DE AUSTRIA, 32 - 29007"],
  ["MACHADO REYERO Mª PRESENTACIÓN Y Mª ELENA", "Málaga", "C/ MÁLAGA, 156 - 29007"],
  ["HURTADO RUIZ EMILIO - GONZÁLEZ BALBA AGUEDA", "Málaga", "C/ ORIÓN MELLES, 8 - 29007"],
  ["ZAMORANO TORO MARIA INMACULADA", "Málaga", "C/ POETA XIMÉNEZ MOLINA, 1 BAJO, SAN MARTÍN - 29007"],
  ["SÁNCHEZ COBOS CONCEPCIÓN", "Málaga", "C/ AV. JOSE RIBERA 16, COLONIA STA. INÉS - 29007"],
  ["GALLARDO DE LA CUEVA MATILDE", "Málaga", "C/ INGENIERO CARLOS MAYA, 58 - 29007"],
  ["HERMOSO SÁNCHEZ JAVIER MANUEL", "Málaga", "C/ CAMINO DE SUÁREZ, 99 - 29007"],
  ["MUÑOZ FERNÁNDEZ ELISA", "Málaga", "C/ FERNANDO ROSILLO, 1 - 29007"],
  ["PICO NISTAVES MARIA CONCEPCIÓN", "Málaga", "C/ ANTONIO LUIS, 1 Y 10 - 29007"],
  // --- AQUÍ SIGUE EL RESTO DE TU LISTA ---
  // Pega aquí el resto tal cual, sin borrar nada:
  // ["NOMBRE", "Málaga", "C/ DIRECCIÓN - CP"],
];
const CIUDADES_CON_DISTRITO = ["Málaga"];
const DISTRITOS: Record<string,string[]> = { "Málaga": ["Centro","Este","Ciudad Jardín","Bailén-Miraflores","Palma-Palmilla","Cruz de Humilladero","Carretera de Cádiz","Churriana","Campanillas","Puerto de la Torre","Teatinos-Universidad"] };

export default function Page() {
  const [ciudad, setCiudad] = useState("Málaga");
  const [ciudadGuardada, setCiudadGuardada] = useState("");
  const [cambiandoCiudad, setCambiandoCiudad] = useState(false);
  const [distrito, setDistrito] = useState("");
  const [horario, setHorario] = useState<"diurno"|"festivo"|"guardia">("diurno");
  const [producto, setProducto] = useState("");
  const [productos, setProductos] = useState<string[]>([]);
  const [notas, setNotas] = useState<Record<string,string>>({});
  const [respuestas, setRespuestas] = useState<Record<string,string>>({});
  const [resultados, setResultados] = useState<string[][]>([]);
  const [esperando, setEsperando] = useState(false);
  const [llamadasAbierto, setLlamadasAbierto] = useState(true);
  const [anotacionesFinalizadas, setAnotacionesFinalizadas] = useState(false);
  const [verRecientes, setVerRecientes] = useState(false);
  const [verFiltros, setVerFiltros] = useState(false);
  const [quedan, setQuedan] = useState(10);

  useEffect(()=>{ const c=localStorage.getItem("ciudadSiempre")||""; if(c){setCiudadGuardada(c); setCiudad(c);} },[]);
  const necesitaDistrito = CIUDADES_CON_DISTRITO.includes(ciudad);
  const puedePasar = !necesitaDistrito || distrito !== "";

  function elegirCiudad(nueva:string){
    setCiudad(nueva); setDistrito(""); setCambiandoCiudad(false);
    if(confirm("¿Quieres guardar esta como tu ciudad de siempre?")){
      localStorage.setItem("ciudadSiempre", nueva); setCiudadGuardada(nueva);
    }
  }
  function anadirProducto(){
    if(!producto.trim()) return;
    setProductos([...productos, producto.trim()]); setProducto("");
    setTimeout(()=>setLlamadasAbierto(false), 600); // se cierra despacio al bajar al producto
  }
  function consultar(){
    if(!puedePasar){ alert("Primero pon el distrito"); return; }
    if(!anotacionesFinalizadas){ alert("Primero dale a Finalizar en Anotaciones"); return; }
    setEsperando(true);
    setResultados(FARMACIAS.filter(f=>f[1]===ciudad).slice(0,3));
  }
  async function compartir(){
    const texto = "FarmaCerca 24h - " + ciudad + (distrito ? " - " + distrito : "") + "\n" + productos.join("\n");
    if(navigator.share){ await navigator.share({title:"FarmaCerca 24h", text:texto, url:location.href}); }
    else { await navigator.clipboard.writeText(texto + "\n" + location.href); alert("Copiado para compartir"); }
  }
  function descargar(){
    const texto = "FarmaCerca 24h\nCiudad: "+ciudad+"\nDistrito: "+distrito+"\n\nProductos:\n"+productos.map(p=>p+" | Notas: "+(notas[p]||"")+" | Respuesta: "+(respuestas[p]||"")).join("\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([texto],{type:"text/plain"}));
    a.download="farmacerca24h.txt"; a.click();
  }

  const overlay:any={position:"fixed",inset:0,background:"rgba(0,0,0,.35)",zIndex:50,padding:16};
  const caja:any={background:"#fff",borderRadius:12,padding:16,maxWidth:520,margin:"40px auto"};

  return (
    <div style={{fontFamily:"Arial",maxWidth:600,margin:"0 auto",padding:12}}>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"2px solid #00a651",paddingBottom:10}}>
        <div style={{fontWeight:"bold",fontSize:22}}>➕ Farmacerca <span style={{background:"#00a651",color:"#fff",padding:"2px 8px",borderRadius:10}}>24h</span><div style={{fontSize:13,fontWeight:"normal"}}>A un mensaje de ti</div></div>
      </header>

      <div style={{display:"flex",gap:8,marginTop:10}}>
        <button onClick={compartir} style={{flex:1,padding:12,borderRadius:10,fontWeight:"bold",color:"#007a33",background:"#e6f7ee",border:"2px solid #00a651"}}>↗ Compartir</button>
        <button onClick={descargar} style={{flex:1,padding:12,borderRadius:10,fontWeight:"bold",color:"#007a33",background:"#e6f7ee",border:"2px solid #00a651"}}>⬇ Descargar</button>
      </div>

      <p><b>Ciudad:</b> 📍 {ciudad} <button onClick={()=>setCambiandoCiudad(!cambiandoCiudad)} style={{marginLeft:8,padding:"6px 12px",borderRadius:8,border:"2px solid #00a651",background:"#e6f7ee",color:"#007a33",fontWeight:"bold"}}>Cambiar</button></p>
      {cambiandoCiudad && (
        <select value={ciudad} onChange={e=>elegirCiudad(e.target.value)} style={{width:"100%",padding:12,border:"2px solid #00a651",borderRadius:10,fontSize:16}}>
          <option>Málaga</option><option>Alaró</option><option>Inca</option><option>Manacor</option>
        </select>
      )}

      {necesitaDistrito && (
        <select value={distrito} onChange={e=>setDistrito(e.target.value)} style={{width:"100%",padding:12,marginTop:8,border:"2px solid #00a651",borderRadius:10,fontSize:16}}>
          <option value="">Elige distrito</option>
          {(DISTRITOS[ciudad]||[]).map(d=><option key={d}>{d}</option>)}
        </select>
      )}

      <div style={{display:"flex",gap:8,marginTop:10}}>
        <button onClick={()=>setVerRecientes(true)} style={{flex:1,padding:10,borderRadius:10}}>Recientes</button>
        <button onClick={()=>setVerFiltros(true)} style={{flex:1,padding:10,borderRadius:10}}>Filtros</button>
      </div>
      {verRecientes && <div style={overlay} onClick={()=>setVerRecientes(false)}><div style={caja} onClick={()=>setVerRecientes(false)}><b>Recientes</b><p>{productos.join(", ")||"Sin recientes"}</p><small>Toca cualquier lado para salir</small></div></div>}
      {verFiltros && <div style={overlay} onClick={()=>setVerFiltros(false)}><div style={caja} onClick={()=>setVerFiltros(false)}><b>Filtros</b><p>Diurno / Guardia / Festivo</p><small>Toca cualquier lado para salir</small></div></div>}

      <p><b>Horario:</b></p>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {(["diurno","guardia","festivo"] as const).map(h=><label key={h} style={{border:"1px solid #ddd",padding:8,borderRadius:8}}><input type="checkbox" checked={horario===h} onChange={()=>setHorario(h)}/> {h}</label>)}
      </div>

      <div style={{border:"2px solid #00a651",borderRadius:12,padding:llamadasAbierto?12:6,marginTop:12,width:llamadasAbierto?"100%":"62%",maxWidth:llamadasAbierto?"100%":340,transition:"all 1.2s ease",boxSizing:"border-box"}}>
        <b onClick={()=>setLlamadasAbierto(!llamadasAbierto)}>📞 Llamar a las farmacias {llamadasAbierto?"▲":"▼"}</b>
        {llamadasAbierto && <p style={{margin:"8px 0 0"}}>Aquí van las llamadas a las farmacias.</p>}
      </div>

      <h3 style={{color:"#008040"}}>Escribir los productos</h3>
      <div style={{display:"flex",gap:5}}>
        <input value={producto} onChange={e=>setProducto(e.target.value)} onKeyDown={e=>e.key==="Enter"&&anadirProducto()} placeholder="🔍 ¿Qué necesitas? Escribe el producto..." style={{flex:1,padding:12,border:"2px solid #00a651",borderRadius:"10px 0 0 10px",fontSize:16}}/>
        <button onClick={anadirProducto} style={{background:"#00a651",color:"#fff",border:0,padding:"12px 18px",borderRadius:"0 10px 10px 0",fontWeight:"bold"}}>Añadir</button>
      </div>

      {productos.length>0 && <div style={{marginTop:6}}><b>Productos anotados</b>{productos.map(p=><div key={p} style={{borderBottom:"1px solid #ddd",padding:8}}>{p}</div>)}</div>}

      <h3 style={{color:"#008040"}}>Anotaciones</h3>
      {productos.map(p=>(
        <div key={p} style={{display:"flex",gap:8,borderBottom:"1px solid #ddd",padding:8}}>
          <span style={{flex:1}}>{p}</span>
          <input placeholder="Nota" value={notas[p]||""} onChange={e=>setNotas({...notas,[p]:e.target.value})} style={{flex:1,padding:8,borderRadius:8,border:"1px solid #ccc"}}/>
        </div>
      ))}
      <button onClick={()=>setAnotacionesFinalizadas(true)} style={{width:"100%",padding:12,marginTop:8,borderRadius:10,background:"#00a651",color:"#fff",border:0,fontWeight:"bold"}}>Finalizar Anotaciones</button>

      <button disabled={!puedePasar} onClick={consultar} style={{width:"100%",padding:15,marginTop:10,borderRadius:10,background:puedePasar?"#00c853":"#ccc",color:"#fff",border:0,fontWeight:"bold",fontSize:18}}>Consultar</button>
      {!puedePasar && <p style={{color:"#c00",fontWeight:"bold"}}>Pon el distrito para pasar a las farmacias</p>}

      {anotacionesFinalizadas && (
        <div style={{border:"2px solid #00a651",borderRadius:12,marginTop:12,overflow:"hidden"}}>
          <div style={{display:"flex",fontWeight:"bold",background:"#e6f7ee"}}>
            <div style={{flex:1,padding:10}}>Notas</div>
            <div style={{width:2,background:"#00a651"}}/>
            <div style={{flex:1,padding:10}}>Respuestas</div>
          </div>
          {esperando && <p style={{padding:"8px 10px",margin:0,fontWeight:"bold",color:"#008040"}}>Esperando respuesta</p>}
          {productos.map(p=>(
            <div key={p} style={{display:"flex",borderTop:"1px solid #bbb"}}>
              <div style={{flex:1,padding:10}}>{p}<br/><small>{notas[p]||""}</small></div>
              <div style={{width:2,background:"#00a651"}}/>
              <div style={{flex:1,padding:10}}>{respuestas[p]||"—"}</div>
            </div>
          ))}
        </div>
      )}

      {resultados.map((f,i)=>(
        <div key={f[0]} style={{border:"2px solid #00a651",borderRadius:12,padding:10,margin:"10px 0"}}>
          <b>{i+1}. {f[0]}</b><br/>📍 {f[2]} - {f[1]}<br/>
          <button onClick={()=>window.open(`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent("Hola "+f[0]+", necesito: "+productos.join(", "))}`,"_blank")} style={{background:"#00c853",color:"#fff",border:0,padding:"8px 14px",borderRadius:8,fontWeight:"bold",marginTop:6}}>💬 Chat</button>
        </div>
      ))}

      <footer style={{textAlign:"center",padding:15,fontSize:13}}>
        <b>➕ Farmacerca 24h</b><p>FarmaCerca 24 h solo informa de disponibilidad.<br/>La venta y dispensación la realiza la farmacia autorizada.</p>
      </footer>
    </div>
  );
}
