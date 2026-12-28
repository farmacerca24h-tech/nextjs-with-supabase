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
}T"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
type FarmaciaRow = { pharmacy_key: string; titular: string; direccion: string; codigo_postal: string; localidad: string; sector: string; horario_habitual: string; service_status: string; };
type GuardiaRow = { id: number; fecha: string; localidad: string; sector: string; direccion: string; tipo_guardia: string; horario: string; titular: string; };
const PALABRAS_NO_PRODUCTO = ["hola","gracias","adios","buenos dias","buenas tardes","buenas noches","que tal","como estas","casa","coche","perro","gato","hijo","hija","marido","mujer","novio","novia","amigo","amiga","quiero","necesito","me hace falta","tengo","tienes","vale","ok","si","no","por favor","ayuda","duda","cuanto vale","cuanto cuesta","donde estas","donde esta","abierto","cerrado","horario","telefono","direccion","cuando","porque","para que","jajaja","jeje","prueba","test","asdf","123","xxx"];
const PRODUCTOS_COMUNES = ["Paracetamol","Ibuprofeno","Aspirina","Omeprazol","Amoxicilina","Azitromicina","Loratadina","Cetirizina","Ebastina","Ventolin","Salbutamol","Synalar","Betadine","Cristalmina","Apiretal","Dalsy","Nolotil","Enantyum","Voltaren","Diclofenaco","Frenadol","Couldina","Bisolvon","Mucosan","Strepsils","Angileptol","Tantum Verde","Flogoprofen","Reflex","Radio Salil","Thrombocid","Hirudoid","Bepanthol","Positon","Clotrimazol","Canesten","Gine-Canesten","Monurol","Fosfomicina","Augmentine","Clamoxyl","Dianben","Metformina","Simvastatina","Atorvastatina","Enalapril","Losartan","Amlodipino","Bisoprolol","Sintrom","Adiro","Clopidogrel","Lorazepam","Diazepam","Orfidal","Lexatin","Trankimazin","Melatonina","Valeriana","Lactulosa","Duphalac","Fortasec","Loperamida","Primperan","Motilium","Almax","Rennie","Gaviscon","Buscapina","Espidifen","Termalgin","Gelocatil","Algidol","Osteo Bi-Flex","Colágeno","Magnesio","Vitamina D","Vitamina C","Hierro","Ácido fólico","Probiótico","Suero oral","Tiritas","Gasas","Alcohol 96","Agua oxigenada","Termómetro","Test de embarazo","Preservativos","Pañales","Toallitas","Leche de fórmula","Crema solar","After sun","Repelente de mosquitos","Fenistil","Polaramine","Urbason","Prednisona","Dexametasona","Colirio","Lágrimas artificiales","Otix","Otocerum","Nasonex","Rhinomer","Sinomarin","Vicks Vaporub"];
function distanciaLetras(a: string, b: string): number {
  const filas = a.length + 1; const columnas = b.length + 1;
  const tabla: number[][] = Array.from({ length: filas }, () => Array(columnas).fill(0));
  for (let i = 0; i < filas; i++) tabla[i][0] = i;
  for (let j = 0; j < columnas; j++) tabla[0][j] = j;
  for (let i = 1; i < filas; i++) for (let j = 1; j < columnas; j++) {
    const coste = a[i - 1] === b[j - 1] ? 0 : 1;
    tabla[i][j] = Math.min(tabla[i - 1][j] + 1, tabla[i][j - 1] + 1, tabla[i - 1][j - 1] + coste);
  }
  return tabla[a.length][b.length];
}
function getAhoraMadrid(): { fecha: string; horaDecimal: number; diaMes: string } {
  const partes = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const getPart = (t: string) => partes.find((p) => p.type === t)?.value || "00";
  return { fecha: `${getPart("year")}-${getPart("month")}-${getPart("day")}`, horaDecimal: Number(getPart("hour")) + Number(getPart("minute")) / 60, diaMes: `${Number(getPart("day"))}/${Number(getPart("month"))}` };
}
function getFechaGuardiaActivaMadrid(): string {
  const { fecha, horaDecimal } = getAhoraMadrid();
  if (horaDecimal < 9.5) { const d = new Date(fecha + "T12:00:00"); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10); }
  return fecha;
}
const TELEFONO_PRUEBA = "34634467345";
const EMAIL_CONTACTO = "contacto@farmacerca24h.es";
const FESTIVOS_LOCALES: { [key: string]: string[] } = { "Málaga": ["19/8", "8/9"], "Coín": ["4/5", "1/6"], "Guaro": ["18/5", "31/8"], "Alhaurín de la Torre": ["20/1", "24/6"], "Alhaurín el Grande": ["29/5", "1/6"], "Comares": ["12/1", "25/5"], "Antequera": ["21/8", "8/9"], "Villanueva de Algaidas": ["15/5", "8/9"], "Campillos": ["10/7", "17/8"], "Jimera de Líbar": ["7/8", "10/8"], "Ronda": ["24/1", "3/9"], "Yunquera": ["4/6", "7/10"], "Montecorto": ["16/7", "16/10"], "Pujerra": ["13/6", "3/11"], "Faraján": ["10/8", "9/12"], "Júzcar": ["19/3", "6/4"], "Benadalid": ["27/4", "7/10"], "Carratraca": ["17/8", "7/9"], "Marbella": ["11/6", "19/10"], "Torremolinos": ["16/7", "29/9"], "Benalmádena": ["24/6", "16/7"], "Benalmádena Costa": ["24/6", "16/7"], "Arroyo de la Miel": ["24/6", "16/7"], "Fuengirola": ["16/7", "7/10"], "Mijas": ["8/9", "15/10"], "Mijas Costa": ["8/9", "15/10"], "Las Lagunas": ["8/9", "15/10"], "Vélez-Málaga": ["24/6", "29/9"], "Torre del Mar": ["24/6", "29/9"], "Caleta de Vélez": ["24/6", "29/9"], "Almayate": ["24/6", "29/9"], "Benajarafe": ["24/6", "29/9"], "Torre de Benagalbón": ["24/6", "29/9"], "Almáchar": ["4/5", "27/7"], "Torrox": ["5/8", "2/10"], "Nerja": ["15/5", "24/6"], "Rincón de la Victoria": ["2/2", "16/7"], "Cuevas del Becerro": ["7/1", "31/8"], "Pizarra": ["15/5", "19/8"], "Campanillas": ["19/8", "8/9"], "Álora": ["7/8", "8/9"], "Estepona": ["15/5", "16/7"], "San Pedro Alcántara": ["11/6", "19/10"], "Benahavís": ["17/8", "7/10"], "El Burgo": ["6/4", "28/8"] };
const FESTIVOS_GENERALES = ["1/1", "6/1", "28/2", "2/4", "3/4", "1/5", "15/8", "12/10", "2/11", "7/12", "8/12", "25/12"];
export default function Page() {
  const [vista, setVista] = useState<"cliente" | "farmacia">("cliente");
  const [localidad, setLocalidad] = useState("");
  const [busquedaCiudad, setBusquedaCiudad] = useState("");
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const [ciudadGuardada, setCiudadGuardada] = useState("");
  const [preguntarGuardarCiudad, setPreguntarGuardarCiudad] = useState("");
  const [listasCerradas, setListasCerradas] = useState(false);
  const [diurno, setDiurno] = useState(true);
  const [guardia, setGuardia] = useState(false);
  const [festivo, setFestivo] = useState(false);
  const [texto, setTexto] = useState("");
  const [mostrarSugerenciasProducto, setMostrarSugerenciasProducto] = useState(false);
  const [productos, setProductos] = useState<string[]>([]);
  const [errorProducto, setErrorProducto] = useState("");
  const [errorEscribirProducto, setErrorEscribirProducto] = useState(false);
  const [anotacionesFinalizadas, setAnotacionesFinalizadas] = useState(false);
  const [errorFinalizar, setErrorFinalizar] = useState(false);
  const [respuestas, setRespuestas] = useState<{ [key: number]: string }>({});
  const [respuestasFarmacia, setRespuestasFarmacia] = useState<{ [key: string]: string }>({});
  const [noConsultables, setNoConsultables] = useState<{ [key: string]: string[] }>({});
  const [farmaciasDb, setFarmaciasDb] = useState<FarmaciaRow[]>([]);
  const [guardiasReales, setGuardiasReales] = useState<GuardiaRow[]>([]);
  const [errorCiudad, setErrorCiudad] = useState(false);
  const [errorDistrito, setErrorDistrito] = useState(false);
  const [enviadasA, setEnviadasA] = useState<string[]>([]);
  const [terminado, setTerminado] = useState(false);
  const [compartido, setCompartido] = useState(false);
  const [mostrarCompartir, setMostrarCompartir] = useState(false);
  const [mostrarDescargar, setMostrarDescargar] = useState(false);
  const [urlActual, setUrlActual] = useState("");
  const [busquedaFarmacia, setBusquedaFarmacia] = useState("");
  const [busquedaConsulta, setBusquedaConsulta] = useState("");
  const [distrito, setDistrito] = useState("");
  const [mostrarLista, setMostrarLista] = useState(true);
  const [cuadroLlamarAbierto, setCuadroLlamarAbierto] = useState(false);
  const [esAccesoDirecto, setEsAccesoDirecto] = useState(false);
  const [conversacionGuardada, setConversacionGuardada] = useState<any>(null);
  const [mostrarRecuperar, setMostrarRecuperar] = useState(false);
  const [pantallaNegra, setPantallaNegra] = useState<{ farmacia: string[]; idx: number; tipo: string } | null>(null);
  const [clienteBloqueado, setClienteBloqueado] = useState(false);
  const [mostrarBuscador, setMostrarBuscador] = useState(false);
  const [mostrarBuscadorRespuestas, setMostrarBuscadorRespuestas] = useState(false);
  const [mostrarMisConsultasLlamadas, setMostrarMisConsultasLlamadas] = useState(false);
  const [mostrarMisConsultasEscribir, setMostrarMisConsultasEscribir] = useState(false);
  const [paginaFarmacia, setPaginaFarmacia] = useState(0);
  const [paginaConsulta, setPaginaConsulta] = useState(0);
  const [manoFarmacia, setManoFarmacia] = useState(true);
  const [manoConsulta, setManoConsulta] = useState(true);
  const [mostrarAvisoUbicacion, setMostrarAvisoUbicacion] = useState(false);
  const [buscandoUbicacion, setBuscandoUbicacion] = useState(false);
  const [mensajeUbicacion, setMensajeUbicacion] = useState("");
  const [llamadaPendiente, setLlamadaPendiente] = useState<string[] | null>(null);
  const [resultadosLlamada, setResultadosLlamada] = useState<{ [key: string]: string }>({});
  const [busquedasGuardadas, setBusquedasGuardadas] = useState<string[]>([]);
  const ciudadRef = useRef<HTMLInputElement | null>(null);
  const productoRef = useRef<HTMLInputElement | null>(null);
  const finalizarRef = useRef<HTMLButtonElement | null>(null);
  const distritoRef = useRef<HTMLDivElement | null>(null);
  const ignorandoScrollRef = useRef(false);
  const escribiendoEnBuscadorRef = useRef(false);
  const posicionScrollRef = useRef<number | null>(null);
  const inicioBarraRef = useRef<{ farmacia: { x: number; pagina: number } | null; consulta: { x: number; pagina: number } | null }>({ farmacia: null, consulta: null });
  const inicioDeslizarRef = useRef<{ farmacia: number | null; consulta: number | null }>({ farmacia: null, consulta: null });
  const deslizamientosRef = useRef<{ farmacia: number; consulta: number }>({ farmacia: 0, consulta: 0 });
  const cerrarRealizadas = () => { setMostrarMisConsultasLlamadas(false); setMostrarMisConsultasEscribir(false); };
  const cerrarFiltros = () => { setMostrarBuscador(false); setMostrarBuscadorRespuestas(false); };
  const cerrarRecientesYFiltros = () => { cerrarRealizadas(); cerrarFiltros(); };
  useEffect(() => { try {
    setUrlActual(window.location.href); document.title = "Farmacerca24h";
    setEsAccesoDirecto(window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true);
    const guardada = localStorage.getItem("farmacerca_ciudad_siempre") || "";
    if (guardada) { setCiudadGuardada(guardada); setLocalidad(guardada); setBusquedaCiudad(guardada); }
    const conv = localStorage.getItem("farmacerca_conversacion");
    if (conv) { const datos = JSON.parse(conv); if ((datos.productos && datos.productos.length > 0) || datos.localidad) { setConversacionGuardada(datos); setMostrarRecuperar(true); } }
    if (localStorage.getItem("farmacerca_cliente_bloqueado") === "1") setClienteBloqueado(true);
    const b = localStorage.getItem("farmacerca_busquedas"); if (b) setBusquedasGuardadas(JSON.parse(b));
    const r = localStorage.getItem("farmacerca_llamadas"); if (r) setResultadosLlamada(JSON.parse(r));
    const p = localStorage.getItem("farmacerca_llamada_pendiente"); if (p) setLlamadaPendiente(JSON.parse(p));
    const nc = localStorage.getItem("farmacerca_no_consultables_" + getAhoraMadrid().fecha); if (nc) setNoConsultables(JSON.parse(nc));
    const rf = localStorage.getItem("farmacerca_respuestas_farmacia"); if (rf) setRespuestasFarmacia(JSON.parse(rf));
  } catch (e) {} }, []);
  useEffect(() => { try { if (productos.length > 0 || localidad) localStorage.setItem("farmacerca_conversacion", JSON.stringify({ localidad, busquedaCiudad, distrito, productos, anotacionesFinalizadas, enviadasA })); } catch (e) {} }, [localidad, busquedaCiudad, distrito, productos, anotacionesFinalizadas, enviadasA]);
  useEffect(() => {
    const mostrarAlVolver = () => { try { const p = localStorage.getItem("farmacerca_llamada_pendiente"); if (p) setLlamadaPendiente(JSON.parse(p)); } catch (e) {} };
    const alCambiar = () => { if (document.visibilityState === "visible") mostrarAlVolver(); };
    document.addEventListener("visibilitychange", alCambiar); window.addEventListener("focus", mostrarAlVolver); window.addEventListener("pageshow", mostrarAlVolver);
    return () => { document.removeEventListener("visibilitychange", alCambiar); window.removeEventListener("focus", mostrarAlVolver); window.removeEventListener("pageshow", mostrarAlVolver); };
  }, []);
  useEffect(() => { try { localStorage.setItem("farmacerca_busquedas", JSON.stringify(busquedasGuardadas)); } catch (e) {} }, [busquedasGuardadas]);
  useEffect(() => { try { localStorage.setItem("farmacerca_llamadas", JSON.stringify(resultadosLlamada)); } catch (e) {} }, [resultadosLlamada]);
  useEffect(() => { try { localStorage.setItem("farmacerca_no_consultables_" + getAhoraMadrid().fecha, JSON.stringify(noConsultables)); } catch (e) {} }, [noConsultables]);
  useEffect(() => { try { localStorage.setItem("farmacerca_respuestas_farmacia", JSON.stringify(respuestasFarmacia)); } catch (e) {} }, [respuestasFarmacia]);
  useEffect(() => { setPaginaFarmacia(0); setPaginaConsulta(0); }, [localidad, distrito]);
  useEffect(() => { setPaginaFarmacia(0); }, [busquedaFarmacia]);
  useEffect(() => { setPaginaConsulta(0); }, [busquedaConsulta]);
  useEffect(() => { setDistrito(""); setErrorDistrito(false); }, [localidad]);
  useEffect(() => {
    const cerrarAlSubirBajar = () => {
      if (ignorandoScrollRef.current || escribiendoEnBuscadorRef.current) return;
      if (posicionScrollRef.current === null) posicionScrollRef.current = window.scrollY;
      if (Math.abs(window.scrollY - posicionScrollRef.current) < 700) return;
      posicionScrollRef.current = window.scrollY;
      setMostrarLista(false); setMostrarSugerencias(false); setMostrarSugerenciasProducto(false);
      cerrarRecientesYFiltros(); setListasCerradas(true);
    };
    window.addEventListener("scroll", cerrarAlSubirBajar, { passive: true });
    return () => window.removeEventListener("scroll", cerrarAlSubirBajar);
  }, []);
  useEffect(() => { (async () => {
    const fechaActiva = getFechaGuardiaActivaMadrid();
    const [farmRes, guardRes] = await Promise.all([
      supabase.from("farmacias_malaga").select("pharmacy_key, titular, direccion, codigo_postal, localidad, sector, horario_habitual, service_status").order("localidad", { ascending: true }).range(0, 999),
      supabase.from("guardias_malaga").select("id, fecha, localidad, sector, direccion, tipo_guardia, horario, titular").eq("fecha", fechaActiva).order("tipo_guardia", { ascending: true }),
    ]);
    if (!farmRes.error && farmRes.data) setFarmaciasDb(farmRes.data as FarmaciaRow[]);
    if (!guardRes.error && guardRes.data) setGuardiasReales(guardRes.data as GuardiaRow[]);
  })(); }, []);
  useEffect(() => {
    const { horaDecimal, diaMes } = getAhoraMadrid();
    const esFestivo = FESTIVOS_GENERALES.includes(diaMes) || (FESTIVOS_LOCALES[localidad] || []).includes(diaMes);
    if (esFestivo) { setFestivo(true); setDiurno(false); setGuardia(true); }
    else if (horaDecimal >= 9 && horaDecimal < 21.5) { setDiurno(true); setGuardia(false); setFestivo(false); }
    else { setDiurno(false); setGuardia(true); setFestivo(false); }
  }, [localidad]);
    const modoSoloGuardia = guardia && !diurno;
  const normalizar = (s: string) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ");
  const farmaciasLista: string[][] = farmaciasDb.map((f) => [f.titular || "Farmacia", f.localidad, `${f.direccion}${f.codigo_postal ? ` - ${f.codigo_postal}` : ""}`, f.service_status !== "STANDARD" ? f.horario_habitual : "", f.pharmacy_key, f.sector || ""]);
  const guardiasLista: string[][] = guardiasReales.map((g) => {
    const encontrada = farmaciasDb.find((f) => f.localidad === g.localidad && f.direccion && g.direccion && (normalizar(g.direccion).includes(normalizar(f.direccion)) || normalizar(f.direccion).includes(normalizar(g.direccion))));
    return [g.titular || encontrada?.titular || (g.tipo_guardia === "24H" ? "Farmacia de Guardia 24H" : "Farmacia Horario Ampliado"), g.localidad, g.direccion, g.horario, `guardia-${g.id}`, g.sector || encontrada?.sector || ""];
  });
  const listaActiva = modoSoloGuardia ? guardiasLista : farmaciasLista;
  const localidades = Array.from(new Set([...farmaciasLista.map((f) => f[1]), ...guardiasLista.map((g) => g[1])])).sort();
  const filtradasCiudad = listaActiva.filter((f) => !localidad || f[1] === localidad);
  const distritosDeLaCiudad = Array.from(new Set(farmaciasLista.filter((f) => f[1] === localidad).map((f) => f[5]).filter(Boolean))).sort();
  const distritos = distritosDeLaCiudad.length > 0 ? distritosDeLaCiudad : Array.from(new Set(filtradasCiudad.map((f) => f[5]).filter(Boolean))).sort();
  const esMalaga = localidad === "Málaga";
  const esCiudadGrande = !!localidad && distritos.length > 1 && (esMalaga || filtradasCiudad.length >= 20);
  const filtradas = filtradasCiudad.filter((f) => !distrito || distrito === "Todos los distritos" || f[5] === distrito);
  const ciudadYaElegida = localidad !== "" && busquedaCiudad === localidad;
  const sugerencias = ciudadYaElegida || busquedaCiudad.trim() === "" ? localidades : localidades.filter((l) => normalizar(l).startsWith(normalizar(busquedaCiudad)));
  const ordenarFarmacias = (lista: string[][]) => [...lista].sort((a, b) => localidad === "Málaga" ? (a[5] || "").localeCompare(b[5] || "") || a[0].localeCompare(b[0]) : a[0].localeCompare(b[0]));
  const farmaciasDistrito = ordenarFarmacias(filtradas);
  const farmaciasFiltradasBusqueda = ordenarFarmacias(filtradas.filter((f) => !busquedaFarmacia.trim() || normalizar(f[0] + " " + f[2] + " " + f[1] + " " + (f[5] || "")).includes(normalizar(busquedaFarmacia))));
  const consultasFiltradas = filtradas.filter((f) => !busquedaConsulta.trim() || normalizar(f[0] + " " + f[2] + " " + f[1] + " " + (f[5] || "") + " " + productos.join(" ")).includes(normalizar(busquedaConsulta)));
  const paginaFarmaciaSegura = farmaciasFiltradasBusqueda.length === 0 ? 0 : Math.min(Math.max(paginaFarmacia, 0), farmaciasFiltradasBusqueda.length - 1);
  const paginaConsultaSegura = consultasFiltradas.length === 0 ? 0 : Math.min(Math.max(paginaConsulta, 0), consultasFiltradas.length - 1);
  const progresoFarmacia = farmaciasFiltradasBusqueda.length <= 1 ? 0 : paginaFarmaciaSegura / (farmaciasFiltradasBusqueda.length - 1);
  const progresoConsulta = consultasFiltradas.length <= 1 ? 0 : paginaConsultaSegura / (consultasFiltradas.length - 1);
  const listaAutomaticaFarmacia = !listasCerradas && busquedaFarmacia.trim().length >= 1 ? farmaciasDistrito.filter((f) => normalizar(f[0] + " " + f[2] + " " + (f[5] || "")).includes(normalizar(busquedaFarmacia))).slice(0, 20) : [];
  const listaAutomaticaConsulta = !listasCerradas && busquedaConsulta.trim().length >= 1 ? filtradas.filter((f) => normalizar(f[0] + " " + f[2] + " " + (f[5] || "") + " " + productos.join(" ")).includes(normalizar(busquedaConsulta))).slice(0, 20) : [];
  const sugerenciasProducto = (() => {
    const escrito = normalizar(texto); if (escrito.length < 2) return [];
    return PRODUCTOS_COMUNES.map((p) => { const nombre = normalizar(p); let puntos = 99;
      if (nombre.startsWith(escrito)) puntos = 0; else if (nombre.includes(escrito)) puntos = 1;
      else { const d = distanciaLetras(escrito, nombre); const di = distanciaLetras(escrito, nombre.slice(0, escrito.length));
        if (d <= 2) puntos = 2 + d; else if (escrito.length >= 4 && di <= 1) puntos = 5; }
      return { p, puntos }; }).filter((x) => x.puntos < 99 && normalizar(x.p) !== escrito).sort((a, b) => a.puntos - b.puntos).slice(0, 6).map((x) => x.p);
  })();
  const corregirProducto = (txt: string) => {
    const escrito = normalizar(txt); const exacto = PRODUCTOS_COMUNES.find((p) => normalizar(p) === escrito); if (exacto) return exacto;
    let mejor = ""; let mejorDistancia = 99;
    PRODUCTOS_COMUNES.forEach((p) => { const d = distanciaLetras(escrito, normalizar(p)); if (d < mejorDistancia) { mejorDistancia = d; mejor = p; } });
    return mejorDistancia <= 2 ? mejor : txt;
  };
  const cambiarBusquedaFarmacia = (v: string) => { cerrarRealizadas(); setBusquedaFarmacia(v); setPaginaFarmacia(0); setListasCerradas(false); };
  const cambiarBusquedaConsulta = (v: string) => { cerrarRealizadas(); setBusquedaConsulta(v); setPaginaConsulta(0); setListasCerradas(false); };
  const elegirCiudad = (ciudad: string) => {
    const esCambio = !!localidad && ciudad !== localidad;
    setLocalidad(ciudad); setBusquedaCiudad(ciudad); setMostrarSugerencias(false); setErrorCiudad(false); setErrorDistrito(false);
    setEnviadasA([]); setTerminado(false); setMostrarLista(true); posicionScrollRef.current = window.scrollY;
    if (esCambio && ciudad !== ciudadGuardada) setPreguntarGuardarCiudad(ciudad);
  };
  const guardarCiudadSiempre = (si: boolean) => {
    if (si && preguntarGuardarCiudad) { setCiudadGuardada(preguntarGuardarCiudad); try { localStorage.setItem("farmacerca_ciudad_siempre", preguntarGuardarCiudad); } catch (e) {} }
    setPreguntarGuardarCiudad("");
  };
  const cambiarCiudad = () => { cerrarRecientesYFiltros(); setBusquedaCiudad(""); setLocalidad(""); setDistrito(""); setMostrarSugerencias(true); setTimeout(() => ciudadRef.current?.focus(), 100); };
  const subirA = (elemento: HTMLElement | null) => { ignorandoScrollRef.current = true; setTimeout(() => elemento?.scrollIntoView({ behavior: "smooth", block: "center" }), 50); setTimeout(() => { ignorandoScrollRef.current = false; posicionScrollRef.current = window.scrollY; }, 1200); };
  const pedirCiudad = () => {
    if (!localidad) { setErrorCiudad(true); setMostrarSugerencias(true); subirA(ciudadRef.current); return false; }
    setErrorCiudad(false);
    if (esMalaga && distritos.length > 1 && !distrito) { setErrorDistrito(true); subirA(distritoRef.current); return false; }
    setErrorDistrito(false); return true;
  };
  const usarMiUbicacion = () => {
    setMostrarAvisoUbicacion(false);
    if (!navigator.geolocation) { setMensajeUbicacion("Este móvil no permite usar la ubicación. Elige tu ciudad o pedanía a mano."); return; }
    setBuscandoUbicacion(true); setMensajeUbicacion("");
    navigator.geolocation.getCurrentPosition(async (posicion) => {
      try {
        const respuesta = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${posicion.coords.latitude}&lon=${posicion.coords.longitude}&zoom=10&accept-language=es`);
        const datos = await respuesta.json(); const direccion = datos.address || {};
        const nombres = [direccion.city, direccion.town, direccion.village, direccion.municipality, direccion.suburb, direccion.hamlet].filter(Boolean) as string[];
        const encontrada = localidades.find((l) => nombres.some((n) => normalizar(l) === normalizar(n) || normalizar(l).includes(normalizar(n)) || normalizar(n).includes(normalizar(l))));
        if (encontrada) { elegirCiudad(encontrada); setMensajeUbicacion(`📍 Estás en ${encontrada}. Ya te hemos puesto esa ciudad.`); }
        else setMensajeUbicacion(nombres[0] ? `📍 Estás en ${nombres[0]}, pero no está en nuestra lista. Elige tu ciudad o pedanía a mano.` : "No hemos podido saber tu ciudad. Elige tu ciudad o pedanía a mano.");
      } catch (e) { setMensajeUbicacion("No hemos podido saber tu ciudad. Elige tu ciudad o pedanía a mano."); }
      setBuscandoUbicacion(false);
    }, () => { setBuscandoUbicacion(false); setMensajeUbicacion("No has dado permiso de ubicación. No pasa nada, elige tu ciudad o pedanía a mano."); }, { timeout: 10000 });
  };
  const guardarBusqueda = () => { const q = busquedaFarmacia.trim(); if (q && !busquedasGuardadas.some((b) => normalizar(b) === normalizar(q))) setBusquedasGuardadas([q, ...busquedasGuardadas].slice(0, 20)); };
  const esProductoValido = (txt: string) => { const n = normalizar(txt); return n.length >= 3 && !PALABRAS_NO_PRODUCTO.includes(n); };
  const agregarProducto = () => {
    if (!pedirCiudad()) return; const limpio = corregirProducto(texto.trim());
    if (!limpio) { setErrorEscribirProducto(true); subirA(productoRef.current); return; }
    if (productos.some((p) => normalizar(p) === normalizar(limpio))) { setErrorProducto("Ese producto ya lo has puesto, no se repite."); setTimeout(() => setErrorProducto(""), 3000); return; }
    if (!esProductoValido(limpio)) { setErrorProducto("Solo puedes escribir un producto de farmacia, por ejemplo: Paracetamol, Ibuprofeno, Synalar..."); setTimeout(() => setErrorProducto(""), 4000); return; }
    setErrorProducto(""); setErrorEscribirProducto(false); setAnotacionesFinalizadas(false); setErrorFinalizar(false);
    setProductos([...productos, limpio]); setTexto(""); setMostrarSugerenciasProducto(false); setTerminado(false);
  };
  const finalizarAnotaciones = () => { if (productos.length === 0) { setErrorEscribirProducto(true); subirA(productoRef.current); return; } setAnotacionesFinalizadas(true); setErrorFinalizar(false); setTerminado(true); };
  const nuevaConsulta = () => { setProductos([]); setTexto(""); setAnotacionesFinalizadas(false); setErrorFinalizar(false); setErrorEscribirProducto(false); setTerminado(false); subirA(productoRef.current); setTimeout(() => productoRef.current?.focus(), 600); };
  const yaConsultadoNo = (f: string[]) => { const bloqueados = noConsultables[f[4]] || []; return productos.length > 0 && productos.every((p) => bloqueados.some((b) => normalizar(b) === normalizar(p))); };
  const consultarFarmacia = (f: string[]) => {
    if (clienteBloqueado || !pedirCiudad()) return;
    if (productos.length === 0) { setErrorEscribirProducto(true); subirA(productoRef.current); return; }
    if (!anotacionesFinalizadas) { setErrorFinalizar(true); subirA(finalizarRef.current); return; }
    if (yaConsultadoNo(f)) return; setTerminado(false);
    if (!enviadasA.includes(f[4])) setEnviadasA([...enviadasA, f[4]]);
  };
  const responderComoFarmacia = (f: string[], idx: number, respuesta: string) => {
    setRespuestas({ ...respuestas, [idx]: respuesta }); setRespuestasFarmacia({ ...respuestasFarmacia, [f[4]]: respuesta });
    if (respuesta.includes("NO TENGO") || respuesta.includes("OTRA MARCA") || respuesta.includes("DESABASTECIMIENTO")) {
      const anteriores = noConsultables[f[4]] || []; const nuevos = productos.filter((p) => !anteriores.some((b) => normalizar(b) === normalizar(p)));
      setNoConsultables({ ...noConsultables, [f[4]]: [...anteriores, ...nuevos] });
    }
    setVista("cliente");
    if ((respuesta.includes("TENGO") && !respuesta.includes("NO")) || respuesta.includes("PEDIDO")) setPantallaNegra({ farmacia: f, idx, tipo: respuesta.includes("PEDIDO") ? "pedido" : "stock" });
  };
  const bloquearCliente = () => { setClienteBloqueado(true); try { localStorage.setItem("farmacerca_cliente_bloqueado", "1"); } catch (e) {} };
  const desbloquearCliente = () => { setClienteBloqueado(false); try { localStorage.removeItem("farmacerca_cliente_bloqueado"); } catch (e) {} };
  const textoCompartir = "Mira FarmaCerca 24h, a un mensaje de ti. Consulta si tu farmacia tiene tu producto en stock y guarda el acceso directo en tu móvil: ";
  const compartirProximidad = async () => { const url = window.location.href; try { if (navigator.share) { await navigator.share({ title: "FarmaCerca 24h - A un mensaje de ti", text: textoCompartir, url }); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); } else { await navigator.clipboard.writeText(textoCompartir + url); alert("Enlace copiado. Ahora activa Bluetooth y Wi-Fi y elige un dispositivo cercano."); } } catch (e) {} };
  const compartirWhatsApp = () => { window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const compartirCorreo = () => { window.open(`mailto:?subject=${encodeURIComponent("FarmaCerca 24h")}&body=${encodeURIComponent(textoCompartir + window.location.href)}`, "_blank"); setMostrarCompartir(false); };
  const copiarEnlace = async () => { await navigator.clipboard.writeText(window.location.href); setCompartido(true); setMostrarCompartir(false); setTimeout(() => setCompartido(false), 3000); };
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=16a34a&data=${encodeURIComponent(urlActual || "https://farmacerca24h.es")}`;
  const rojoCiudad = errorCiudad && !localidad; const rojoDistrito = errorDistrito && esMalaga && !distrito; const rojoProducto = errorEscribirProducto && productos.length === 0;
  const coloresFilo = ["#00bfa6", "#16a34a", "#0ea5e9", "#0f766e", "#22c55e", "#0369a1", "#14b8a6", "#15803d"];
  const colorFilo = (pagina: number) => coloresFilo[pagina % coloresFilo.length];
  const numeroConsulta = (idx: number) => `#${1024 - idx}`;
  const emailDeFarmacia = (nombre: string) => `${normalizar(nombre).replace("farmacia", "").trim().split(" ")[0] || "farmacia"}@farmacerca.es`;
  const distanciaDeFarmacia = (idx: number) => ["0,4 Km", "1,1 Km", "2,6 Km"][idx % 3];
  const estadoDeFarmacia = (f: string[]) => modoSoloGuardia ? { texto: `Guardia - ${f[3] || "Hasta 9:00"}`, color: "#16a34a" } : festivo ? { texto: "Guardia - Hasta 9:00", color: "#16a34a" } : diurno ? { texto: `Abierta - ${f[3] || "8:00 - 21:30"}`, color: "#16a34a" } : { texto: "Cerrada", color: "#ef4444" };
  const hace = (idx: number) => ["Hace 12 min", "Hace 1h", "Hace 2h"][idx % 3];
  const direccionLimpia = (f: string[]) => !f[5] || normalizar(f[2]).includes(normalizar(f[5])) ? f[2] : `${f[2]} - ${f[5]}`;
  const guardarLlamadaPendiente = (f: string[]) => { try { localStorage.setItem("farmacerca_llamada_pendiente", JSON.stringify(f)); } catch (e) {} };
  const terminarLlamadaPendiente = (resultado: string) => { if (!llamadaPendiente) return; setResultadosLlamada({ ...resultadosLlamada, [llamadaPendiente[4]]: resultado }); try { localStorage.removeItem("farmacerca_llamada_pendiente"); } catch (e) {} setLlamadaPendiente(null); };
  const recuperarConversacion = () => { if (!conversacionGuardada) return; setLocalidad(conversacionGuardada.localidad || ""); setBusquedaCiudad(conversacionGuardada.busquedaCiudad || conversacionGuardada.localidad || ""); setDistrito(conversacionGuardada.distrito || ""); setProductos(conversacionGuardada.productos || []); setAnotacionesFinalizadas(!!conversacionGuardada.anotacionesFinalizadas); setEnviadasA(conversacionGuardada.enviadasA || []); setMostrarRecuperar(false); };
  const empezarDeNuevo = () => { try { localStorage.removeItem("farmacerca_conversacion"); } catch (e) {} setMostrarRecuperar(false); setConversacionGuardada(null); };
    const simboloFiltrar = (abierto: boolean, alPulsar: () => void) => (
    <button data-no-cerrar="1" aria-label="Filtrar" onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) return; posicionScrollRef.current = window.scrollY; alPulsar(); }} style={{ position: "absolute", top: 8, right: 8, zIndex: 5, background: abierto ? "#00bfa6" : "#f0fdfa", color: abierto ? "#fff" : "#0f766e", border: "1.5px solid #00bfa6", borderRadius: 6, height: 36, padding: "0 10px", display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontWeight: "bold", fontSize: 13 }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill={abierto ? "#fff" : "#0f766e"}><path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"/></svg>Filtrar
    </button>
  );
  const simboloMisConsultas = (abierto: boolean, alPulsar: () => void, titulo: string, filtrarVisible: boolean) => (
    <button data-no-cerrar="1" aria-label={titulo} onClick={(e) => { e.stopPropagation(); posicionScrollRef.current = window.scrollY; alPulsar(); }} style={{ position: "absolute", top: 8, right: filtrarVisible ? 100 : 8, transition: "right 0.6s ease", zIndex: 5, background: abierto ? "#00bfa6" : "#f0fdfa", color: abierto ? "#fff" : "#0f766e", border: "1.5px solid #00bfa6", borderRadius: 6, height: 36, padding: "0 8px", display: "flex", alignItems: "center", gap: 5, cursor: "pointer", fontWeight: "bold", fontSize: 12 }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={abierto ? "#fff" : "#0f766e"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>Recientes
    </button>
  );
  const irAPagina = (pagina: number, total: number, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => {
    setPagina(Math.min(Math.max(pagina, 0), Math.max(total - 1, 0))); deslizamientosRef.current[tipo] += 1;
    if (deslizamientosRef.current[tipo] >= 5) { if (tipo === "farmacia") setManoFarmacia(false); else setManoConsulta(false); }
  };
  const empezarDeslizar = (x: number, tipo: "farmacia" | "consulta") => { inicioDeslizarRef.current[tipo] = x; };
  const terminarDeslizar = (x: number, pagina: number, total: number, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => {
    const inicio = inicioDeslizarRef.current[tipo]; inicioDeslizarRef.current[tipo] = null; if (inicio === null) return;
    if (inicio - x > 40) irAPagina(pagina + 1, total, setPagina, tipo); else if (inicio - x < -40) irAPagina(pagina - 1, total, setPagina, tipo);
  };
  const renderBarraDesplazamiento = (progreso: number, total: number, pagina: number, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => {
    if (total <= 1) return null; const anchoIndicador = Math.max(14, 100 / total); const izquierda = progreso * (100 - anchoIndicador);
    return (
      <div aria-label="Barra de desplazamiento" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); inicioBarraRef.current[tipo] = { x: e.clientX, pagina }; }} onPointerMove={(e) => { const inicio = inicioBarraRef.current[tipo]; if (e.buttons > 0 && inicio) irAPagina(inicio.pagina + Math.round((e.clientX - inicio.x) / 90), total, setPagina, tipo); }} onPointerUp={() => { inicioBarraRef.current[tipo] = null; }} onPointerCancel={() => { inicioBarraRef.current[tipo] = null; }} style={{ position: "relative", height: 36, margin: "2px 2px 0", cursor: "grab", touchAction: "none" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 15, height: 6, borderRadius: 999, background: "#e5e7eb" }} />
        <div style={{ position: "absolute", left: `${izquierda}%`, top: 13, width: `${anchoIndicador}%`, height: 10, borderRadius: 999, background: "#00bfa6", transition: "left 1.1s ease" }} />
      </div>
    );
  };
  const renderDistrito = () => esCiudadGrande ? (
    <div ref={distritoRef} style={{ display: "flex", alignItems: "center", gap: 5, border: rojoDistrito ? "2px solid #dc2626" : "1.5px solid #00bfa6", borderRadius: 999, padding: "2px 10px", background: rojoDistrito ? "#fee2e2" : "#f0fdfa", margin: "8px 0 0", width: "fit-content", maxWidth: "82%", boxSizing: "border-box" }}>
      <span style={{ fontSize: 13 }}>📍</span>
      <select value={distrito} onChange={(e) => { cerrarRecientesYFiltros(); setDistrito(e.target.value); setErrorDistrito(false); setMostrarLista(true); posicionScrollRef.current = window.scrollY; }} onFocus={cerrarRecientesYFiltros} style={{ minWidth: 0, maxWidth: "100%", padding: "6px 0", border: "none", background: "transparent", outline: "none", fontSize: 13, fontWeight: "bold", color: rojoDistrito ? "#991b1b" : "#0f766e" }}>
        <option value="" disabled>Elige tu distrito</option><option value="Todos los distritos">Todos los distritos</option>
        {distritos.map((d) => (<option key={d} value={d}>{d} ({farmaciasLista.filter((f) => f[1] === localidad && f[5] === d).length})</option>))}
      </select>
    </div>
  ) : null;
  const renderBuscador = (valor: string, cambiar: (v: string) => void, alBuscar: () => void, listaAutomatica: string[][], alElegir: (f: string[]) => void) => (
    <div data-no-cerrar="1" style={{ position: "relative", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, border: "1.5px solid #d1d5db", borderRadius: 10, padding: "4px 4px 4px 10px", background: "#f9fafb", margin: "8px -2px 0", width: "calc(100% + 4px)", boxSizing: "border-box" }}>
        <span style={{ fontSize: 16 }}>🔍</span>
        <div style={{ position: "relative", flex: 1, minWidth: 0, overflow: "hidden" }}>
          {!valor && <div style={{ position: "absolute", left: 0, right: 0, top: "50%", transform: "translateY(-50%)", overflow: "hidden", pointerEvents: "none" }}><span className="letras-moviendose" style={{ display: "inline-block", whiteSpace: "nowrap", fontSize: 13, color: "#9ca3af" }}>Nombre o dirección de las farmacias</span></div>}
          <input value={valor} onChange={(e) => cambiar(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && pedirCiudad()) { alBuscar(); setListasCerradas(true); } }} onFocus={() => { cerrarRealizadas(); escribiendoEnBuscadorRef.current = true; setListasCerradas(false); if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} onBlur={() => setTimeout(() => { escribiendoEnBuscadorRef.current = false; posicionScrollRef.current = window.scrollY; }, 400)} style={{ width: "100%", padding: "9px 0", border: "none", background: "transparent", outline: "none", fontSize: 13, color: "#111", boxSizing: "border-box" }} />
        </div>
        {valor && <button onClick={() => cambiar("")} style={{ background: "none", border: "none", fontSize: 13, cursor: "pointer" }}>❌</button>}
        <button onClick={() => { if (pedirCiudad()) { alBuscar(); setListasCerradas(true); } }} style={{ background: "#00bfa6", color: "#fff", border: "none", padding: "10px 14px", borderRadius: 8, fontWeight: "bold", fontSize: 14 }}>Buscar</button>
      </div>
      {listaAutomatica.length > 0 && (
        <div style={{ background: "#fff", border: "1.5px solid #00bfa6", borderTop: "none", borderRadius: "0 0 10px 10px", overflowY: "auto", maxHeight: 220, boxShadow: "0 6px 14px rgba(0,0,0,0.12)", margin: "0 -2px", width: "calc(100% + 4px)", boxSizing: "border-box" }}>
          {busquedasGuardadas.filter((b) => normalizar(b).includes(normalizar(valor))).slice(0, 2).map((b) => (<div key={"g-" + b} onClick={() => cambiar(b)} style={{ padding: "10px 12px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 13, color: "#0f766e" }}>🕐 {b}</div>))}
          {listaAutomatica.map((f) => (<div key={f[4]} onClick={() => alElegir(f)} style={{ padding: "10px 12px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 13 }}><b style={{ display: "block" }}>{f[0]}</b><span style={{ color: "#666", fontSize: 12 }}>{direccionLimpia(f)}</span></div>))}
        </div>
      )}
    </div>
  );
  const renderFarmacia = (f: string[], idx: number) => { const est = estadoDeFarmacia(f); return (
    <div style={{ padding: "10px 4px 4px", display: "flex", gap: 10, alignItems: "stretch" }}>
      <div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <b style={{ fontSize: 15, display: "block", lineHeight: 1.3 }}>{f[0]} <span style={{ fontWeight: "normal", fontSize: 13 }}>{distanciaDeFarmacia(idx)}</span></b>
        <span style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}><span style={{ width: 9, height: 9, minWidth: 9, background: est.color, borderRadius: "50%" }}></span>{est.texto}</span>
        <span style={{ fontSize: 12, color: "#666", display: "block", lineHeight: 1.3, marginTop: 3 }}>{direccionLimpia(f)}</span>
        <span style={{ fontSize: 13, display: "flex", gap: 6, marginTop: 7 }}>
          <a href={`mailto:${emailDeFarmacia(f[0])}?subject=${encodeURIComponent("Consulta FarmaCerca 24h - " + f[0])}`} onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) e.preventDefault(); }} style={{ color: "#0f766e", textDecoration: "none", fontWeight: "bold" }}>✉️ Email</a><span style={{ color: "#999" }}>|</span>
          <a href={`https://www.google.com/search?q=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]} ${f[1]}`)}`} target="_blank" rel="noreferrer" onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) e.preventDefault(); }} style={{ color: "#0f766e", textDecoration: "none", fontWeight: "bold" }}>🌐 Web</a>
        </span>
        {resultadosLlamada[f[4]] && <span style={{ fontSize: 12, fontWeight: "bold", color: resultadosLlamada[f[4]].includes("NO") ? "#dc2626" : "#16a34a", display: "block", marginTop: 4 }}>📞 Llamada: {resultadosLlamada[f[4]]}</span>}
      </div>
      <div style={{ flex: "1 1 50%", minWidth: 0, display: "flex", flexDirection: "column", gap: 7, justifyContent: "center" }}>
        <a href={`tel:${TELEFONO_PRUEBA}`} onClick={(e) => { e.stopPropagation(); if (!pedirCiudad()) { e.preventDefault(); return; } guardarLlamadaPendiente(f); }} style={{ background: "#00bfa6", color: "#fff", border: "2px solid #00bfa6", padding: "12px 6px", borderRadius: 10, fontSize: 15, fontWeight: "bold", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxSizing: "border-box" }}>📞 Llamar</a>
        <button onClick={(e) => { e.stopPropagation(); if (pedirCiudad()) window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]} ${f[1]}`)}`, "_blank"); }} style={{ background: "transparent", color: "#000", border: "2px solid #0369a1", padding: "12px 6px", borderRadius: 10, fontSize: 15, fontWeight: "bold", cursor: "pointer", width: "100%" }}>📍 Cómo llegar</button>
      </div>
    </div>
  ); };
    const renderConsulta = (f: string[], idx: number) => {
    const yaEnviada = enviadasA.includes(f[4]); const resp = respuestasFarmacia[f[4]] || respuestas[idx];
    const icono = resp?.includes("PEDIDO") ? "✏️" : resp?.includes("OTRA MARCA") ? "👁️" : resp?.includes("DESABASTECIMIENTO") ? "⚠️" : resp?.includes("NO") ? "❌" : resp ? "✅" : "";
    const bloqueado = yaConsultadoNo(f); const disponible = resp?.includes("TENGO") && !resp?.includes("NO"); const esPedido = resp?.includes("PEDIDO");
    return (
    <div style={{ padding: "10px 4px 4px" }}>
      <div style={{ display: "flex", gap: 10, alignItems: "stretch" }}>
        <div style={{ flex: "1 1 50%", minWidth: 0 }}>
          <span style={{ fontSize: 12, lineHeight: "18px", textDecoration: "underline" }}>Consulta {numeroConsulta(idx)}</span>
          <b style={{ fontSize: 15, display: "block", lineHeight: 1.3, marginTop: 3 }}>{f[0]}</b>
          <span style={{ fontSize: 12, color: "#666", display: "block", lineHeight: 1.3, marginTop: 3 }}>{direccionLimpia(f)}</span>
          <span style={{ fontSize: 11, color: "#666", display: "block", marginTop: 4 }}>{hace(idx)}</span>
        </div>
        <div style={{ width: 1, minWidth: 1, background: "#d1d5db" }} />
        <div style={{ flex: "1 1 50%", minWidth: 0 }}>
          <div style={{ display: "flex", gap: 0 }}>
            <div style={{ flex: "1 1 50%", minWidth: 0, paddingRight: 6 }}><b style={{ fontSize: 12, display: "block", borderBottom: "1px solid #d1d5db", paddingBottom: 4 }}>Notas</b>
              {productos.length === 0 ? <span style={{ fontSize: 12, color: "#666", display: "block", padding: "6px 0", borderBottom: "1px solid #e5e7eb" }}>Escribe un producto arriba</span> : productos.map((p, i) => (<span key={i} style={{ fontSize: 13, display: "block", padding: "6px 0", borderBottom: "1px solid #e5e7eb" }}><b>{i + 1}.</b> {p}</span>))}
            </div>
            <div style={{ width: 1, minWidth: 1, background: "#d1d5db" }} />
            <div style={{ flex: "1 1 50%", minWidth: 0, paddingLeft: 6 }}><b style={{ fontSize: 12, display: "block", borderBottom: "1px solid #d1d5db", paddingBottom: 4 }}>Respuestas</b>
              {yaEnviada && !resp && <span style={{ fontSize: 12, color: "#666", display: "block", padding: "6px 0", borderBottom: "1px solid #e5e7eb" }}>Esperando respuesta…</span>}
              {productos.map((p, i) => (<span key={i} style={{ fontSize: 13, display: "block", padding: "6px 0", borderBottom: "1px solid #e5e7eb" }}>{resp ? icono : "—"}</span>))}
            </div>
          </div>
          {resp?.includes("OTRA MARCA") && <span style={{ fontSize: 12, color: "#666", display: "block", marginTop: 6 }}>👁️ No trabajamos con esa marca, pero le ofrecemos otra.</span>}
          {resp?.includes("DESABASTECIMIENTO") && <span style={{ fontSize: 12, color: "#92400e", display: "block", marginTop: 6 }}>⚠️ Problemas de desabastecimiento</span>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <div style={{ flex: "1 1 50%", display: "flex", justifyContent: "center" }}><button onClick={() => { if (pedirCiudad()) window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Farmacia ${f[0]} ${f[2]}`)}`, "_blank"); }} style={{ width: "85%", background: "#b3e0ff", color: "#0369a1", border: "none", padding: "11px 2px", borderRadius: 10, fontWeight: "bold", fontSize: 13 }}>Cómo llegar</button></div>
        <div style={{ flex: "1 1 50%", display: "flex", justifyContent: "center" }}><button disabled={bloqueado} onClick={() => consultarFarmacia(f)} style={{ width: "85%", background: bloqueado ? "#d1d5db" : yaEnviada ? "#999" : "#00bfa6", color: bloqueado ? "#666" : "#fff", border: "none", padding: "11px 2px", borderRadius: 10, fontWeight: "bold", fontSize: 13 }}>{bloqueado ? "Ya consultado" : yaEnviada ? "✅ Consultado" : "Consultar"}</button></div>
      </div>
      {bloqueado && <p style={{ background: "#fee2e2", border: "1px solid #ef4444", color: "#991b1b", padding: 8, borderRadius: 8, fontSize: 12, fontWeight: "bold", textAlign: "center", margin: "10px 0 0" }}>Has consultado ya a esta farmacia. Para más información llame a la farmacia en Llamar a farmacias.</p>}
      {disponible && <a href={`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(`Hola ${f[0]}, Consulta ${numeroConsulta(idx)}. Producto: ${productos.join(", ")}. Acepto y quiero recoger en tienda. ¿A qué hora puedo pasar?`)}`} target="_blank" rel="noreferrer" style={{ display: "block", textAlign: "center", background: "#16a34a", color: "#fff", border: "2px solid #166534", padding: "12px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 14, textDecoration: "none", marginTop: 10 }}>🛍️ Aceptar y recoger en tienda</a>}
      {esPedido && <a href={`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(`Hola ${f[0]}, Consulta ${numeroConsulta(idx)}. Producto: ${productos.join(", ")}. Quiero solicitar en tienda bajo pedido. ¿Cuándo estaría?`)}`} target="_blank" rel="noreferrer" style={{ display: "block", textAlign: "center", background: "#f59e0b", color: "#fff", border: "2px solid #b45309", padding: "12px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 14, textDecoration: "none", marginTop: 10 }}>✏️ Solicitar en tienda</a>}
      {(resp || bloqueado) && <button onClick={nuevaConsulta} style={{ width: "100%", marginTop: 8, padding: "11px 6px", borderRadius: 10, fontWeight: "bold", fontSize: 13, cursor: "pointer", background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6" }}>✏️ Escribir una nueva consulta</button>}
    </div>
    );
  };
  const puntitos = (pagina: number, total: number, lista: string[][], mostrarMano: boolean, setPagina: (i: number) => void, tipo: "farmacia" | "consulta") => (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 72, marginTop: 2 }}>
        <button aria-label="Anterior" onClick={() => irAPagina(pagina - 1, total, setPagina, tipo)} style={{ border: "none", background: "none", color: "#9ca3af", fontSize: 24, cursor: "pointer", padding: "8px 20px", lineHeight: 1 }}>‹</button>
        <span style={{ fontSize: 13, color: "#444", fontWeight: "bold", minWidth: 60, textAlign: "center" }}>{pagina + 1} de {total}</span>
        <button aria-label="Siguiente" onClick={() => irAPagina(pagina + 1, total, setPagina, tipo)} style={{ border: "none", background: "none", color: "#9ca3af", fontSize: 24, cursor: "pointer", padding: "8px 20px", lineHeight: 1 }}>›</button>
      </div>
      {total <= 12 && <div style={{ display: "flex", justifyContent: "center", gap: 5, marginTop: 4 }}>{lista.map((f, i) => (<span key={f[4]} style={{ width: 8, height: 8, borderRadius: "50%", background: i === pagina ? colorFilo(pagina) : "#d1d5db" }}></span>))}</div>}
      <p style={{ fontSize: 12, color: "#0f766e", fontWeight: "bold", textAlign: "center", margin: "5px 0 0" }}>{mostrarMano && <span className="flecha-movil">👆 ↔ </span>}Desliza para ver la siguiente</p>
    </>
  );
  const estiloVentana: React.CSSProperties = { overflow: "hidden", marginTop: 8, background: "#fff", touchAction: "pan-y", userSelect: "none" };
  const estiloDeslizar = (pagina: number): React.CSSProperties => ({ display: "flex", transform: `translateX(-${pagina * 100}%)`, transition: "transform 1.1s ease", background: "#fff" });
  const estiloHoja: React.CSSProperties = { flex: "0 0 100%", minWidth: "100%", boxSizing: "border-box", background: "#fff" };
  const nombreFarmaciaPorClave = (clave: string) => farmaciasLista.find((f) => f[4] === clave)?.[0] || guardiasLista.find((f) => f[4] === clave)?.[0] || "Farmacia";
  const soloBusquedasLlamadas = mostrarMisConsultasLlamadas || (mostrarBuscador && listaAutomaticaFarmacia.length > 0);
  const soloBusquedasEscribir = mostrarMisConsultasEscribir || (mostrarBuscadorRespuestas && listaAutomaticaConsulta.length > 0);
  const botonCruz = (alQuitar: () => void) => (<button aria-label="Quitar" onClick={(e) => { e.stopPropagation(); alQuitar(); }} style={{ border: "none", background: "none", fontSize: 13, cursor: "pointer", padding: "2px 4px", marginLeft: "auto" }}>❌</button>);
  const significados = [
    { simbolo: "✅", texto: "En stock", color: "#166534", fondo: "#dcfce7" },
    { simbolo: "✏️", texto: "Bajo pedido", color: "#92400e", fondo: "#fef3c7" },
    { simbolo: "👁️", texto: "Otra marca", color: "#374151", fondo: "#f3f4f6" },
    { simbolo: "⚠️", texto: "Desabastecimiento", color: "#92400e", fondo: "#fffbeb" },
    { simbolo: "❌", texto: "Sin stock", color: "#991b1b", fondo: "#fee2e2" },
  ];
  const alTocarFuera = (e: React.MouseEvent) => {
    if (!(mostrarMisConsultasLlamadas || mostrarMisConsultasEscribir || mostrarBuscador || mostrarBuscadorRespuestas)) return;
    if ((e.target as HTMLElement).closest("[data-no-cerrar]")) return;
    cerrarRecientesYFiltros();
  };
    return (
    <main onClick={alTocarFuera} style={{ maxWidth: esAccesoDirecto ? 480 : 1100, width: "100%", margin: "0 auto", padding: 12, fontFamily: "sans-serif", background: "#fff", boxSizing: "border-box", overflowX: "hidden", paddingBottom: 24 }}>
      <style>{`html,body{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}@keyframes deslizaFlecha{0%,100%{transform:translateX(-14px)}50%{transform:translateX(14px)}}.flecha-movil{display:inline-block;animation:deslizaFlecha 1.2s ease-in-out infinite}@keyframes moverLetras{0%,20%{transform:translateX(0)}80%,100%{transform:translateX(-55px)}}.letras-moviendose{animation:moverLetras 7s ease-in-out infinite alternate}`}</style>
      {mostrarRecuperar && (
        <div style={{ background: "#f0fdfa", border: "2px solid #00bfa6", borderRadius: 12, padding: 12, marginBottom: 12, textAlign: "center" }}>
          <b style={{ display: "block", marginBottom: 8 }}>¿Quieres recuperar tu conversación?</b>
          <div style={{ display: "flex", gap: 8 }}><button onClick={recuperarConversacion} style={{ flex: 1, background: "#16a34a", color: "#fff", border: "none", padding: 11, borderRadius: 10, fontWeight: "bold" }}>Recuperar conversación</button><button onClick={empezarDeNuevo} style={{ flex: 1, background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6", padding: 11, borderRadius: 10, fontWeight: "bold" }}>Empezar de nuevo</button></div>
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: "100%", padding: "2px 0 6px" }}>
        <img src="/logo.png" alt="Farmacerca24h" style={{ height: "72px", width: "auto", maxWidth: "100%", display: "block" }} />
        {!esAccesoDirecto && <b style={{ fontSize: 22, color: "#0f766e" }}>Farmacerca24h</b>}
        <div style={{ display: "flex", gap: 8, width: "100%" }}>
          <button onClick={() => setMostrarCompartir(true)} style={{ flex: 1, background: "#dcfce7", color: "#166534", border: "2px solid #16a34a", borderRadius: 10, padding: "10px 2px", fontWeight: "bold", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, cursor: "pointer" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>Compartir
          </button>
          <button onClick={() => setMostrarDescargar(true)} style={{ flex: 1, background: "#dcfce7", color: "#166534", border: "2px solid #16a34a", borderRadius: 10, padding: "10px 2px", fontWeight: "bold", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, cursor: "pointer" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/></svg>Descargar
          </button>
        </div>
        {compartido && <p style={{ fontSize: 12, color: "#16a34a", fontWeight: "bold", margin: 0 }}>Elige WhatsApp y mándalo.</p>}
      </div>
      <div style={{ display: "flex", gap: 8, margin: "4px 0 12px" }}>
        <button onClick={() => setVista("cliente")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "cliente" ? "#16a34a" : "#eee", color: vista === "cliente" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>👤 Soy CLIENTE</button>
        <button onClick={() => setVista("farmacia")} style={{ flex: 1, padding: 10, borderRadius: 10, background: vista === "farmacia" ? "#0ea5e9" : "#eee", color: vista === "farmacia" ? "#fff" : "#000", border: "none", fontWeight: "bold" }}>🏪 Soy FARMACIA (Prueba)</button>
      </div>
      {clienteBloqueado && vista === "cliente" && <p style={{ background: "#fee2e2", border: "1.5px solid #dc2626", color: "#991b1b", padding: 12, borderRadius: 10, fontWeight: "bold", textAlign: "center" }}>🚫 Has sido bloqueado. No puedes hacer consultas en Farmacerca24h.</p>}
      {vista === "cliente" && (<>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "10px 0 6px" }}><span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>1</span><b style={{ fontSize: 19 }}>Elige tu ciudad o pedanía:</b></div>
        <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
            <span style={{ position: "absolute", left: 12, top: 13, fontSize: 18, zIndex: 2 }}>📍</span>
            <input ref={ciudadRef} value={busquedaCiudad} onChange={(e) => { cerrarRecientesYFiltros(); setBusquedaCiudad(e.target.value); setMostrarSugerencias(true); if (e.target.value === "") setLocalidad(""); }} onFocus={() => { cerrarRecientesYFiltros(); setMostrarSugerencias(true); }} placeholder="Buscar por ciudad o pedanía" style={{ width: "100%", padding: "14px 40px", borderRadius: 999, border: rojoCiudad ? "2px solid #dc2626" : "2px solid #0f766e", fontSize: 16, background: rojoCiudad ? "#fee2e2" : "#fff", boxSizing: "border-box", outline: "none" }} />
            <button onClick={() => setMostrarSugerencias(!mostrarSugerencias)} style={{ position: "absolute", right: 14, top: 13, background: "transparent", color: "#0f766e", border: "none", fontWeight: "bold", zIndex: 3 }}>▼</button>
            {mostrarSugerencias && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: rojoCiudad ? "2px solid #dc2626" : "2px solid #0f766e", borderTop: "none", borderRadius: "0 0 12px 12px", maxHeight: 220, overflowY: "auto", zIndex: 20 }}>
                {sugerencias.length === 0 && <div style={{ padding: 12, fontSize: 14, color: "#666" }}>No hay ninguna ciudad que empiece así. Prueba con otra letra.</div>}
                {sugerencias.map((l) => (<div key={l} onClick={() => elegirCiudad(l)} style={{ padding: "12px 14px", borderBottom: "1px solid #eee", fontSize: 16, cursor: "pointer", background: localidad === l ? "#f0fdf4" : "#fff", fontWeight: localidad === l ? "bold" : "normal" }}>{l} <span style={{ color: "#16a34a", fontSize: 13 }}>({listaActiva.filter((f) => f[1] === l).length})</span></div>))}
              </div>
            )}
          </div>
          {localidad && <button onClick={cambiarCiudad} style={{ background: "#dcfce7", color: "#166534", border: "2px solid #16a34a", borderRadius: 999, padding: "0 14px", fontWeight: "bold", fontSize: 14, cursor: "pointer" }}>Cambiar</button>}
        </div>
        {localidad && <p style={{ fontSize: 12, fontWeight: "bold", color: "#16a34a", margin: "6px 4px 0" }}>{listaActiva.filter((f) => f[1] === localidad).length} farmacias{ciudadGuardada === localidad ? " · Tu ciudad de siempre" : ""}</p>}
        {preguntarGuardarCiudad && (
          <div style={{ background: "#f0fdfa", border: "1.5px solid #00bfa6", borderRadius: 12, padding: 12, marginTop: 8, textAlign: "center" }}>
            <b style={{ display: "block", marginBottom: 8 }}>¿Quieres guardar {preguntarGuardarCiudad} como tu ciudad de siempre?</b>
            <div style={{ display: "flex", gap: 8 }}><button onClick={() => guardarCiudadSiempre(true)} style={{ flex: 1, background: "#16a34a", color: "#fff", border: "none", padding: 11, borderRadius: 10, fontWeight: "bold" }}>Sí</button><button onClick={() => guardarCiudadSiempre(false)} style={{ flex: 1, background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6", padding: 11, borderRadius: 10, fontWeight: "bold" }}>No</button></div>
          </div>
        )}
        <button onClick={() => setMostrarAvisoUbicacion(true)} style={{ width: "fit-content", maxWidth: "88%", marginTop: 8, background: "#fff", color: "#000", border: "1.5px solid #0f766e", padding: "8px 12px", borderRadius: 999, fontSize: 14, display: "flex", alignItems: "center", gap: 7, cursor: "pointer" }}><span style={{ color: "#00bfa6", fontSize: 18 }}>◎</span><span>{buscandoUbicacion ? "Buscando tu ubicación…" : "Usar mi ubicación"} <span style={{ color: "#666", fontSize: 12 }}>(opcional)</span></span></button>
        <p style={{ fontSize: 12, color: "#666", margin: "5px 4px 0" }}>Puedes consultar las farmacias sin activar tu ubicación.</p>
        {mensajeUbicacion && <p style={{ fontSize: 13, color: "#0f766e", fontWeight: "bold", margin: "6px 4px 0" }}>{mensajeUbicacion}</p>}
        {renderDistrito()}
        {rojoDistrito && <p style={{ fontSize: 13, color: "#991b1b", fontWeight: "bold", margin: "6px 4px 0" }}>En Málaga tienes que elegir tu distrito para poder pasar a las farmacias.</p>}
        <div onClick={() => { if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} style={{ display: "flex", alignItems: "center", gap: 8, margin: "14px 0 6px", cursor: "pointer" }}><span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>2</span><b style={{ fontSize: 19 }}>Llamar a las farmacias</b></div>
        <div onClick={() => { setCuadroLlamarAbierto(true); if (!localidad || (esMalaga && !distrito)) pedirCiudad(); }} style={{ position: "relative", border: "2px solid #0f766e", borderRadius: 14, padding: mostrarLista ? "10px 10px 34px" : "8px 8px 30px", background: "#fff", boxSizing: "border-box", width: mostrarLista ? "100%" : "82%", margin: mostrarLista ? "0" : "0 auto", maxHeight: mostrarLista ? 900 : 120, overflow: "hidden", transition: "max-height 1.2s ease, width 1.2s ease, padding 1.2s ease" }}>
          {simboloMisConsultas(mostrarMisConsultasLlamadas, () => { setMostrarLista(true); setMostrarBuscador(false); setMostrarMisConsultasLlamadas(!mostrarMisConsultasLlamadas); }, "Llamadas realizadas", cuadroLlamarAbierto)}
          {cuadroLlamarAbierto && simboloFiltrar(mostrarBuscador, () => { setMostrarLista(true); setMostrarMisConsultasLlamadas(false); setMostrarBuscadorRespuestas(false); setMostrarBuscador(mostrarMisConsultasLlamadas ? true : !mostrarBuscador); })}
          <button aria-label="Desplegable" onClick={(e) => { e.stopPropagation(); setCuadroLlamarAbierto(true); posicionScrollRef.current = window.scrollY; setMostrarLista(!mostrarLista); }} style={{ position: "absolute", right: 10, bottom: 6, zIndex: 6, background: "#f0fdfa", color: "#0f766e", border: "1.5px solid #00bfa6", borderRadius: 999, width: 34, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontWeight: "bold" }}>{mostrarLista ? "▲" : "▼"}</button>
          <button onClick={(e) => { e.stopPropagation(); setCuadroLlamarAbierto(true); if (!pedirCiudad()) return; posicionScrollRef.current = window.scrollY; setMostrarLista(!mostrarLista); }} style={{ background: "none", border: "none", display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "2px 0", paddingRight: 190 }}><span style={{ color: "#00bfa6", fontSize: 20, fontWeight: "bold" }}>☰</span><span style={{ fontSize: 17, fontWeight: "bold" }}>Lista telefónica</span></button>
          {mostrarLista && localidad && farmaciasFiltradasBusqueda.length > 0 && <p style={{ fontSize: 13, fontWeight: "bold", color: "#0f766e", margin: "6px 0 0" }}>Farmacia {paginaFarmaciaSegura + 1}</p>}
          {mostrarLista && (<>
            {mostrarMisConsultasLlamadas && (
              <div data-no-cerrar="1" style={{ background: "#f0fdfa", border: "1.5px solid #00bfa6", borderRadius: 10, padding: "8px 10px", marginTop: 8 }}>
                <b style={{ fontSize: 13, display: "block" }}>Llamadas realizadas</b>
                {Object.keys(resultadosLlamada).length === 0 && busquedasGuardadas.length === 0 && <span style={{ fontSize: 12, color: "#666", display: "block", marginTop: 4 }}>Todavía no tienes llamadas realizadas.</span>}
                {Object.entries(resultadosLlamada).map(([clave, resultado]) => (<span key={clave} style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>📞 {nombreFarmaciaPorClave(clave)}: <b>{resultado}</b>{botonCruz(() => { const copia = { ...resultadosLlamada }; delete copia[clave]; setResultadosLlamada(copia); })}</span>))}
                {busquedasGuardadas.map((b) => (<span key={b} style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4, marginTop: 4, color: "#0f766e" }}><span onClick={() => { setMostrarMisConsultasLlamadas(false); setMostrarBuscador(true); cambiarBusquedaFarmacia(b); }} style={{ cursor: "pointer" }}>🕐 {b}</span>{botonCruz(() => setBusquedasGuardadas(busquedasGuardadas.filter((x) => x !== b)))}</span>))}
              </div>
            )}
            {!mostrarMisConsultasLlamadas && mostrarBuscador && renderBuscador(busquedaFarmacia, cambiarBusquedaFarmacia, guardarBusqueda, listaAutomaticaFarmacia, (f) => { setBusquedaFarmacia(f[0]); setListasCerradas(true); setPaginaFarmacia(0); })}
            {!soloBusquedasLlamadas && (!localidad ? <p style={{ fontSize: 14, textAlign: "center", margin: "12px 0 6px" }}>👆 Primero elige tu ciudad o pedanía arriba.</p> : farmaciasFiltradasBusqueda.length === 0 ? <p style={{ fontSize: 13, color: "#666", textAlign: "center", margin: "12px 0 6px" }}>No hay farmacias con ese nombre en {localidad}.</p> : (<>
              <div style={estiloVentana} onTouchStart={(e) => empezarDeslizar(e.touches[0].clientX, "farmacia")} onTouchEnd={(e) => terminarDeslizar(e.changedTouches[0].clientX, paginaFarmaciaSegura, farmaciasFiltradasBusqueda.length, setPaginaFarmacia, "farmacia")} onMouseDown={(e) => empezarDeslizar(e.clientX, "farmacia")} onMouseUp={(e) => terminarDeslizar(e.clientX, paginaFarmaciaSegura, farmaciasFiltradasBusqueda.length, setPaginaFarmacia, "farmacia")}>
                <div style={estiloDeslizar(paginaFarmaciaSegura)}>{farmaciasFiltradasBusqueda.map((f, i) => (<div key={f[4]} style={estiloHoja}>{renderFarmacia(f, i)}</div>))}</div>
              </div>
              {renderBarraDesplazamiento(progresoFarmacia, farmaciasFiltradasBusqueda.length, paginaFarmaciaSegura, setPaginaFarmacia, "farmacia")}
              {puntitos(paginaFarmaciaSegura, farmaciasFiltradasBusqueda.length, farmaciasFiltradasBusqueda, manoFarmacia, setPaginaFarmacia, "farmacia")}
            </>))}
          </>)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "16px 0 6px" }}><span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>3</span><b style={{ fontSize: 19 }}>Escribe tu producto</b></div>
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", gap: 8 }}>
            <input ref={productoRef} value={texto} onChange={(e) => { setTexto(e.target.value); setMostrarSugerenciasProducto(true); }} onKeyDown={(e) => { if (e.key === "Enter") agregarProducto(); }} onFocus={() => { setMostrarLista(false); cerrarRecientesYFiltros(); }} placeholder="Ejemplo: Paracetamol" style={{ flex: 1, minWidth: 0, padding: "13px 14px", borderRadius: 12, border: rojoProducto ? "2px solid #dc2626" : "2px solid #0f766e", fontSize: 16, background: rojoProducto ? "#fee2e2" : "#fff", boxSizing: "border-box", outline: "none" }} />
            <button onClick={agregarProducto} style={{ background: "#00bfa6", color: "#fff", border: "none", padding: "0 16px", borderRadius: 12, fontWeight: "bold", fontSize: 15 }}>Añadir</button>
          </div>
          {mostrarSugerenciasProducto && sugerenciasProducto.length > 0 && (
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#fff", border: "1.5px solid #00bfa6", borderRadius: "0 0 12px 12px", zIndex: 20, overflow: "hidden" }}>
              {sugerenciasProducto.map((p) => (<div key={p} onClick={() => { setTexto(p); setMostrarSugerenciasProducto(false); }} style={{ padding: "11px 14px", borderBottom: "1px solid #eee", cursor: "pointer", fontSize: 15 }}>{p}</div>))}
            </div>
          )}
        </div>
        {errorProducto && <p style={{ fontSize: 13, color: "#991b1b", fontWeight: "bold", margin: "6px 4px 0" }}>{errorProducto}</p>}
        <div style={{ marginTop: 10, border: "1.5px solid #e5e7eb", borderRadius: 12, padding: "10px 12px" }}>
          <b style={{ fontSize: 14, display: "block", borderBottom: "1px solid #d1d5db", paddingBottom: 6 }}>Productos anotados</b>
          {productos.length === 0 ? <span style={{ fontSize: 13, color: "#666", display: "block", padding: "8px 0" }}>Todavía no has anotado ningún producto.</span> : productos.map((p, i) => (
            <span key={i} style={{ fontSize: 14, display: "flex", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #e5e7eb" }}><b>{i + 1}.&nbsp;</b>{p}{botonCruz(() => { setProductos(productos.filter((_, j) => j !== i)); setAnotacionesFinalizadas(false); })}</span>
          ))}
          <button ref={finalizarRef} onClick={finalizarAnotaciones} style={{ width: "100%", marginTop: 10, background: anotacionesFinalizadas ? "#999" : errorFinalizar ? "#dc2626" : "#16a34a", color: "#fff", border: "none", padding: 13, borderRadius: 10, fontWeight: "bold", fontSize: 15 }}>{anotacionesFinalizadas ? "✅ Anotaciones finalizadas" : "Finalizar anotaciones"}</button>
          {errorFinalizar && !anotacionesFinalizadas && <p style={{ fontSize: 13, color: "#991b1b", fontWeight: "bold", textAlign: "center", margin: "8px 0 0" }}>Primero dale a Finalizar anotaciones para poder pasar a Respuestas.</p>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "16px 0 6px" }}><span style={{ width: 28, height: 28, minWidth: 28, background: "#00bfa6", color: "#fff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>4</span><b style={{ fontSize: 19 }}>Notas y Respuestas</b></div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>{significados.map((s) => (<span key={s.texto} style={{ fontSize: 12, fontWeight: "bold", color: s.color, background: s.fondo, borderRadius: 999, padding: "4px 9px" }}>{s.simbolo} {s.texto}</span>))}</div>
        <div style={{ position: "relative", border: "2px solid #0f766e", borderRadius: 14, padding: "10px 10px 16px", background: "#fff", boxSizing: "border-box" }}>
          {simboloMisConsultas(mostrarMisConsultasEscribir, () => { setMostrarBuscadorRespuestas(false); setMostrarMisConsultasEscribir(!mostrarMisConsultasEscribir); }, "Consultas realizadas", true)}
          {simboloFiltrar(mostrarBuscadorRespuestas, () => { setMostrarMisConsultasEscribir(false); setMostrarBuscador(false); setMostrarBuscadorRespuestas(mostrarMisConsultasEscribir ? true : !mostrarBuscadorRespuestas); })}
          <b style={{ fontSize: 17, display: "block", paddingRight: 190 }}>☰ Consultas</b>
          {mostrarMisConsultasEscribir && (
            <div data-no-cerrar="1" style={{ background: "#f0fdfa", border: "1.5px solid #00bfa6", borderRadius: 10, padding: "8px 10px", marginTop: 8 }}>
              <b style={{ fontSize: 13, display: "block" }}>Consultas realizadas</b>
              {enviadasA.length === 0 && <span style={{ fontSize: 12, color: "#666", display: "block", marginTop: 4 }}>Todavía no tienes consultas realizadas.</span>}
              {enviadasA.map((clave) => (<span key={clave} style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>✏️ {nombreFarmaciaPorClave(clave)}: <b>{respuestasFarmacia[clave] || "Esperando respuesta…"}</b>{botonCruz(() => setEnviadasA(enviadasA.filter((x) => x !== clave)))}</span>))}
            </div>
          )}
          {!mostrarMisConsultasEscribir && mostrarBuscadorRespuestas && renderBuscador(busquedaConsulta, cambiarBusquedaConsulta, () => {}, listaAutomaticaConsulta, (f) => { setBusquedaConsulta(f[0]); setListasCerradas(true); setPaginaConsulta(0); })}
          {!soloBusquedasEscribir && (!localidad ? <p style={{ fontSize: 14, textAlign: "center", margin: "12px 0 6px" }}>👆 Primero elige tu ciudad o pedanía arriba.</p> : consultasFiltradas.length === 0 ? <p style={{ fontSize: 13, color: "#666", textAlign: "center", margin: "12px 0 6px" }}>No hay farmacias con ese nombre en {localidad}.</p> : (<>
            <div style={estiloVentana} onTouchStart={(e) => empezarDeslizar(e.touches[0].clientX, "consulta")} onTouchEnd={(e) => terminarDeslizar(e.changedTouches[0].clientX, paginaConsultaSegura, consultasFiltradas.length, setPaginaConsulta, "consulta")} onMouseDown={(e) => empezarDeslizar(e.clientX, "consulta")} onMouseUp={(e) => terminarDeslizar(e.clientX, paginaConsultaSegura, consultasFiltradas.length, setPaginaConsulta, "consulta")}>
              <div style={estiloDeslizar(paginaConsultaSegura)}>{consultasFiltradas.map((f, i) => (<div key={f[4]} style={estiloHoja}>{renderConsulta(f, i)}</div>))}</div>
            </div>
            {renderBarraDesplazamiento(progresoConsulta, consultasFiltradas.length, paginaConsultaSegura, setPaginaConsulta, "consulta")}
            {puntitos(paginaConsultaSegura, consultasFiltradas.length, consultasFiltradas, manoConsulta, setPaginaConsulta, "consulta")}
          </>))}
        </div>
        <p style={{ fontSize: 12, color: "#666", textAlign: "center", marginTop: 16 }}>{EMAIL_CONTACTO}</p>
      </>)}
      {vista === "farmacia" && (
        <div style={{ border: "2px solid #0ea5e9", borderRadius: 14, padding: 12 }}>
          <b style={{ fontSize: 18, display: "block", marginBottom: 8 }}>🏪 Vista farmacia (Prueba)</b>
          {!localidad && <p style={{ fontSize: 14 }}>Primero elige una ciudad en Soy CLIENTE.</p>}
          {productos.length === 0 && <p style={{ fontSize: 14 }}>Todavía no hay productos anotados.</p>}
          {productos.length > 0 && <p style={{ fontSize: 14 }}>Productos: <b>{productos.join(", ")}</b></p>}
          {filtradas.slice(0, 10).map((f, i) => (
            <div key={f[4]} style={{ borderTop: "1px solid #e5e7eb", padding: "10px 0" }}>
              <b style={{ display: "block" }}>{f[0]}</b><span style={{ fontSize: 12, color: "#666" }}>{direccionLimpia(f)}</span>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                {["✅ SÍ TENGO", "✏️ BAJO PEDIDO", "👁️ OTRA MARCA", "⚠️ DESABASTECIMIENTO", "❌ NO TENGO"].map((r) => (<button key={r} onClick={() => responderComoFarmacia(f, i, r)} style={{ padding: "9px 10px", borderRadius: 9, border: "1.5px solid #0ea5e9", background: "#f0f9ff", fontWeight: "bold", fontSize: 12 }}>{r}</button>))}
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button onClick={bloquearCliente} style={{ flex: 1, background: "#dc2626", color: "#fff", border: "none", padding: 12, borderRadius: 10, fontWeight: "bold" }}>🚫 Bloquear cliente</button>
            <button onClick={desbloquearCliente} style={{ flex: 1, background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6", padding: 12, borderRadius: 10, fontWeight: "bold" }}>Desbloquear</button>
          </div>
        </div>
      )}
      {llamadaPendiente && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 18, width: "100%", maxWidth: 420, textAlign: "center" }}>
            <b style={{ fontSize: 17, display: "block" }}>📞 ¿Cómo fue la llamada a {llamadaPendiente[0]}?</b>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
              {["✅ SÍ TIENEN", "❌ NO TIENEN", "📵 No contestan"].map((r) => (<button key={r} onClick={() => terminarLlamadaPendiente(r)} style={{ padding: 13, borderRadius: 10, border: "1.5px solid #00bfa6", background: "#f0fdfa", fontWeight: "bold", fontSize: 15 }}>{r}</button>))}
            </div>
          </div>
        </div>
      )}
      {pantallaNegra && (
        <div style={{ position: "fixed", inset: 0, background: "#000", color: "#fff", zIndex: 70, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center" }}>
          <b style={{ fontSize: 24, display: "block" }}>{pantallaNegra.tipo === "pedido" ? "✏️ Bajo pedido" : "✅ ¡Lo tienen en stock!"}</b>
          <p style={{ fontSize: 17 }}>{pantallaNegra.farmacia[0]}<br />{productos.join(", ")}</p>
          <a href={`https://wa.me/${TELEFONO_PRUEBA}?text=${encodeURIComponent(pantallaNegra.tipo === "pedido" ? `Hola ${pantallaNegra.farmacia[0]}, Consulta ${numeroConsulta(pantallaNegra.idx)}. Producto: ${productos.join(", ")}. Quiero solicitar en tienda bajo pedido. ¿Cuándo estaría?` : `Hola ${pantallaNegra.farmacia[0]}, Consulta ${numeroConsulta(pantallaNegra.idx)}. Producto: ${productos.join(", ")}. Acepto y quiero recoger en tienda. ¿A qué hora puedo pasar?`)}`} target="_blank" rel="noreferrer" onClick={() => setPantallaNegra(null)} style={{ display: "block", width: "100%", maxWidth: 380, background: "#16a34a", color: "#fff", padding: 16, borderRadius: 12, fontWeight: "bold", fontSize: 17, textDecoration: "none", marginTop: 12 }}>{pantallaNegra.tipo === "pedido" ? "✏️ Solicitar en tienda" : "🛍️ Aceptar y recoger en tienda"}</a>
          <button onClick={() => setPantallaNegra(null)} style={{ width: "100%", maxWidth: 380, background: "transparent", color: "#fff", border: "2px solid #fff", padding: 15, borderRadius: 12, fontWeight: "bold", fontSize: 16, marginTop: 10 }}>No lo quiero</button>
        </div>
      )}
      {mostrarAvisoUbicacion && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 18, width: "100%", maxWidth: 420, textAlign: "center" }}>
            <b style={{ fontSize: 17, display: "block" }}>📍 Usar mi ubicación</b>
            <p style={{ fontSize: 14, color: "#444" }}>Solo la usamos para poner tu ciudad. Puedes seguir sin activarla.</p>
            <div style={{ display: "flex", gap: 8 }}><button onClick={usarMiUbicacion} style={{ flex: 1, background: "#16a34a", color: "#fff", border: "none", padding: 13, borderRadius: 10, fontWeight: "bold" }}>Usar mi ubicación</button><button onClick={() => setMostrarAvisoUbicacion(false)} style={{ flex: 1, background: "#fff", color: "#0f766e", border: "1.5px solid #00bfa6", padding: 13, borderRadius: 10, fontWeight: "bold" }}>Ahora no</button></div>
          </div>
        </div>
      )}
      {mostrarCompartir && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setMostrarCompartir(false)}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 18, width: "100%", maxWidth: 420, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <b style={{ fontSize: 17, display: "block", marginBottom: 12 }}>Compartir FarmaCerca 24h</b>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button onClick={compartirWhatsApp} style={{ padding: 13, borderRadius: 10, border: "none", background: "#16a34a", color: "#fff", fontWeight: "bold" }}>💬 WhatsApp</button>
              <button onClick={compartirProximidad} style={{ padding: 13, borderRadius: 10, border: "1.5px solid #00bfa6", background: "#f0fdfa", fontWeight: "bold" }}>📡 Dispositivo cercano</button>
              <button onClick={compartirCorreo} style={{ padding: 13, borderRadius: 10, border: "1.5px solid #00bfa6", background: "#fff", fontWeight: "bold" }}>✉️ Correo</button>
              <button onClick={copiarEnlace} style={{ padding: 13, borderRadius: 10, border: "1.5px solid #00bfa6", background: "#fff", fontWeight: "bold" }}>🔗 Copiar enlace</button>
              <button onClick={() => setMostrarCompartir(false)} style={{ padding: 11, borderRadius: 10, border: "none", background: "#eee", fontWeight: "bold" }}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
      {mostrarDescargar && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={() => setMostrarDescargar(false)}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 18, width: "100%", maxWidth: 420, textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <b style={{ fontSize: 17, display: "block" }}>Descargar acceso directo</b>
            <p style={{ fontSize: 14, color: "#444" }}>Escanea el código o guarda esta página en tu pantalla de inicio desde el menú de tu navegador.</p>
            <img src={qrUrl} alt="Código QR de Farmacerca24h" style={{ width: 220, height: 220, maxWidth: "100%" }} />
            <button onClick={() => setMostrarDescargar(false)} style={{ display: "block", width: "100%", padding: 12, borderRadius: 10, border: "none", background: "#16a34a", color: "#fff", fontWeight: "bold", marginTop: 10 }}>Cerrar</button>
          </div>
        </div>
      )}
    </main>
  );
}
