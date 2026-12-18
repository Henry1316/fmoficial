import React from 'react';
import {UI} from '../components/UI.jsx';
import {num,tc,sg} from '../utils/calc.js';

export default function renderShikigami(ctx,...args){
 const {f,set,CARD,PRI,setF,BTN,setTab,fm,setFm,DiceBtn,atacar,rd,mostrar,rolar}=ctx;
 const Shiki=()=>{
  const L=f.shiki||[],upS=(id,pt)=>set("shiki",L.map(x=>x.id===id?{...x,...pt}:x));
  const aplicar=(x,delta)=>upS(x.id,{pv:[Math.max(0,Math.min(x.pv[1],x.pv[0]+delta)),x.pv[1]]});
  return <div className="space-y-4">
   <section className={CARD+" p-4 space-y-3"}>
    <div className="flex items-center justify-between gap-2"><b className="text-sm">Rodada <span className="tabular-nums">{f.rodada}</span></b>
     {L.length>0&&<button className={BTN+" min-h-[44px]"} onClick={async()=>{if(await UI.confirm("Dispensar todos os shikigamis do combate?"))set("shiki",[])}}>Dispensar todos</button>}</div>
    <div className="grid grid-cols-2 gap-2">
     <button className={PRI+" min-h-[44px] font-semibold"} onClick={()=>setF(p=>({...p,rodada:p.rodada+1,acoes:{}}))}>Novo turno</button>
     <button className={BTN+" min-h-[44px]"} title="Volta para a rodada 1 e libera todas as ações" onClick={()=>setF(p=>({...p,rodada:1,acoes:{}}))}>Zerar rodadas</button>
    </div></section>
   {L.length===0&&<div className="text-center py-8 text-gray-400"><p className="font-semibold text-white">Nenhum shikigami em combate</p><p className="text-sm mt-1">Use uma invocação na aba Feitiços (Dez Sombras, Cólera das Estrelas, Cópia...) e ela aparece aqui com PV, ataques e perícias.</p><button className={BTN+" mt-3 min-h-[44px]"} onClick={()=>setTab("feiticos")}>Ir aos Feitiços</button></div>}
   <div className="grid md:grid-cols-2 gap-3 items-start">{L.map(x=>{const mort=x.pv[0]<=0,pct=Math.max(0,x.pv[0]/x.pv[1]*100),v=num(fm["sv"+x.id]);
    return <div key={x.id} className={CARD+" space-y-3 p-4 "+(mort?"opacity-60":"")}>
     <div className="flex items-start justify-between gap-2"><div><b className="text-base">{tc(x.n)}</b><div className="flex flex-wrap gap-1 mt-1"><span className="px-2 py-0.5 rounded-full border border-emerald-500 bg-emerald-900/60 text-emerald-200 text-[11px]">Shikigami</span>{x.grau&&<span className="px-2 py-0.5 rounded-full bg-fm-sf2 text-[11px]">{x.grau}</span>}{mort&&<span className="px-2 py-0.5 rounded-full bg-red-800 text-[11px]">Derrotado</span>}</div></div>
      <button className="text-xs text-red-300 min-h-[44px] px-2" onClick={()=>set("shiki",L.filter(y=>y.id!==x.id))}>Dispensar</button></div>
     <div><div className="flex justify-between text-sm mb-1"><b>PV</b><b className="tabular-nums">{x.pv[0]} / {x.pv[1]}</b></div><div className="h-3 rounded-full bg-fm-sf2 overflow-hidden"><div className="h-full transition-all" style={{width:pct+"%",background:pct>50?"#10b981":pct>25?"#f59e0b":"#ef4444"}}/></div></div>
     <div className="flex items-center gap-2"><button aria-label="Diminuir 1 PV" className="w-11 h-11 rounded-xl bg-fm-sf2 hover:bg-fm-lin transition-colors shrink-0" onClick={()=>aplicar(x,-1)}>−</button><input type="number" min="0" aria-label="Valor de dano ou cura" className="min-w-0 flex-1 min-h-[44px] no-spin !px-1 text-center tabular-nums" placeholder="valor" value={fm["sv"+x.id]||""} onChange={e=>setFm({...fm,["sv"+x.id]:e.target.value})}/><button aria-label="Aumentar 1 PV" className="w-11 h-11 rounded-xl bg-fm-sf2 hover:bg-fm-lin transition-colors shrink-0" onClick={()=>aplicar(x,1)}>+</button></div>
     <div className="grid grid-cols-2 gap-2">
      <button className="min-h-[44px] rounded-xl bg-red-700 hover:bg-red-600 text-sm font-semibold transition-colors" onClick={()=>{if(v>0){aplicar(x,-v);setFm({...fm,["sv"+x.id]:""})}}}>Receber dano</button>
      <button className="min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-600 text-sm font-semibold transition-colors" onClick={()=>{if(v>0){aplicar(x,v);setFm({...fm,["sv"+x.id]:""})}}}>Curar</button></div>
     <div className="grid grid-cols-3 gap-2 text-center text-xs"><div className="bg-fm-sf2 rounded-lg p-2"><div className="text-gray-400">CA</div><b className="text-base tabular-nums">{x.ca||"—"}</b></div><div className="bg-fm-sf2 rounded-lg p-2 col-span-2"><div className="text-gray-400">Movimento</div><b className="text-base tabular-nums">{x.mov||"—"}</b></div></div>
     {x.attrs&&<p className="text-[11px] text-gray-400 tabular-nums">{x.attrs}</p>}
     {x.acoes.length>0&&<div className="space-y-2"><b className="text-xs text-gray-400">AÇÕES</b>{x.acoes.map((a,i)=><div key={i} className="bg-fm-sf2 rounded-xl p-3 space-y-1"><div className="flex items-center justify-between gap-2"><span className="text-sm"><b>{a.n}</b> <span className="text-[11px] text-gray-500">{a.tp}</span></span>
       <span className="flex items-center gap-2 shrink-0">{a.atq!=null&&<><span className="text-xs text-gray-300 tabular-nums">{sg(a.atq)}</span><DiceBtn onClick={()=>atacar(tc(x.n)+" · "+a.n,[["Bônus de ataque",a.atq]],a.dano,f.margem)}/></>}
        {a.atq==null&&a.dano&&<><span className="text-xs text-gray-300 tabular-nums">{a.dano}</span><DiceBtn onClick={()=>{const r=rd(a.dano,false);mostrar({nome:tc(x.n)+" · "+a.n,semD20:true,total:r.tot,partes:[],linhas:[r.txt]})}}/></>}
        {a.cura&&<><span className="text-xs text-emerald-300 tabular-nums">+{a.cura}</span><DiceBtn onClick={()=>{const r=rd(a.cura,false);aplicar(x,r.tot);mostrar({nome:tc(x.n)+" · "+a.n+" (cura)",semD20:true,total:r.tot,partes:[],linhas:[r.txt,"PV recuperados pelo shikigami."]})}}/></>}</span></div>
       <details><summary className="cursor-pointer min-h-[28px] flex items-center text-[11px] text-gray-500">Descrição</summary><p className="text-xs text-gray-300 mt-1">{a.tx}</p></details></div>)}</div>}
     {x.per.length>0&&<div><b className="text-xs text-gray-400">PERÍCIAS</b><div className="flex flex-wrap gap-1.5 mt-2">{x.per.map(q=><button key={q.n} className="px-3 min-h-[36px] rounded-full bg-fm-sf2 text-xs hover:bg-fm-lin transition-colors tabular-nums" onClick={()=>rolar(tc(x.n)+" · "+q.n,[[q.n,q.b]])}>{q.n} {sg(q.b)} 🎲</button>)}</div></div>}
     {x.cars.length>0&&<details><summary className="cursor-pointer min-h-[36px] flex items-center text-xs text-gray-400">Características (<span className="tabular-nums">{x.cars.length}</span>)</summary>{x.cars.map((c,i)=><p key={i} className="text-xs text-gray-300 mt-1">• {c}</p>)}</details>}
    </div>})}</div>
  </div>};
 return Shiki(...args);
}
