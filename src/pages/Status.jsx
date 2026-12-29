import React from 'react';
import {lerPP} from '../utils/especializacoes.js';

export default function renderStatus(ctx,...args){
 const {bn,Avatar,f,nivel,temEnergiaReversa,set,preparoMax,almaPen,almaCusto,estadoAlma,defesa,setLv}=ctx;
 const V=k=>k==="pp"?[lerPP(f.pp,preparoMax),preparoMax]:f[k]||[0,0],MX=k=>k==="pp"?preparoMax:bn&&k==="pv"?bn.pvMax:bn&&k==="pe"?bn.peMax:bn&&k==="est"?bn.estMax:V(k)[1],CUR=k=>Math.min(V(k)[0],MX(k));
 const recursos=[
  ["PV","pv","#ef4444"],
  f.esp==="Restringido"?["EST","est","#f59e0b"]:["PE","pe","#8b5cf6"],
  ...(f.esp==="Especialista em Combate"?[["PP","pp","#f97316"]]:[]),
  ...((temEnergiaReversa||((f.aptN||{})["Energia Reversa"]||0)+((bn&&bn.aptN["Energia Reversa"])||0)>0||((f.per||[0,0])[1]>0))?[["PER","per","#34d399"]]:[])
 ];
 const Status=()=><div className="stat flex flex-col gap-2 text-sm bg-fm-sf border border-fm-lin rounded-xl px-3 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-2">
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
     <button aria-label={"Diminuir "+l} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-fm-lin hover:bg-fm-acc/30 transition-colors" onClick={()=>set(k,k==="pp"?Math.max(0,CUR(k)-1):[Math.max(0,CUR(k)-1),V(k)[1]])}>−</button>
     <b className="min-w-[2.9rem] sm:min-w-[3.5rem] text-center text-xs sm:text-sm tabular-nums">{CUR(k)}/{MX(k)}</b>
     <button aria-label={"Aumentar "+l} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-fm-lin hover:bg-fm-acc/30 transition-colors" onClick={()=>set(k,k==="pp"?Math.min(MX(k),CUR(k)+1):[Math.min(MX(k),CUR(k)+1),V(k)[1]])}>+</button>
    </span>
   </span>)}
  </div>
  {almaPen>0&&<span className="text-xs text-red-300 tabular-nums" title={"Custo de habilidades +"+almaCusto}>Alma {estadoAlma} (-{almaPen}, custo +{almaCusto})</span>}
  <div className="flex items-center justify-between gap-2 sm:ml-auto sm:justify-end sm:gap-3">
   <span className="flex items-center gap-2 text-xs text-gray-400">
    <span className="sm:hidden shrink-0">{Avatar(30)}</span>
    <span>Defesa <b className="text-white text-base tabular-nums">{defesa}</b></span>
   </span>
   <button className="min-h-[38px] sm:min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-fm-acc hover:bg-fm-acc2 text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fm-acc2" onClick={()=>setLv({pts:{},sel:[],prev:false})}>▲ Subir de nível</button>
  </div>
 </div>;
 return Status(...args);
}
