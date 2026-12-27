"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
const TELEFONO_PRUEBA = "34634467345";
const EMAIL_CONTACTO = "contacto@farmacerca24h.es";
const PRODUCTOS = ["Paracetamol","Ibuprofeno","Aspirina","Omeprazol","Amoxicilina","Azitromicina","Loratadina","Cetirizina","Ventolin","Salbutamol","Synalar","Betadine","Cristalmina","Apiretal","Dalsy","Nolotil","Enantyum","Voltaren","Frenadol","Bisolvon","Strepsils","Tantum Verde","Reflex","Thrombocid","Bepanthol","Positon","Clotrimazol","Canesten","Monurol","Augmentine","Metformina","Atorvastatina","Enalapril","Losartan","Sintrom","Adiro","Lorazepam","Melatonina","Valeriana","Duphalac","Fortasec","Primperan","Almax","Buscapina","Espidifen","Termalgin","Gelocatil","Magnesio","Vitamina D","Vitamina C","Hierro","Suero oral","Tiritas","Gasas","Termómetro","Test de embarazo","Preservativos","Pañales","Crema solar","Fenistil","Urbason","Colirio","Otix","Nasonex","Rhinomer","Vicks Vaporub"];
const NO_PRODUCTO = ["hola","gracias","adios","quiero","necesito","tengo","tienes","vale","ok","por favor","ayuda","cuanto vale","donde esta","abierto","cerrado","horario","telefono","jajaja","prueba","test","asdf","xxx","puta","puto","mierda","joder","coño","cabron","cabrón","idiota","imbecil","imbécil","gilipollas","hijo de puta","maricon","maricón","zorra","perra","culo","polla","hostia","me cago"];
const normalizar = (s:string)=>(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().replace(/\s+/g," ");
const sinSector = (s:string)=>(s||"").replace(/\bsector\b/gi,"").replace(/\s+/g," ").trim();
const ahoraTexto = ()=>{ const d=new Date(); return {dia:d.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"}),hora:d.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}; };
const IconoTelefonoPerfil = () => (<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>);
const IconoBocadillo = () => (<svg width="36" height="36" viewBox="0 0 24 24" fill="#22c55e"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><circle cx="8" cy="11.5" r="1.3" fill="#fff"/><circle cx="12" cy="11.5" r="1.3" fill="#fff"/><circle cx="16" cy="11.5" r="1.3" fill="#fff"/></svg>);
const IconoCompartir = () => (<span style={{background:"#16a34a",borderRadius:8,width:38,height:38,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></span>);
const IconoDescargar = () => (<span style={{background:"#16a34a",borderRadius:8,width:38,height:38,display:"inline-flex",alignItems:"center",justifyContent:"center"}}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg></span>);
const IconoPersona = () => (<svg width="26" height="26" viewBox="0 0 24 24" fill="#38bdf8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6z"/></svg>);
const IconoTienda = () => (<span style={{fontSize:24}}>🏪</span>);
const IconoReloj = () => (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>);
const IconoEmbudo = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="#0f766e"><path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"/></svg>);
const IconoDiana = () => (<span style={{color:"#16a34a",fontSize:22}}>◎</span>);

export default function Page(){
  const [vista,setVista]=useState<"cliente"|"farmacia">("cliente");
  const [hora,setHora]=useState(12);
  const [farmaciasDb,setFarmaciasDb]=useState<any[]>([]); const [guardiasDb,setGuardiasDb]=useState<any[]>([]);
  const [localidad,setLocalidad]=useState(""); const [busquedaCiudad,setBusquedaCiudad]=useState(""); const [distrito,setDistrito]=useState("");
  const [mostrarSugerencias,setMostrarSugerencias]=useState(false);
  const [texto,setTexto]=useState(""); const [productos,setProductos]=useState<string[]>([]); const [errorProducto,setErrorProducto]=useState("");
  const [finalizado,setFinalizado]=useState(false);
  const [paginaFarmacia,setPaginaFarmacia]=useState(0); const [paginaConsulta,setPaginaConsulta]=useState(0);
  const [busquedaFarmacia,setBusquedaFarmacia]=useState(""); const [busquedaConsulta,setBusquedaConsulta]=useState("");
  const [mostrarBuscador,setMostrarBuscador]=useState(false); const [mostrarBuscadorResp,setMostrarBuscadorResp]=useState(false);
  const [recientesLlamadas,setRecientesLlamadas]=useState<any[]>([]); const [recientesResp,setRecientesResp]=useState<any[]>([]);
  const [verRecLlamadas,setVerRecLlamadas]=useState(false); const [verRecResp,setVerRecResp]=useState(false);
  const [respuestas,setRespuestas]=useState<Record<string,string>>({}); const [enviadasA,setEnviadasA]=useState<string[]>([]);
  const [llamadaPendiente,setLlamadaPendiente]=useState<any>(null);
  const [mostrarSalir,setMostrarSalir]=useState(false); const [legal,setLegal]=useState("");
  const [bloqueado,setBloqueado]=useState(false);
  const [mostrarCompartir,setMostrarCompartir]=useState(false); const [mostrarDescargar,setMostrarDescargar]=useState(false);
  const [urlActual,setUrlActual]=useState(""); const [compartido,setCompartido]=useState(false);
  const [mostrarAvisoUbicacion,setMostrarAvisoUbicacion]=useState(false); const [buscandoUbicacion,setBuscandoUbicacion]=useState(false); const [mensajeUbicacion,setMensajeUbicacion]=useState("");
  const [noLeidas,setNoLeidas]=useState(0); const [silenciado,setSilenciado]=useState(false); const [verAjustes,setVerAjustes]=useState(false);
  const [mensajeRespuesta,setMensajeRespuesta]=useState<any>(null); const [mostrarLista,setMostrarLista]=useState(true);
  const toqueX=useRef<number|null>(null); const productoRef=useRef<HTMLInputElement|null>(null);

  useEffect(()=>{ try{
    setUrlActual(window.location.href); document.title="Farmacerca24h";
    setHora(new Date().getHours()+new Date().getMinutes()/60);
    const c=localStorage.getItem("farmacerca_ciudad_siempre")||""; const d=localStorage.getItem("farmacerca_distrito_siempre")||"";
    if(c){ setLocalidad(c); setBusquedaCiudad(c); } if(d) setDistrito(d);
    const rl=localStorage.getItem("farmacerca_recientes_llamadas2"); if(rl) setRecientesLlamadas(JSON.parse(rl));
    const rr=localStorage.getItem("farmacerca_recientes_resp2"); if(rr) setRecientesResp(JSON.parse(rr));
    if(localStorage.getItem("farmacerca_cliente_bloqueado")==="1") setBloqueado(true);
    if(localStorage.getItem("farmacerca_silenciado")==="1") setSilenciado(true);
  }catch(e){}
    window.history.pushState(null,"",window.location.href);
    const atras=()=>{ setMostrarSalir(true); window.history.pushState(null,"",window.location.href); };
    window.addEventListener("popstate",atras); return ()=>window.removeEventListener("popstate",atras);
  },[]);
  useEffect(()=>{ try{ const nav:any=navigator; if(nav.setAppBadge){ if(noLeidas>0) nav.setAppBadge(noLeidas); else if(nav.clearAppBadge) nav.clearAppBadge(); } }catch(e){} },[noLeidas]);
  useEffect(()=>{ (async()=>{
    const hoy=new Date(); if(hoy.getHours()<9.5) hoy.setDate(hoy.getDate()-1);
    const fecha=hoy.toISOString().slice(0,10);
    const [f,g]=await Promise.all([
      supabase.from("farmacias_malaga").select("pharmacy_key,titular,direccion,codigo_postal,localidad,sector,horario_habitual,service_status").order("localidad").range(0,999),
      supabase.from("guardias_malaga").select("id,fecha,localidad,sector,direccion,tipo_guardia,horario,titular").eq("fecha",fecha)
    ]);
    if(!f.error&&f.data) setFarmaciasDb(f.data); if(!g.error&&g.data) setGuardiasDb(g.data);
  })(); },[]);

  const soloGuardia=hora<9||hora>=21.5;
  const listaFarmacias=farmaciasDb.map((f:any)=>({clave:f.pharmacy_key,nombre:f.titular||"Farmacia",ciudad:f.localidad,direccion:`${f.direccion}${f.codigo_postal?" - "+f.codigo_postal:""}`,distrito:sinSector(f.sector||""),horario:f.horario_habitual||"8:00 - 21:30"}));
  const listaGuardias=guardiasDb.map((g:any)=>({clave:"guardia-"+g.id,nombre:g.titular||"Farmacia de Guardia",ciudad:g.localidad,direccion:g.direccion,distrito:sinSector(g.sector||""),horario:g.horario||"Guardia"}));
  const listaActiva=soloGuardia&&listaGuardias.length?listaGuardias:listaFarmacias;
  const localidades=Array.from(new Set(listaActiva.map(f=>f.ciudad))).sort();
  const distritos=Array.from(new Set(listaFarmacias.filter(f=>f.ciudad===localidad).map(f=>f.distrito).filter(Boolean))).sort();
  const filtradas=listaActiva.filter(f=>(!localidad||f.ciudad===localidad)&&(!distrito||distrito==="Todos los distritos"||f.distrito===distrito));
  const farmBusqueda=filtradas.filter(f=>!busquedaFarmacia||normalizar(f.nombre+" "+f.direccion+" "+f.distrito).includes(normalizar(busquedaFarmacia)));
  const consBusqueda=filtradas.filter(f=>!busquedaConsulta||normalizar(f.nombre+" "+f.direccion+" "+f.distrito).includes(normalizar(busquedaConsulta)));
  const pagF=Math.min(paginaFarmacia,Math.max(0,farmBusqueda.length-1));
  const pagC=Math.min(paginaConsulta,Math.max(0,consBusqueda.length-1));
  const sugerenciasCiudad=busquedaCiudad&&busquedaCiudad!==localidad?localidades.filter(l=>normalizar(l).startsWith(normalizar(busquedaCiudad))):localidades;
  const sugerenciasProducto=texto.trim().length>=2?PRODUCTOS.filter(p=>normalizar(p).includes(normalizar(texto))).slice(0,6):[];

  const elegirCiudad=(c:string)=>{ setLocalidad(c); setBusquedaCiudad(c); setMostrarSugerencias(false); setDistrito(""); localStorage.setItem("farmacerca_ciudad_siempre",c); localStorage.removeItem("farmacerca_distrito_siempre"); };
  const cambiarCiudad=()=>{ setLocalidad(""); setBusquedaCiudad(""); setDistrito(""); localStorage.removeItem("farmacerca_ciudad_siempre"); localStorage.removeItem("farmacerca_distrito_siempre"); setMostrarSugerencias(true); };
  const elegirDistrito=(d:string)=>{ setDistrito(d); localStorage.setItem("farmacerca_distrito_siempre",d); };
  const usarMiUbicacion=()=>{ setMostrarAvisoUbicacion(false);
    if(!navigator.geolocation){ setMensajeUbicacion("Este móvil no permite usar la ubicación. Elige tu ciudad o pedanía a mano."); return; }
    setBuscandoUbicacion(true); setMensajeUbicacion("");
    navigator.geolocation.getCurrentPosition(async(pos)=>{
      try{ const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&zoom=10&accept-language=es`);
        const datos=await r.json(); const dir=datos.address||{};
        const nombres=[dir.city,dir.town,dir.village,dir.municipality,dir.suburb,dir.hamlet].filter(Boolean) as string[];
        const encontrada=localidades.find(l=>nombres.some(n=>normalizar(l)===normalizar(n)||normalizar(l).includes(normalizar(n))||normalizar(n).includes(normalizar(l))));
        if(encontrada){ elegirCiudad(encontrada); setMensajeUbicacion(`📍 Estás en ${encontrada}. Ya te hemos puesto esa ciudad.`); }
        else setMensajeUbicacion(nombres[0]?`📍 Estás en ${nombres[0]}, pero no está en nuestra lista. Elige tu ciudad o pedanía a mano.`:"No hemos podido saber tu ciudad. Elige tu ciudad o pedanía a mano.");
      }catch(e){ setMensajeUbicacion("No hemos podido saber tu ciudad. Elige tu ciudad o pedanía a mano."); }
      setBuscandoUbicacion(false);
    },()=>{ setBuscandoUbicacion(false); setMensajeUbicacion("No has dado permiso de ubicación. No pasa nada, elige tu ciudad o pedanía a mano."); },{timeout:10000}); };
  const textoCompartir="Mira FarmaCerca 24h, a un mensaje de ti. Consulta si tu farmacia tiene tu producto en stock y guarda el acceso directo en tu móvil: ";
  const compartirProximidad=async()=>{ try{ if(navigator.share){ await navigator.share({title:"FarmaCerca 24h - A un mensaje de ti",text:textoCompartir,url:window.location.href}); setCompartido(true); setMostrarCompartir(false); setTimeout(()=>setCompartido(false),3000); } else { await navigator.clipboard.writeText(textoCompartir+window.location.href); alert("Enlace copiado. Ahora activa Bluetooth y Wi-Fi y elige un dispositivo cercano."); } }catch(e){} };
  const compartirWhatsApp=()=>{ window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir+window.location.href)}`,"_blank"); setCompartido(true); setMostrarCompartir(false); setTimeout(()=>setCompartido(false),3000); };
  const compartirCorreo=()=>{ window.open(`mailto:?subject=${encodeURIComponent("FarmaCerca 24h")}&body=${encodeURIComponent(textoCompartir+window.location.href)}`,"_blank"); setMostrarCompartir(false); };
  const copiarEnlace=async()=>{ await navigator.clipboard.writeText(window.location.href); setCompartido(true); setMostrarCompartir(false); setTimeout(()=>setCompartido(false),3000); };
  const qrUrl=`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=16a34a&data=${encodeURIComponent(urlActual||"https://farmacerca24h.es")}`;
  const buscarFarmacia=(v:string)=>{ setBusquedaFarmacia(v); setPaginaFarmacia(0);
    if(v.trim().length>=3&&!filtradas.some(f=>normalizar(f.nombre+" "+f.direccion).includes(normalizar(v)))) setTimeout(()=>setBusquedaFarmacia(""),1200); };
  const buscarConsulta=(v:string)=>{ setBusquedaConsulta(v); setPaginaConsulta(0);
    if(v.trim().length>=3&&!filtradas.some(f=>normalizar(f.nombre+" "+f.direccion).includes(normalizar(v)))) setTimeout(()=>setBusquedaConsulta(""),1200); };
  const esProducto=(t:string)=>{ const n=normalizar(t); if(n.length<3) return false;
    if(NO_PRODUCTO.some(p=>n===normalizar(p)||n.includes(normalizar(p)))) return false;
    return /^[a-z0-9% ]+$/.test(n)&&n.split(" ").length<=4; };
  const agregarProducto=(valor?:string)=>{ const limpio=(valor||texto).trim();
    if(!esProducto(limpio)){ setErrorProducto("Solo puedes escribir un producto de farmacia"); setTexto(""); setTimeout(()=>setErrorProducto(""),3000); return; }
    const exacto=PRODUCTOS.find(p=>normalizar(p)===normalizar(limpio))||limpio.replace(/^./,c=>c.toUpperCase());
    if(productos.some(p=>normalizar(p)===normalizar(exacto))){ setErrorProducto("Ese producto ya lo has puesto"); setTexto(""); return; }
    setProductos([...productos,exacto]); setTexto(""); setFinalizado(false); setErrorProducto(""); };
  const deslizar=(e:any,pagina:number,total:number,setPagina:any)=>{
    if(e.type==="touchstart") toqueX.current=e.touches[0].clientX;
    if(e.type==="touchend"&&toqueX.current!==null){ const dif=toqueX.current-e.changedTouches[0].clientX;
      if(dif>40) setPagina(Math.min(total-1,pagina+1)); if(dif<-40) setPagina(Math.max(0,pagina-1)); toqueX.current=null; } };
  const terminarLlamada=(resultado:string)=>{ if(!llamadaPendiente) return; const a=ahoraTexto();
    const nueva=[{clave:llamadaPendiente.clave,nombre:llamadaPendiente.nombre,resultado,dia:a.dia,hora:a.hora},...recientesLlamadas];
    setRecientesLlamadas(nueva); localStorage.setItem("farmacerca_recientes_llamadas2",JSON.stringify(nueva)); setLlamadaPendiente(null); };
  const sonar=()=>{ if(!silenciado){ try{ const ctx=new (window.AudioContext||(window as any).webkitAudioContext)(); const o=ctx.createOscillator(); const g=ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.frequency.value=880; g.gain.value=0.15; o.start(); o.stop(ctx.currentTime+0.35); }catch(e){} }
    if(navigator.vibrate) navigator.vibrate(200); };
  const consultar=(f:any)=>{ if(bloqueado) return alert("Has sido bloqueado");
    if(!localidad) return alert("Primero elige tu ciudad o pedanía");
    if(!productos.length) return alert("Escribe primero el producto");
    if(!finalizado) return alert("Dale a Anotar en la barra del producto");
    if(!enviadasA.includes(f.clave)) setEnviadasA([...enviadasA,f.clave]); };
  const responder=(f:any,resp:string)=>{ setRespuestas({...respuestas,[f.clave]:resp}); const a=ahoraTexto();
    const nueva=[{clave:f.clave,nombre:f.nombre,respuesta:resp,dia:a.dia,hora:a.hora},...recientesResp];
    setRecientesResp(nueva); localStorage.setItem("farmacerca_recientes_resp2",JSON.stringify(nueva));
    setNoLeidas(n=>n+1); setMensajeRespuesta({nombre:f.nombre,respuesta:resp}); sonar(); setVista("cliente"); };
  const voyALaFarmacia=(f:any)=>{ window.open(`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(`Hola ${f.nombre}. Producto: ${productos.join(", ")}. Voy a la farmacia.`)}`,"_blank");
    setEnviadasA(enviadasA.filter(c=>c!==f.clave)); const copia={...respuestas}; delete copia[f.clave]; setRespuestas(copia); };
  const seguirConsulta=()=>{ setFinalizado(false); productoRef.current?.scrollIntoView({behavior:"smooth",block:"center"}); setTimeout(()=>productoRef.current?.focus(),500); };

  const btn=(bg:string):any=>({background:bg,color:"#fff",border:"none",padding:"12px 6px",borderRadius:10,fontWeight:"bold",fontSize:14,cursor:"pointer",width:"100%"});
  const caja:any={border:"2px solid #0f766e",borderRadius:14,padding:12,margin:"10px 0",background:"#fff",position:"relative"};
  const titulo=(n:number,textoTitulo:string,icono:any)=>(<div style={{display:"flex",alignItems:"center",gap:8,margin:"16px 0 6px"}}><span style={{width:28,height:28,background:"#00bfa6",color:"#fff",borderRadius:"50%",display:"inline-flex",alignItems:"center",justifyContent:"center",fontWeight:"bold"}}>{n}</span><b style={{fontSize:19}}>{textoTitulo}</b>{icono}</div>);
  const flechas=(pagina:number,total:number,setPagina:any)=>(<div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:60,marginTop:6}}>
    <button onClick={()=>setPagina(Math.max(0,pagina-1))} style={{border:"none",background:"none",fontSize:26,color:"#9ca3af"}}>‹</button>
    <b style={{fontSize:13}}>{total?pagina+1:0} de {total}</b>
    <button onClick={()=>setPagina(Math.min(total-1,pagina+1))} style={{border:"none",background:"none",fontSize:26,color:"#9ca3af"}}>›</button></div>);
  const recientes=(lista:any[],ver:boolean,setVer:any,ir:any)=>ver?(<div onClick={()=>setVer(false)} style={{position:"fixed",inset:0,zIndex:40}}>
    <div onClick={e=>e.stopPropagation()} style={{background:"#f0fdfa",border:"1.5px solid #00bfa6",borderRadius:10,padding:10,margin:"8px 12px"}}>
      <b style={{fontSize:13}}>Recientes</b>
      {lista.length===0&&<span style={{display:"block",fontSize:12,color:"#666"}}>Todavía no hay recientes.</span>}
      {lista.map((r,i)=>(<span key={i} onClick={()=>{ir(r);setVer(false);}} style={{display:"block",fontSize:13,padding:"8px 0",borderBottom:"1px solid #e5e7eb",cursor:"pointer"}}><b>{r.nombre}</b> · {r.dia} · {r.hora}<span style={{display:"block"}}>{r.resultado||r.respuesta}</span></span>))}
    </div></div>):null;
  const emailDeFarmacia=(nombre:string)=>`${normalizar(nombre).replace("farmacia","").trim().split(" ")[0]||"farmacia"}@farmacerca.es`;
  const hojaLlamada=(f:any)=>f?(<div onTouchStart={e=>deslizar(e,pagF,farmBusqueda.length,setPaginaFarmacia)} onTouchEnd={e=>deslizar(e,pagF,farmBusqueda.length,setPaginaFarmacia)} style={{touchAction:"pan-y"}}>
    <b style={{fontSize:16,display:"block"}}>{f.nombre}</b>
    <span style={{fontSize:13,color:"#16a34a",fontWeight:"bold",display:"block"}}>{soloGuardia?"Guardia":"Abierta"} · {f.horario}</span>
    <span style={{fontSize:13,color:"#666",display:"block"}}>{f.direccion}{f.distrito?" - "+f.distrito:""}</span>
    <span style={{fontSize:13,display:"flex",gap:6,marginTop:6}}>
      <a href={`mailto:${emailDeFarmacia(f.nombre)}`} style={{color:"#0f766e",textDecoration:"none",fontWeight:"bold"}}>✉️ Email</a><span style={{color:"#999"}}>|</span>
      <a href={`https://www.google.com/search?q=${encodeURIComponent("Farmacia "+f.nombre+" "+f.direccion+" "+f.ciudad)}`} target="_blank" rel="noreferrer" style={{color:"#0f766e",textDecoration:"none",fontWeight:"bold"}}>🌐 Web</a>
    </span>
    <div style={{display:"flex",gap:8,marginTop:10}}>
      <a href={`tel:${TELEFONO_PRUEBA}`} onClick={()=>setLlamadaPendiente(f)} style={{...btn("#00bfa6"),textDecoration:"none",textAlign:"center"}}>📞 Llamar</a>
      <button onClick={()=>window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Farmacia "+f.nombre+" "+f.direccion+" "+f.ciudad)}`,"_blank")} style={{...btn("#fff"),color:"#0369a1",border:"2px solid #0369a1"}}>📍 Cómo llegar</button>
    </div></div>):<p style={{textAlign:"center",fontSize:14}}>👆 Primero elige tu ciudad o pedanía arriba.</p>;
  const hojaRespuesta=(f:any)=>{ if(!f) return <p style={{textAlign:"center",fontSize:14}}>👆 Primero elige tu ciudad o pedanía arriba.</p>;
    const resp=respuestas[f.clave]; const enStock=resp?.includes("TENGO")&&!resp?.includes("NO"); const pedido=resp?.includes("PEDIDO");
    const icono=pedido?"✏️":resp?.includes("OTRA")?"👁️":resp?.includes("DESABASTECIMIENTO")?"⚠️":resp?.includes("NO")?"❌":resp?"✅":"—";
    return (<div onTouchStart={e=>deslizar(e,pagC,consBusqueda.length,setPaginaConsulta)} onTouchEnd={e=>deslizar(e,pagC,consBusqueda.length,setPaginaConsulta)} style={{touchAction:"pan-y"}}>
      <b style={{fontSize:16,display:"block"}}>{f.nombre}</b>
      <span style={{fontSize:13,color:"#666",display:"block"}}>{f.direccion}{f.distrito?" - "+f.distrito:""}</span>
      <div style={{display:"flex",gap:10,marginTop:10}}>
        <div style={{flex:1}}><b style={{fontSize:12}}>Notas</b>
          {productos.length?productos.map((p,i)=><span key={i} style={{display:"block",fontSize:13,padding:"6px 0",borderBottom:"1px solid #e5e7eb"}}>{icono} <b>{i+1}.</b> {p} {icono}</span>):<span style={{display:"block",fontSize:12,color:"#666"}}>Escribe un producto arriba</span>}
        </div>
        <div style={{flex:1}}><b style={{fontSize:12}}>Respuestas</b>
          <span style={{display:"block",fontSize:14,fontWeight:"bold",padding:"6px 0"}}>{enStock?"¡Lo tenemos en stock!":pedido?"✏️ Bajo pedido":resp||(enviadasA.includes(f.clave)?"Esperando respuesta…":"—")}</span>
        </div>
      </div>
      <div style={{display:"flex",gap:8,marginTop:10}}>
        <button onClick={()=>window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Farmacia "+f.nombre+" "+f.direccion)}`,"_blank")} style={{...btn("#b3e0ff"),color:"#0369a1"}}>Cómo llegar</button>
        <button onClick={()=>consultar(f)} style={btn(enviadasA.includes(f.clave)?"#999":"#00bfa6")}>{enviadasA.includes(f.clave)?"✅ Consultado":"Consultar"}</button>
      </div>
      {(enStock||pedido)&&<button onClick={()=>voyALaFarmacia(f)} style={{...btn("#16a34a"),marginTop:8}}>Voy a la farmacia</button>}
      <button onClick={seguirConsulta} style={{...btn("#fff"),color:"#0f766e",border:"1.5px solid #00bfa6",marginTop:8}}>Seguir con la consulta</button>
    </div>); };

  if(vista==="farmacia"){ const f=consBusqueda[pagC]||filtradas[0]; return (
    <main style={{maxWidth:520,margin:"0 auto",padding:14,fontFamily:"sans-serif"}}>
      <h2>Soy FARMACIA (Prueba)</h2><p>{productos.length?productos.map((p,i)=>`${i+1}. ${p}`).join(" · "):"Sin productos"}</p>
      {["✅ SÍ TENGO","✏️ BAJO PEDIDO","👁️ OTRA MARCA","⚠️ DESABASTECIMIENTO","❌ NO TENGO"].map(r=>(
        <button key={r} onClick={()=>f&&responder(f,r)} style={{...btn("#0f766e"),marginTop:8}}>{r}</button>))}
      <button onClick={()=>{setBloqueado(!bloqueado);localStorage.setItem("farmacerca_cliente_bloqueado",bloqueado?"0":"1");}} style={{...btn(bloqueado?"#16a34a":"#dc2626"),marginTop:14}}>{bloqueado?"Desbloquear cliente":"Bloquear cliente"}</button>
      <button onClick={()=>setVista("cliente")} style={{...btn("#374151"),marginTop:8}}>Volver a Soy CLIENTE</button>
    </main>); }

  return (
  <main onClick={()=>{setVerRecLlamadas(false);setVerRecResp(false);}} style={{maxWidth:520,width:"100%",margin:"0 auto",padding:12,fontFamily:"sans-serif",boxSizing:"border-box"}}>
    <style>{`@keyframes mover{0%,20%{transform:translateX(0)}80%,100%{transform:translateX(-40px)}}.moviendose{display:inline-block;animation:mover 5s ease-in-out infinite alternate;white-space:nowrap}`}</style>
    <div style={{textAlign:"center"}}><img src="/logo.png" alt="Farmacerca24h" style={{height:72,maxWidth:"100%"}} /></div>
    <div style={{display:"flex",gap:8,alignItems:"stretch"}}>
      <button onClick={()=>setMostrarCompartir(true)} style={{flex:1,background:"#fff",color:"#111",border:"1.5px solid #d1d5db",borderRadius:12,padding:"8px 4px",fontWeight:"bold",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><IconoCompartir/>Compartir</button>
      <button onClick={()=>setMostrarDescargar(true)} style={{flex:1,background:"#fff",color:"#111",border:"1.5px solid #d1d5db",borderRadius:12,padding:"8px 4px",fontWeight:"bold",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><IconoDescargar/>Descargar</button>
      <button onClick={e=>{e.stopPropagation();setVerRecResp(true);setNoLeidas(0);}} style={{position:"relative",background:"#fff",border:"1px solid #d1d5db",borderRadius:10,padding:"10px 14px",fontSize:20}}>✉️{noLeidas>0&&<span style={{position:"absolute",top:-6,right:-6,background:"red",color:"#fff",borderRadius:"50%",fontSize:12,padding:"2px 6px",fontWeight:"bold"}}>{noLeidas}</span>}</button>
      <button onClick={()=>setVerAjustes(!verAjustes)} style={{background:"#fff",border:"1px solid #d1d5db",borderRadius:10,padding:"10px 12px",fontWeight:"bold"}}>⚙️ Ajustes</button>
    </div>
    {compartido&&<p style={{fontSize:12,color:"#16a34a",fontWeight:"bold",textAlign:"center"}}>Elige WhatsApp y mándalo.</p>}
    {verAjustes&&<div style={caja}>
      <button onClick={()=>{const v=!silenciado;setSilenciado(v);localStorage.setItem("farmacerca_silenciado",v?"1":"0");}} style={btn(silenciado?"#16a34a":"#6b7280")}>{silenciado?"🔔 Activar sonido":"🔇 Silenciar sonido"}</button>
      <button onClick={async()=>{if("Notification" in window) await Notification.requestPermission();}} style={{...btn("#0f766e"),marginTop:8}}>Activar avisos en el móvil</button>
      <button onClick={()=>setNoLeidas(0)} style={{...btn("#374151"),marginTop:8}}>Marcar como leídas</button>
    </div>}
    <div style={{display:"flex",gap:8,margin:"10px 0"}}>
      <button onClick={()=>setVista("cliente")} style={{...btn("#16a34a"),display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><IconoPersona/>Soy CLIENTE</button>
      <button onClick={()=>setVista("farmacia")} style={{...btn("#9ca3af"),display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><IconoTienda/>Soy FARMACIA (Prueba)</button>
    </div>
    {bloqueado&&<p style={{background:"#fee2e2",color:"#991b1b",padding:12,borderRadius:10,fontWeight:"bold",textAlign:"center"}}>🚫 Has sido bloqueado.</p>}

    {titulo(1,"Elige tu ciudad o pedanía:",null)}
    <div style={{display:"flex",gap:8}}>
      <div style={{position:"relative",flex:1}}>
        <span style={{position:"absolute",left:12,top:12,fontSize:20,zIndex:2}}>📍</span>
        <input value={busquedaCiudad} disabled={!!localidad} onChange={e=>{setBusquedaCiudad(e.target.value);setMostrarSugerencias(true);}} onFocus={()=>setMostrarSugerencias(true)} placeholder="Buscar por ciudad o pedanía" style={{width:"100%",padding:"14px 150px 14px 42px",borderRadius:999,border:"2px solid #0f766e",fontSize:16,boxSizing:"border-box"}} />
        {localidad&&<span style={{position:"absolute",right:42,top:10,background:"#dcfce7",color:"#166534",border:"1.5px solid #16a34a",borderRadius:999,padding:"5px 10px",fontSize:13,fontWeight:"bold"}}>{listaActiva.filter(f=>f.ciudad===localidad).length} farmacias</span>}
        <button onClick={()=>setMostrarSugerencias(!mostrarSugerencias)} style={{position:"absolute",right:12,top:14,background:"transparent",color:"#16a34a",border:"none",fontWeight:"bold",fontSize:16}}>▼</button>
        {mostrarSugerencias&&!localidad&&<div style={{position:"absolute",left:0,right:0,top:"100%",background:"#fff",border:"2px solid #0f766e",borderRadius:"0 0 12px 12px",maxHeight:220,overflowY:"auto",zIndex:20}}>
          {sugerenciasCiudad.map(l=><div key={l} onClick={()=>elegirCiudad(l)} style={{padding:"12px 14px",borderBottom:"1px solid #eee",cursor:"pointer"}}>{l} <span style={{color:"#16a34a",fontSize:13}}>({listaActiva.filter(f=>f.ciudad===l).length})</span></div>)}
        </div>}
      </div>
      {localidad&&<button onClick={cambiarCiudad} style={{background:"#dcfce7",color:"#166534",border:"2px solid #16a34a",borderRadius:999,padding:"0 14px",fontWeight:"bold"}}>Cambiar</button>}
    </div>
    <button onClick={()=>setMostrarAvisoUbicacion(true)} style={{marginTop:8,background:"#fff",border:"1.5px solid #0f766e",padding:"8px 12px",borderRadius:999,fontSize:14,display:"flex",alignItems:"center",gap:7}}><IconoDiana/>{buscandoUbicacion?"Buscando tu ubicación…":"Usar mi ubicación"} <span style={{color:"#666",fontSize:12}}>(opcional)</span></button>
    <p style={{fontSize:12,color:"#666",margin:"5px 4px 0"}}>Puedes consultar las farmacias sin activar tu ubicación.</p>
    {mensajeUbicacion&&<p style={{fontSize:13,color:"#0f766e",fontWeight:"bold"}}>{mensajeUbicacion}</p>}
    {localidad&&distritos.length>1&&<div style={{display:"flex",alignItems:"center",gap:5,border:"1.5px solid #00bfa6",borderRadius:999,padding:"2px 10px",background:"#f0fdfa",marginTop:8,width:"fit-content",maxWidth:"100%"}}>
      <span>📍</span><select value={distrito} onChange={e=>elegirDistrito(e.target.value)} style={{padding:"7px 0",border:"none",background:"transparent",outline:"none",fontSize:13,fontWeight:"bold",color:"#0f766e",maxWidth:"100%"}}>
      <option value="">Elige tu distrito</option><option value="Todos los distritos">Todos los distritos</option>
      {distritos.map(d=><option key={d} value={d}>{d} ({listaFarmacias.filter(f=>f.ciudad===localidad&&f.distrito===d).length})</option>)}
      </select></div>}

    {titulo(2,"Llamar a las farmacias",<IconoTelefonoPerfil/>)}
    <div style={caja} onClick={e=>e.stopPropagation()}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <button onClick={()=>setMostrarLista(!mostrarLista)} style={{background:"none",border:"none",fontWeight:"bold",fontSize:16}}><span style={{color:"#16a34a"}}>☰</span> Lista telefónica <span style={{color:"#16a34a"}}>{mostrarLista?"▲":"▼"}</span></button>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <button aria-label="Recientes" onClick={()=>{setVerRecLlamadas(!verRecLlamadas);setVerRecResp(false);}} style={{background:"#fff",border:"none",cursor:"pointer"}}><IconoReloj/></button>
          <button onClick={()=>setMostrarBuscador(!mostrarBuscador)} style={{background:"#fff",color:"#111",border:"none",fontWeight:"bold",fontSize:14,display:"flex",alignItems:"center",gap:5}}><IconoEmbudo/>Filtro</button>
        </div>
      </div>
      {mostrarLista&&<>
      {recientes(recientesLlamadas,verRecLlamadas,setVerRecLlamadas,(r:any)=>{const i=farmBusqueda.findIndex(f=>f.clave===r.clave);if(i>=0)setPaginaFarmacia(i);})}
      {mostrarBuscador&&<div>
        <div style={{display:"flex",gap:6,marginTop:8}}>
          <input value={busquedaFarmacia} onChange={e=>buscarFarmacia(e.target.value)} placeholder="Nombre o dirección de las farmacias" style={{flex:1,padding:11,borderRadius:10,border:"1.5px solid #d1d5db",minWidth:0}} />
          {busquedaFarmacia&&<button onClick={()=>setBusquedaFarmacia("")} style={{background:"none",border:"none",fontWeight:"bold"}}>Quitar</button>}
        </div>
        {recientesLlamadas.slice(0,5).map((r,i)=><span key={i} onClick={()=>{const j=filtradas.findIndex(f=>f.clave===r.clave);if(j>=0){setBusquedaFarmacia("");setPaginaFarmacia(j);}}} style={{display:"block",fontSize:13,padding:"7px 0",borderBottom:"1px solid #eee",cursor:"pointer"}}><b>{r.nombre}</b> · {r.dia} · {r.hora}</span>)}
      </div>}
      <div style={{marginTop:10}}>{hojaLlamada(farmBusqueda[pagF])}</div>
      {flechas(pagF,farmBusqueda.length,setPaginaFarmacia)}
      <p style={{fontSize:12,color:"#0f766e",fontWeight:"bold",textAlign:"center"}}>👆 ↔ Desliza para ver la siguiente</p>
      </>}
    </div>

    {titulo(3,"Escribir a las farmacias",<IconoBocadillo/>)}
    <div style={caja}>
      <div style={{display:"flex",gap:6,alignItems:"center",border:"2px solid #0f766e",borderRadius:999,padding:"4px 4px 4px 14px"}}>
        <span style={{fontSize:18}}>🔍</span>
        <div style={{position:"relative",flex:1,minWidth:0,overflow:"hidden"}}>
          {!texto&&<span className="moviendose" style={{position:"absolute",left:0,top:"50%",transform:"translateY(-50%)",color:"#9ca3af",fontSize:14,pointerEvents:"none"}}>Nombre del producto</span>}
          <input ref={productoRef} value={texto} onChange={e=>setTexto(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")agregarProducto();}} style={{width:"100%",padding:"10px 0",border:"none",outline:"none",fontSize:15,background:"transparent",boxSizing:"border-box"}} />
        </div>
        {texto&&<button onClick={()=>setTexto("")} style={{background:"none",border:"none",fontWeight:"bold",fontSize:12}}>Quitar</button>}
        <button onClick={()=>agregarProducto()} style={{background:"#fff",color:"#16a34a",border:"2px solid #16a34a",borderRadius:8,width:38,height:38,fontSize:22,fontWeight:"bold"}}>+</button>
        <button onClick={()=>{if(texto.trim())agregarProducto(); if(productos.length||texto.trim())setFinalizado(true);}} style={{background:"#16a34a",color:"#fff",border:"none",borderRadius:999,padding:"11px 16px",fontWeight:"bold",fontSize:14}}>Anotar</button>
      </div>
      {sugerenciasProducto.map(p=><div key={p} onClick={()=>agregarProducto(p)} style={{padding:"10px 4px",borderBottom:"1px solid #eee",cursor:"pointer"}}>{p}</div>)}
      {errorProducto&&<p style={{color:"#991b1b",fontWeight:"bold",fontSize:13}}>{errorProducto}</p>}
      <b style={{display:"block",marginTop:10}}>Productos anotados</b>
      {productos.map((p,i)=><span key={i} style={{display:"flex",alignItems:"center",fontSize:14,padding:"8px 0",borderBottom:"1px solid #e5e7eb"}}><span style={{flex:1}}><b>{i+1}.</b> {p}</span>
        <button onClick={()=>{setProductos(productos.filter((_,j)=>j!==i));setFinalizado(false);}} style={{background:"none",border:"none",fontWeight:"bold",color:"#991b1b"}}>Quitar</button></span>)}
    </div>

    {titulo(4,"Respuestas de las farmacias",<IconoBocadillo/>)}
    <div style={caja} onClick={e=>e.stopPropagation()}>
      <p style={{fontSize:13,marginTop:0}}>✅ En stock &nbsp; ❌ Sin stock &nbsp; 👁️ Otra marca &nbsp; ✏️ Bajo pedido &nbsp; ⚠️ Desabastecimiento</p>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end",alignItems:"center"}}>
        <button aria-label="Recientes" onClick={()=>{setVerRecResp(!verRecResp);setVerRecLlamadas(false);}} style={{background:"#fff",border:"none",cursor:"pointer"}}><IconoReloj/></button>
        <button onClick={()=>setMostrarBuscadorResp(!mostrarBuscadorResp)} style={{background:"#fff",color:"#111",border:"none",fontWeight:"bold",fontSize:14,display:"flex",alignItems:"center",gap:5}}><IconoEmbudo/>Filtro</button>
      </div>
      {recientes(recientesResp,verRecResp,setVerRecResp,(r:any)=>{const i=consBusqueda.findIndex(f=>f.clave===r.clave);if(i>=0)setPaginaConsulta(i);})}
      {mostrarBuscadorResp&&<div>
        <div style={{display:"flex",gap:6,marginTop:8}}>
          <input value={busquedaConsulta} onChange={e=>buscarConsulta(e.target.value)} placeholder="Nombre o dirección de las farmacias" style={{flex:1,padding:11,borderRadius:10,border:"1.5px solid #d1d5db",minWidth:0}} />
          {busquedaConsulta&&<button onClick={()=>setBusquedaConsulta("")} style={{background:"none",border:"none",fontWeight:"bold"}}>Quitar</button>}
        </div>
        {recientesResp.slice(0,5).map((r,i)=><span key={i} onClick={()=>{const j=filtradas.findIndex(f=>f.clave===r.clave);if(j>=0){setBusquedaConsulta("");setPaginaConsulta(j);}}} style={{display:"block",fontSize:13,padding:"7px 0",borderBottom:"1px solid #eee",cursor:"pointer"}}><b>{r.nombre}</b> · {r.dia} · {r.hora}</span>)}
      </div>}
      <div style={{marginTop:10}}>{hojaRespuesta(consBusqueda[pagC])}</div>
      {flechas(pagC,consBusqueda.length,setPaginaConsulta)}
      <p style={{fontSize:12,color:"#0f766e",fontWeight:"bold",textAlign:"center"}}>👆 ↔ Desliza para ver la siguiente</p>
    </div>

    <button onClick={()=>setMostrarSalir(true)} style={{...btn("#dc2626"),marginTop:14}}>Salir</button>

    <footer style={{marginTop:24,background:"#16a34a",color:"#fff",borderRadius:14,padding:16,fontSize:13,textAlign:"center"}}>
      <p style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center",marginTop:0}}>
        <a href="#" onClick={e=>{e.preventDefault();setLegal("terminos");}} style={{color:"#fff"}}>Términos y condiciones</a>
        <a href="#" onClick={e=>{e.preventDefault();setLegal("aviso");}} style={{color:"#fff"}}>Aviso legal</a>
        <a href="#" onClick={e=>{e.preventDefault();setLegal("privacidad");}} style={{color:"#fff"}}>Política de privacidad</a>
        <a href="#" onClick={e=>{e.preventDefault();setLegal("cookies");}} style={{color:"#fff"}}>Política de cookies</a>
        <a href={`mailto:${EMAIL_CONTACTO}`} style={{color:"#fff"}}>Contacto</a>
        <a href="#" onClick={e=>{e.preventDefault();setLegal("quienes");}} style={{color:"#fff"}}>Quiénes somos</a>
      </p>
      <p style={{fontSize:12,lineHeight:1.5}}>Farmacerca24h, tu buscador de farmacias en Málaga. Solo informamos de su localización y stock. No vendemos.</p>
      <p style={{fontSize:12}}>Contacto: {EMAIL_CONTACTO} · En caso de urgencia llama al 112.</p>
    </footer>

    {mensajeRespuesta&&<div style={{position:"fixed",left:12,right:12,bottom:12,background:"#111827",color:"#fff",borderRadius:14,padding:14,zIndex:50}}>
      <b>✉️ Respuesta de la consulta</b><p style={{margin:"5px 0",fontSize:14}}>{mensajeRespuesta.nombre}: {mensajeRespuesta.respuesta}</p>
      <div style={{display:"flex",gap:8}}><button onClick={()=>{setVerRecResp(true);setNoLeidas(0);setMensajeRespuesta(null);}} style={btn("#16a34a")}>Ver en Recientes</button>
      <button onClick={()=>setMensajeRespuesta(null)} style={btn("#4b5563")}>Cerrar</button></div></div>}
    {mostrarCompartir&&<div onClick={()=>setMostrarCompartir(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:60,padding:16}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:16,padding:18,width:"100%",maxWidth:380}}><h3>Compartir FarmaCerca 24h</h3>
      <button onClick={compartirWhatsApp} style={btn("#16a34a")}>WhatsApp</button>
      <button onClick={compartirProximidad} style={{...btn("#0f766e"),marginTop:8}}>Dispositivo cercano</button>
      <button onClick={compartirCorreo} style={{...btn("#2563eb"),marginTop:8}}>Correo</button>
      <button onClick={copiarEnlace} style={{...btn("#374151"),marginTop:8}}>Copiar enlace</button>
      <button onClick={()=>setMostrarCompartir(false)} style={{...btn("#fff"),color:"#111",border:"1px solid #d1d5db",marginTop:8}}>Cerrar</button></div></div>}
    {mostrarDescargar&&<div onClick={()=>setMostrarDescargar(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:60,padding:16}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:16,padding:18,width:"100%",maxWidth:380,textAlign:"center"}}><h3>Descargar acceso directo</h3>
      <img src={qrUrl} alt="QR FarmaCerca 24h" width={220} height={220} />
      <p style={{fontSize:13}}>Escanea el QR o en el menú del navegador pulsa <b>Añadir a pantalla de inicio</b>.</p>
      <button onClick={()=>setMostrarDescargar(false)} style={btn("#16a34a")}>Cerrar</button></div></div>}
    {mostrarAvisoUbicacion&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:60,padding:16}}>
      <div style={{background:"#fff",borderRadius:16,padding:18,width:"100%",maxWidth:380,textAlign:"center"}}><h3>Usar mi ubicación</h3>
      <p style={{fontSize:14}}>Solo la usamos para ponerte tu ciudad. Puedes seguir sin activarla.</p>
      <button onClick={usarMiUbicacion} style={btn("#16a34a")}>Sí, usar mi ubicación</button>
      <button onClick={()=>setMostrarAvisoUbicacion(false)} style={{...btn("#fff"),color:"#111",border:"1px solid #d1d5db",marginTop:8}}>No, elegir a mano</button></div></div>}
    {legal&&<div onClick={()=>setLegal("")} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:70,padding:16}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:16,padding:18,maxWidth:420,width:"100%",maxHeight:"80vh",overflowY:"auto"}}>
        <h3>{legal==="terminos"?"Términos y condiciones":legal==="privacidad"?"Política de privacidad":legal==="cookies"?"Política de cookies":legal==="quienes"?"Quiénes somos":"Aviso legal"}</h3>
        <p style={{fontSize:14,lineHeight:1.5}}>{legal==="terminos"?"FarmaCerca 24h te ayuda a localizar farmacias y consultar productos. La disponibilidad la confirma siempre la farmacia. No sustituye el consejo de un profesional sanitario.":
        legal==="privacidad"?`Guardamos en tu móvil tu ciudad habitual y tus consultas recientes para que la aplicación funcione. Para ejercer tus derechos escribe a ${EMAIL_CONTACTO}.`:
        legal==="cookies"?"Usamos almacenamiento local del navegador para guardar tu ciudad habitual y tus recientes. No usamos cookies de publicidad.":
        legal==="quienes"?"Farmacerca24h, tu buscador de farmacias en Málaga. Solo informamos de su localización y stock. No vendemos.":
        `Titular: FarmaCerca 24h. Contacto: ${EMAIL_CONTACTO}. Los datos de farmacias y guardias se ofrecen a título informativo.`}</p>
        <button onClick={()=>setLegal("")} style={btn("#16a34a")}>Cerrar</button>
      </div></div>}
    {llamadaPendiente&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:60,padding:16}}>
      <div style={{background:"#fff",borderRadius:16,padding:18,width:"100%",maxWidth:380}}><h3>¿Cómo fue la llamada a {llamadaPendiente.nombre}?</h3>
      {["✅ SÍ TIENEN","❌ NO TIENEN","📵 No contestan"].map(r=><button key={r} onClick={()=>terminarLlamada(r)} style={{...btn("#0f766e"),marginTop:8}}>{r}</button>)}</div></div>}
    {mostrarSalir&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:60,padding:16}}>
      <div style={{background:"#fff",borderRadius:16,padding:18,width:"100%",maxWidth:380,textAlign:"center"}}><h3>¿Está seguro de que quiere salir?</h3>
      <button onClick={()=>{setMostrarSalir(false);window.location.href="about:blank";}} style={btn("#dc2626")}>Sí, salir</button>
      <button onClick={()=>setMostrarSalir(false)} style={{...btn("#16a34a"),marginTop:8}}>No, quedarme</button></div></div>}
  </main>);
}
