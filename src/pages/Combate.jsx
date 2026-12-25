import React from 'react';
import {VIDA,ATTRS,TRS} from '../data/regras.js';
import {num,sg} from '../utils/calc.js';
import {novoId} from '../utils/id.js';
import {DB} from '../data/index.js';

export default function renderCombate(ctx,...args){
 const {f,nivel,M,meio,B,atacar,rd,mostrar,fm,set,CARD,DiceBtn,setFm,hist,PRI,setF,BTN,rolar,setNa,na,setTab,bonusGrau,partesBase}=ctx;
 const Combate=()=>{
  const ac=f.acoes||{},dvTam=(VIDA[f.esp]||[0,10])[1],dvRest=Math.max(0,nivel-f.dv),metade=(a)=>[Math.min(a[1],a[0]+Math.ceil(a[1]/2)),a[1]];
  const BONG={Quarto:1,Terceiro:2,Segundo:3,Primeiro:4,Especial:5};
  const temManual=(v)=>v!==""&&v!==undefined&&v!==null;
  const infoCustom=(a)=>{const attr=a.attr||({mel:"FOR",dist:"DES",amal:f.chave}[a.tipo]||"FOR"),tr=a.tr!==false,o=num(a.out),hm=temManual(a.acertoManual);
   const pb=hm?[["Acerto manual",num(a.acertoManual)]]:[["Mod. "+attr,M(attr)],["½ Nível",meio],...(tr?[["Treinamento",B]]:[]),...(o?[["Bônus de acerto",o]]:[])],dm=a.somar!==false&&a.tipo!=="amal"?M(attr):0,dd=(a.dano||"").trim();
   return{id:a.id,src:"custom",nome:a.n,attr,pb,bonus:pb.reduce((t,x)=>t+x[1],0),dano:dd?dd+(dm?(dm>0?"+":"")+dm:""):"",margem:num(a.margem)||f.margem||20,sub:({mel:"Corpo a corpo",dist:"À distância",amal:"Amaldiçoado"}[a.tipo]||"")+" · "+attr+(hm?" · manual":""),raw:a}};
  const infoArma=(it)=>{const dist=/dist|arremesso/i.test((it.s||"")+(it.c||"")),attr=dist?"DES":(/fineza/i.test(it.p||"")&&M("DES")>M("FOR")?"DES":"FOR"),bn=BONG[it.grau]||0,tr=it.tr!==false,ob=num(it.bonusAcerto),hm=temManual(it.acertoManual);
   const pb=hm?[["Acerto manual",num(it.acertoManual)]]:[["Mod. "+attr,M(attr)],["½ Nível",meio],...(tr?[["Treinamento",B]]:[]),...(ob?[["Bônus de acerto",ob]]:[])],dn=(it.dano||"").split("/")[0].replace(/\s*(Ct|Im|Pf)\s*$/,""),mod=M(attr)+bn;
   return{id:it.id,src:"arma",nome:it.n,attr,pb,bonus:pb.reduce((t,x)=>t+x[1],0),dano:/\d+d\d+/.test(dn)?dn+(mod>=0?"+":"")+mod:"",margem:(it.crit&&it.crit!=="-"?num(it.crit):(f.margem||20))-((it.encs||[]).includes("Certeira")?1:0),sub:(it.s||"Arma")+(it.grau?" · "+it.grau+" grau":"")+" · "+attr+(hm?" · manual":""),extra:bn?["Bônus de arma: +"+bn+" de dano"]:[],raw:it}};
  const lista=[...f.itens.filter(i=>i.t==="arma"&&i.eq).map(infoArma),...f.ataques.map(infoCustom)];
  const testar=(x)=>atacar(x.nome,x.pb,x.dano,x.margem,x.extra);
  const soDano=(x,cr)=>{const r=rd(x.dano,cr);mostrar({nome:"Dano — "+x.nome+(cr?" (crítico)":""),semD20:true,total:r.tot,partes:[],linhas:[r.txt]})};
  const livre=()=>{let ex=(fm.rl||"").trim().toLowerCase().replace(/(^|[^\d])d(\d+)/g,"$11d$2");if(!ex)return;const r=rd(ex,false);mostrar({nome:"Rolagem livre: "+ex,semD20:true,total:r.tot,partes:[],linhas:[r.txt]})};
  const upA=(id,pt)=>set("ataques",f.ataques.map(a=>a.id===id?{...a,...pt}:a));
  const upI=(id,pt)=>set("itens",f.itens.map(i=>i.id===id?{...i,...pt}:i));
  const Campo=(a,set2)=><div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-gray-400">
   <label className="flex flex-col gap-1">Tipo<select className="w-full" value={a.tipo} onChange={e=>set2({tipo:e.target.value,attr:""})}><option value="mel">Corpo a corpo</option><option value="dist">À distância</option><option value="amal">Amaldiçoado</option></select></label>
   <label className="flex flex-col gap-1">Atributo<select className="w-full" value={a.attr||({mel:"FOR",dist:"DES",amal:f.chave}[a.tipo])} onChange={e=>set2({attr:e.target.value})}>{ATTRS.map(([k])=><option key={k}>{k}</option>)}</select></label>
   <label className="flex flex-col gap-1">Dano<input className="w-full tabular-nums" placeholder="1d8" value={a.dano||""} onChange={e=>set2({dano:e.target.value})}/></label>
   <label className="flex flex-col gap-1">Bônus de acerto<input type="number" className="w-full tabular-nums" value={a.out||0} onChange={e=>set2({out:e.target.value})}/></label>
   <label className="flex flex-col gap-1">Acerto manual (opcional)<input type="number" className="w-full tabular-nums" placeholder="Automático" value={a.acertoManual??""} onChange={e=>set2({acertoManual:e.target.value})}/></label>
   <label className="flex flex-col gap-1">Crítico a partir de<input type="number" className="w-full tabular-nums" value={a.margem||20} onChange={e=>set2({margem:e.target.value})}/></label>
   <div className="flex flex-wrap items-center gap-x-4 gap-y-2 col-span-2 sm:col-span-3">
    <label className="flex items-center gap-2 min-h-[28px]"><input type="checkbox" style={{minWidth:"auto"}} checked={a.tr!==false} onChange={e=>set2({tr:e.target.checked})}/>Treinado</label>
    <label className="flex items-center gap-2 min-h-[28px]"><input type="checkbox" style={{minWidth:"auto"}} checked={a.somar!==false} onChange={e=>set2({somar:e.target.checked})}/>+ mod. no dano</label>
   </div></div>;
  const Card=(x)=><div key={x.src+x.id} className={CARD+" space-y-3 p-4"}>
   <div className="flex items-start justify-between gap-2"><div className="min-w-0"><b className="text-base">{x.nome}</b><div className="text-[11px] text-gray-500">{x.sub}</div></div><span className="shrink-0 text-[11px] px-2 py-0.5 rounded-full bg-fm-sf2 text-gray-300">{x.src==="arma"?"Arma equipada":"Ataque"}</span></div>
   <div className="grid grid-cols-3 gap-2 text-center">
    <div className="bg-fm-sf2 rounded-xl py-2 flex flex-col items-center gap-1"><div className="text-[11px] text-gray-400">TESTE</div><div className="font-bold text-xl tabular-nums">{sg(x.bonus)}</div><DiceBtn onClick={()=>testar(x)}/></div>
    <div className="bg-fm-sf2 rounded-xl py-2 flex flex-col items-center gap-1"><div className="text-[11px] text-gray-400">DANO</div><div className="font-bold text-sm min-h-[1.75rem] leading-7 tabular-nums">{x.dano||"—"}</div>{x.dano&&<DiceBtn onClick={()=>soDano(x,false)}/>}</div>
    <div className="bg-fm-sf2 rounded-xl py-2 flex flex-col items-center gap-1"><div className="text-[11px] text-gray-400">CRÍTICO <span className="tabular-nums">{x.margem<20?x.margem+"+":"20"}</span></div><div className="font-bold text-sm min-h-[1.75rem] leading-7">{x.dano?"dados ×2":"—"}</div>{x.dano&&<DiceBtn onClick={()=>soDano(x,true)}/>}</div>
   </div>
   {x.src==="custom"?<details><summary className="cursor-pointer min-h-[44px] flex items-center text-xs text-gray-400">Editar ataque</summary><div className="mt-1 space-y-3"><label className="flex flex-col gap-1 text-xs text-gray-400">Nome<input className="w-full" value={x.raw.n} onChange={e=>upA(x.id,{n:e.target.value})}/></label>{Campo(x.raw,pt=>upA(x.id,pt))}<button className="min-h-[44px] text-red-300 text-xs" onClick={()=>set("ataques",f.ataques.filter(a=>a.id!==x.id))}>Remover ataque</button></div></details>
    :<details><summary className="cursor-pointer min-h-[44px] flex items-center text-xs text-gray-400">Ajustar acerto</summary><div className="mt-1 space-y-2"><div className="grid grid-cols-2 gap-3 text-xs text-gray-400"><label className="flex flex-col gap-1">Bônus de acerto<input type="number" className="w-full tabular-nums" value={x.raw.bonusAcerto||0} onChange={e=>upI(x.id,{bonusAcerto:e.target.value})}/></label><label className="flex flex-col gap-1">Acerto manual (opcional)<input type="number" className="w-full tabular-nums" placeholder="Automático" value={x.raw.acertoManual??""} onChange={e=>upI(x.id,{acertoManual:e.target.value})}/></label></div><p className="text-[11px] text-gray-500">Se preencher Acerto manual, ele substitui o cálculo automático. Grau, encantamentos e equipar ficam no Inventário.</p></div></details>}
  </div>;
  return <div className="space-y-4">
   <section className="flex items-center gap-2">
    <input className="flex-1 min-h-[44px] text-base tabular-nums" placeholder="Rolar dados (ex.: d20+5, 2d6+3)" value={fm.rl||""} onChange={e=>setFm({...fm,rl:e.target.value})} onKeyDown={e=>{if(e.key==="Enter")livre()}}/>
    <button title="Rolar" aria-label="Rolar dados" onClick={livre} className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-fm-acc hover:bg-fm-acc2 text-white transition-colors"><svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 2l-4 9h8zM3 7l5 4M21 7l-5 4M8 11l4 11 4-11M3 17l5-6M21 17l-5-6"/></svg></button>
   </section>
   {hist.length>0&&<div className="flex gap-1.5 overflow-x-auto text-xs pb-1">{hist.slice(0,5).map((h,i)=><span key={i} className="shrink-0 px-3 py-1 rounded-full bg-fm-sf2 text-gray-300">{h.nome.replace(/^(Ataque|Dano —|Feitiço:|Técnica:)\s*/,"").slice(0,18)}: <b className={"tabular-nums "+(h.dado===20?"text-emerald-400":h.dado===1?"text-red-400":"text-white")}>{h.total}</b></span>)}</div>}
   <section className={CARD+" space-y-3 p-4"}>
    <div className="flex items-center justify-between gap-2"><b>Rodada <span className="tabular-nums">{f.rodada}</span></b>
     <span className="flex items-center gap-2 text-xs text-gray-400">Iniciativa <b className="text-white text-base tabular-nums">{sg(M("DES")+num(f.iniOutros))}</b><DiceBtn onClick={()=>rolar("Iniciativa",[["Mod. DES",M("DES")],...(num(f.iniOutros)?[["Outros",num(f.iniOutros)]]:[])])}/></span></div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{[["comum","Comum"],["bonus","Bônus"],["mov","Movimento"],["reacao","Reação"]].map(([k,n])=><button key={k} aria-pressed={!!ac[k]} onClick={()=>set("acoes",{...ac,[k]:!ac[k]})} className={"min-h-[44px] px-2 rounded-xl text-sm font-semibold transition-colors "+(ac[k]?"bg-fm-sf2 text-gray-500 line-through":"bg-emerald-700 hover:bg-emerald-600 text-white")}>{n}</button>)}</div>
    <div className="grid grid-cols-2 gap-2">
     <button className={PRI+" min-h-[44px] font-semibold"} onClick={()=>setF(p=>({...p,rodada:p.rodada+1,acoes:{}}))}>Novo turno</button>
     <button className={BTN+" min-h-[44px]"} title="Volta para a rodada 1 e libera todas as ações" onClick={()=>setF(p=>({...p,rodada:1,acoes:{}}))}>Zerar rodadas</button>
    </div>
   </section>
   <div className="flex items-center justify-between gap-2"><h2 className="font-bold">Ataques</h2><button className={BTN+" min-h-[44px]"} onClick={()=>setNa(na?null:{n:"",tipo:"mel",dano:"1d8",somar:true,tr:true,out:0,margem:20})}>{na?"Cancelar":"Novo Ataque"}</button></div>
   {na&&<section className={CARD+" space-y-3 p-4"}>
    <label className="flex flex-col gap-1 text-xs text-gray-400">Nome do ataque<input className="w-full min-h-[44px] text-base" placeholder="Ex.: Soco, Disparo..." value={na.n} onChange={e=>setNa({...na,n:e.target.value})}/></label>
    {Campo(na,pt=>setNa({...na,...pt}))}
    <button className={PRI+" min-h-[44px] w-full sm:w-auto font-semibold"} onClick={()=>{if(!na.n.trim())return;set("ataques",[...f.ataques,{...na,id:novoId()}]);setNa(null)}}>Criar ataque</button>
   </section>}
   {lista.length===0&&<div className="text-center py-8 text-gray-400"><p className="font-semibold text-white">Você ainda não possui ataques</p><p className="text-sm mt-1">Equipe uma arma no Inventário (ela aparece aqui sozinha) ou crie um Novo Ataque.</p><button className={BTN+" mt-3 min-h-[44px]"} onClick={()=>setTab("inv")}>Ir ao Inventário</button></div>}
   <div className="grid md:grid-cols-2 gap-3 items-start">{lista.map(Card)}</div>
   <section className={CARD+" p-4"}>
    <b className="text-sm">Testes de Resistência</b>
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-3">{TRS.map(([n,a])=>{const g=f.graus["TR:"+n]||0,o=num(f.outros["TR:"+n]);return <div key={n} className="bg-fm-sf2 rounded-xl py-2 flex flex-col items-center gap-1"><div className="text-[11px] text-gray-400">{n.toUpperCase()}</div><div className="font-bold text-lg tabular-nums">{sg(M(a)+meio+bonusGrau(g)+o)}</div><DiceBtn onClick={()=>rolar("TR "+n,partesBase(a,g,o))}/></div>})}</div>
   </section>
   <details className={CARD+" p-4"}><summary className="cursor-pointer min-h-[28px] font-semibold text-sm">Condições {f.cond.length>0&&<span className="text-red-300 tabular-nums">({f.cond.length} ativa{f.cond.length>1?"s":""})</span>}</summary>
    <div className="flex flex-wrap gap-1.5 my-3">{DB.CON.map(c=>{const on=f.cond.includes(c.n);return <button key={c.n} title={c.d} aria-pressed={on} onClick={()=>set("cond",on?f.cond.filter(x=>x!==c.n):[...f.cond,c.n])} className={"min-h-[36px] px-3 rounded-full text-xs transition-colors "+(on?"bg-red-700 text-white":"bg-fm-sf2 text-gray-300 hover:bg-fm-lin")}>{c.n} <span className="opacity-60">({c.g})</span></button>})}</div>
    {DB.CON.filter(c=>f.cond.includes(c.n)).map(c=><p key={c.n} className="text-xs text-gray-300 mb-1"><b>{c.n}.</b> {c.d}</p>)}
   </details>
   <details className={CARD+" p-4"}><summary className="cursor-pointer min-h-[28px] font-semibold text-sm">Descansos e dados de vida</summary>
    <div className="space-y-3 mt-3">
     <div className="grid sm:grid-cols-2 gap-2">
      <button className={BTN+" min-h-[44px]"} onClick={()=>setF(p=>({...p,pe:metade(p.pe),est:metade(p.est),acoes:{}}))}>Descanso curto (½ PE e Estamina)</button>
      <button className={BTN+" min-h-[44px]"} onClick={()=>setF(p=>{const rec=Math.floor((p.perdaAlma||0)/2),mx=p.pv[1]+rec;return {...p,pv:[mx,mx],alma:Math.min(mx,(p.alma??p.pv[1])+rec),perdaAlma:(p.perdaAlma||0)-rec,pe:[p.pe[1],p.pe[1]],est:[p.est[1],p.est[1]],dv:0,acoes:{},rodada:1,morte:{s:0,f:0},pvt:0,pet:0,exaust:Math.max(0,(p.exaust||0)-1)}})}>Descanso longo (recupera tudo)</button>
     </div>
     <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm text-gray-400 tabular-nums">Dados de vida: {dvRest}/{nivel} (d{dvTam})</span>
      <button className={PRI+" min-h-[44px] w-full sm:w-auto"} disabled={dvRest<=0} onClick={()=>{const r=1+Math.floor(Math.random()*dvTam),c=M("CON"),h=Math.max(0,r+c);setF(p=>({...p,dv:p.dv+1,pv:[Math.min(p.pv[1],p.pv[0]+h),p.pv[1]]}));mostrar({nome:"Dado de vida (cura)",semD20:true,total:h,partes:[],linhas:["d"+dvTam+" ["+r+"] "+sg(c)+" (mod. CON)"]})}}>Gastar dado de vida</button>
     </div>
    </div>
   </details>
   <p className="text-[11px] text-gray-500">Crítico: 20 natural sempre acerta e rola os dados de dano duas vezes. 1 natural é desastre: sempre erra.</p>
  </div>};
 return Combate(...args);
}
