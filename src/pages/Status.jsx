import React from 'react';
import {lerPP} from '../utils/especializacoes.js';

// Portas da Morte: Livro de Regras v2.5.2, p. 313. Usa o campo salvo f.morte = {s, f}.
const lerMorte=m=>({s:Number(m&&m.s)||0,f:Number(m&&m.f)||0});
const limite=n=>Math.max(0,Math.min(3,n));
export const efeitoMorte=r=>r===1?{s:0,f:2}:r<10?{s:0,f:1}:r<20?{s:1,f:0}:{s:2,f:0};
export function aplicarMorte(p,ds,df){
 const m=lerMorte(p.morte),s=limite(m.s+ds),f=limite(m.f+df);
 // 3 sucessos sem 3 falhas: estabiliza com 1 PV e zera só os sucessos.
 if(s>=3&&f<3)return{...p,pv:[1,p.pv[1]],morte:{s:0,f}};
 return{...p,morte:{s,f}};
}
export const cdMedicina=pv=>15+Math.floor(Math.max(0,-pv)/5);

export function renderPortas({bn,f,setF,mostrar,d20r,fm,setFm}){
 if(!bn||!f.pv||!(f.pv[1]>0))return null;
 const pv=Math.min(f.pv[0],bn.pvMax),m=lerMorte(f.morte),caido=pv<=0,massivo=-pv>bn.pvMax,morto=m.f>=3||massivo;
 if(!caido&&!m.f)return null;
 const B="min-h-[44px] px-3 rounded-xl border border-red-400/40 bg-fm-sf2 text-sm font-semibold disabled:opacity-40";
 const zerarFalhas=<button className={B} onClick={()=>setF(p=>({...p,morte:{...lerMorte(p.morte),f:0}}))}>Zerar falhas</button>;
 if(!caido&&!morto)return <div id="portas-da-morte" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/60 bg-red-950/40 px-3 py-2 text-sm text-red-200"><span>Falhas de morte: <b>{m.f}/3</b> (saem no Descanso Longo)</span>{zerarFalhas}</div>;
 const rolarMorte=()=>{const r=d20r(),e=efeitoMorte(r),n=aplicarMorte(f,e.s,e.f),txt=e.f?"+"+e.f+" falha"+(e.f>1?"s":""):"+"+e.s+" sucesso"+(e.s>1?"s":"");
  setF(p=>aplicarMorte(p,e.s,e.f));
  mostrar({nome:"Teste de morte",dado:r,total:r,partes:[],linhas:[txt],tag:n.morte.f>=3?"MORTO — 3 falhas":m.s+e.s>=3?"ESTABILIZADO — 1 PV":null})};
 const dano=Math.max(0,Math.floor(Number(fm.dmg)||0));
 // Dano nas Portas da Morte: sempre 1 falha; o valor digitado (opcional) desce os PV.
 const tomouDano=()=>{setF(p=>{const n=aplicarMorte(p,0,1);return dano?{...n,pv:[Math.min(p.pv[0],bn.pvMax)-dano,p.pv[1]]}:n});setFm({...fm,dmg:""})};
 const linha=(rotulo,k,cor)=><div className="flex items-center gap-2"><span className="w-20 text-sm">{rotulo}</span>
  <button aria-label={"Tirar de "+rotulo} className={B+" min-w-[44px]"} onClick={()=>setF(p=>{const x=lerMorte(p.morte);return{...p,morte:{...x,[k]:limite(x[k]-1)}}})}>−</button>
  <span className="flex gap-1" aria-label={m[k]+" de 3"}>{[0,1,2].map(i=><span key={i} className={"w-5 h-5 rounded-full border-2 "+(i<m[k]?cor:"border-gray-500")}/>)}</span>
  <button aria-label={"Somar em "+rotulo} className={B+" min-w-[44px]"} onClick={()=>setF(p=>k==="s"?aplicarMorte(p,1,0):aplicarMorte(p,0,1))}>+</button></div>;
 return <section id="portas-da-morte" role="alert" className="rounded-2xl border-2 border-red-500 bg-red-950/70 p-4 space-y-3 text-red-50">
  <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-lg font-bold uppercase">{morto?"☠ Personagem morto":"☠ Portas da Morte"}</h2><span className="text-sm tabular-nums">PV {pv}/{bn.pvMax}</span></div>
  {massivo&&<p className="font-bold">Morte instantânea: os PV negativos passaram do seu máximo ({bn.pvMax}).</p>}
  {!massivo&&m.f>=3&&<p className="font-bold">3 falhas: o personagem morreu.</p>}
  {!morto&&<button className="w-full min-h-[52px] rounded-xl bg-red-600 hover:bg-red-500 text-white text-base font-bold" onClick={rolarMorte}>Rolar teste de morte (d20), no começo do turno</button>}
  {linha("Sucessos","s","bg-emerald-400 border-emerald-400")}{linha("Falhas","f","bg-red-500 border-red-500")}
  {!morto&&<div className="flex flex-wrap items-center gap-2">
   <input type="number" min="0" inputMode="numeric" aria-label="Dano recebido" placeholder="dano" className="w-24 min-h-[44px] text-base text-center" value={fm.dmg||""} onChange={e=>setFm({...fm,dmg:e.target.value})}/>
   <button className={B} onClick={tomouDano}>+1 falha (tomou dano)</button>
   <button className={B} title="Aliado passou em Medicina, ou a cura levou os PV até 0" onClick={()=>setF(p=>({...p,pv:[1,p.pv[1]],morte:{s:0,f:lerMorte(p.morte).f}}))}>Estabilizar (1 PV)</button>
  </div>}
  <div className="flex flex-wrap items-center justify-between gap-2">{!morto&&<span className="text-sm">CD de Medicina para um aliado: <b>{cdMedicina(pv)}</b></span>}{m.f>0&&zerarFalhas}</div>
 </section>;
}

export default function renderStatus(ctx,...args){
 const {bn,Avatar,f,nivel,temEnergiaReversa,set,preparoMax,almaPen,almaCusto,estadoAlma,defesa,setLv}=ctx;
 const V=k=>k==="pp"?[lerPP(f.pp,preparoMax),preparoMax]:f[k]||[0,0],MX=k=>k==="pp"?preparoMax:bn&&k==="pv"?bn.pvMax:bn&&k==="pe"?bn.peMax:bn&&k==="est"?bn.estMax:V(k)[1],CUR=k=>Math.min(V(k)[0],MX(k));
 const recursos=[
  ["PV","pv","#ef4444"],
  f.esp==="Restringido"?["EST","est","#f59e0b"]:["PE","pe","#8b5cf6"],
  ...(f.esp==="Especialista em Combate"?[["PP","pp","#f97316"]]:[]),
  ...((temEnergiaReversa||((f.aptN||{})["Energia Reversa"]||0)+((bn&&bn.aptN["Energia Reversa"])||0)>0||((f.per||[0,0])[1]>0))?[["PER","per","#34d399"]]:[])
 ];
 const Status=()=><div data-tour="recursos" className="stat flex flex-col gap-2 text-sm bg-fm-sf border border-fm-lin rounded-xl px-3 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-2">
  <div className="hidden sm:flex items-center gap-3 min-w-0">
   {Avatar(40)}
   <div className="min-w-0 stat-nome">
    <b className="block truncate max-w-[12rem]">{f.nome||"Sem nome"}</b>
    <span className="text-gray-400 text-xs">Nv <span className="tabular-nums">{nivel}</span> · {f.origem||"—"} · {f.niveis?Object.entries(f.niveis).map(([k,v])=>k+" "+v).join(" / "):f.esp}</span>
   </div>
  </div>
  <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
   {recursos.map(([l,k,c])=><span key={k} className="flex items-center justify-between gap-1 bg-fm-sf2 rounded-full pl-2.5 pr-1 py-0.5 sm:justify-start sm:pl-3">
    <b className="text-xs sm:text-sm" style={{color:c}}>{l}</b>
    <span className="flex items-center gap-0.5 sm:gap-1">
     <button aria-label={"Diminuir "+l} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-fm-lin hover:bg-fm-acc/30 transition-colors" onClick={()=>set(k,k==="pp"?Math.max(0,CUR(k)-1):[k==="pv"?CUR(k)-1:Math.max(0,CUR(k)-1),V(k)[1]])}>−</button>
     <b className="min-w-[2.9rem] sm:min-w-[3.5rem] text-center text-xs sm:text-sm tabular-nums">{CUR(k)}/{MX(k)}</b>
     <button aria-label={"Aumentar "+l} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-fm-lin hover:bg-fm-acc/30 transition-colors" onClick={()=>set(k,k==="pp"?Math.min(MX(k),CUR(k)+1):[Math.min(MX(k),CUR(k)+1),V(k)[1]])}>+</button>
    </span>
   </span>)}
  </div>
  {f.pv[1]>0&&CUR("pv")<=0&&<button className="min-h-[38px] px-3 rounded-full bg-red-600 text-white text-xs font-bold" onClick={()=>document.getElementById("portas-da-morte")?.scrollIntoView({behavior:"smooth",block:"center"})}>☠ Portas da Morte</button>}
  {almaPen>0&&<span className="text-xs text-red-300 tabular-nums" title={"Custo de habilidades +"+almaCusto}>Alma {estadoAlma} (-{almaPen}, custo +{almaCusto})</span>}
  <div className="flex items-center justify-between gap-2 sm:ml-auto sm:justify-end sm:gap-3">
   <span className="flex items-center gap-2 text-xs text-gray-400">
    <span className="sm:hidden shrink-0">{Avatar(30)}</span>
    <span>Defesa <b className="text-white text-base tabular-nums">{defesa}</b></span>
   </span>
   <button data-tour="subir" className="min-h-[38px] sm:min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-fm-acc hover:bg-fm-acc2 text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fm-acc2" onClick={()=>setLv({pts:{},sel:[],prev:false})}>▲ Subir de nível</button>
  </div>
 </div>;
 return Status(...args);
}
