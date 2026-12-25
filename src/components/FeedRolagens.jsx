import React,{useState,useEffect,useRef} from 'react';
import {ouvirRolagens} from '../services/fichasService.js';
import {CORPO,TITULO} from './estilo.js';

const DURACAO=7000,MAXIMO=3;
const tem=v=>v!==null&&v!==undefined;

// Aviso no canto inferior esquerdo com as rolagens dos outros participantes da campanha.
export function AvisoRolagens({codigo,uid}){
 const [avisos,setAvisos]=useState([]),timers=useRef([]);
 useEffect(()=>{
  setAvisos([]);
  const vistos=new Set();let pronto=false,parar=()=>{};
  try{
   parar=ouvirRolagens(codigo,(lista,meta)=>{
    const novas=lista.filter(r=>!vistos.has(r.id));
    lista.forEach(r=>vistos.add(r.id));
    // O que já existia ao entrar é histórico e não vira aviso.
    if(!pronto){if(meta.doServidor)pronto=true;return}
    const deOutros=novas.filter(r=>r.uid!==uid);
    if(!deOutros.length)return;
    setAvisos(a=>[...deOutros,...a].slice(0,MAXIMO));
    deOutros.forEach(r=>timers.current.push(setTimeout(()=>setAvisos(a=>a.filter(x=>x.id!==r.id)),DURACAO)));
   });
  }catch(e){}
  return()=>{parar();timers.current.forEach(clearTimeout);timers.current=[]};
 },[codigo,uid]);
 return <div aria-live="polite" className={"pointer-events-none fixed bottom-20 left-3 z-[60] flex w-[min(280px,calc(100vw-24px))] flex-col-reverse gap-2 "+CORPO}>
  {avisos.map(r=>{const valor=tem(r.dado)?r.dado:r.total,crit=r.dado===20;
   return <div key={r.id} className={"flex items-stretch overflow-hidden rounded-[2px] border bg-[#121214] text-[#f2efe9] "+(crit?"border-[#b91c1c]":"border-[#27272a]")}>
    <div className={"flex w-16 shrink-0 flex-col items-center justify-center py-2 "+(crit?"bg-[#b91c1c]":"bg-[#0b0b0c]")}>
     <b className={"text-3xl leading-none tabular-nums "+TITULO}>{tem(valor)?valor:"—"}</b>
     <span className={"text-[10px] "+(crit?"text-[#f2efe9]":"text-[#9b968e]")}>{tem(r.dado)?"d20":"total"}</span>
    </div>
    <div className="min-w-0 flex-1 px-3 py-2">
     <div className="truncate text-xs text-[#9b968e]">{r.autor}</div>
     <div className="break-words text-sm font-semibold leading-tight">{r.titulo}</div>
     <div className="text-xs tabular-nums text-[#9b968e]">{[crit&&"Crítico",tem(r.dado)&&tem(r.total)&&"Total "+r.total,tem(r.dano)&&"Dano "+r.dano].filter(Boolean).join(" · ")}</div>
    </div>
   </div>})}
 </div>;
}

// Histórico do Mestre. "Limpar feed" pede um segundo clique em vez de usar diálogo.
export function PainelRolagens({itens,podeLimpar,rotuloLimpar="Limpar feed",onLimpar,erro,children}){
 const [armado,setArmado]=useState(false),[ocupado,setOcupado]=useState(false);
 useEffect(()=>{if(!armado)return;const t=setTimeout(()=>setArmado(false),4000);return()=>clearTimeout(t)},[armado]);
 const limpar=async()=>{if(!armado){setArmado(true);return}setArmado(false);setOcupado(true);try{await onLimpar()}finally{setOcupado(false)}};
 return <div className="space-y-2 rounded-[2px] border border-[#27272a] bg-[#121214] p-3">
  <div className="flex flex-wrap items-center justify-between gap-2">
   <h2 className={"!text-2xl !font-bold leading-none "+TITULO}>Rolagens</h2>
   {podeLimpar&&<button type="button" disabled={ocupado||(!itens.length&&!armado)} onClick={limpar} className={"min-h-[36px] rounded-[2px] border px-3 text-sm font-semibold text-[#f2efe9] disabled:opacity-40 "+(armado?"border-[#b91c1c] bg-[#b91c1c]":"border-[#27272a] hover:border-[#f2efe9]")}>{ocupado?"Limpando…":armado?"Clique para confirmar":rotuloLimpar}</button>}
  </div>
  {children}
  {erro&&<p role="alert" className="rounded-[2px] border border-[#b91c1c] p-2 text-xs">{erro}</p>}
  {!itens.length&&<p className="text-xs text-[#9b968e]">Nenhuma rolagem ainda.</p>}
  <ol aria-live="polite" className="max-h-80 overflow-y-auto">
   {itens.map(r=>{const crit=r.dado===20;return <li key={r.id} className="flex items-start gap-3 border-t border-[#27272a] py-2">
    <div className="min-w-0 flex-1 text-xs">
     <div className="text-[#9b968e]">{r.autor}{r.visibilidade?" · "+r.visibilidade:""}</div>
     <div className="break-words text-sm font-semibold text-[#f2efe9]">{r.titulo}</div>
     {r.formula&&<div className="break-words tabular-nums text-[#9b968e]">{r.formula}</div>}
     {r.detalhe&&<div className="break-words tabular-nums text-[#9b968e]">{r.detalhe}</div>}
    </div>
    <div className={"min-w-[3.25rem] shrink-0 rounded-[2px] border px-2 py-1 text-center text-[#f2efe9] "+(crit?"border-[#b91c1c] bg-[#b91c1c]":"border-[#27272a] bg-[#0b0b0c]")}>
     <b className={"block text-3xl leading-none tabular-nums "+TITULO}>{tem(r.total)?r.total:"—"}</b>
     {crit&&<span className="block text-[10px] font-semibold">Crítico</span>}
    </div>
   </li>})}
  </ol>
 </div>;
}
