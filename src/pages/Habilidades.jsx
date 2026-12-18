import React from 'react';
import {tc} from '../utils/calc.js';
import {ExecChip} from '../components/Visual.jsx';
import {DB} from '../data/index.js';

export default function renderHabilidades(ctx,...args){
 const {busca,fe,f,fm,set,setSub,sub,nivel,podeAprenderEnergiaReversa,setFe,setBusca,setFm,BTN,setF}=ctx;
 const Habilidades=()=>{
  const q=busca.toLowerCase(),esp=fe.esp||f.esp,mh=fm.hm==="minhas",pt=fm.pt||"poderes",KIND={hab:"Habilidades",tal:"Talentos",apt:"Aptidões"};
  const tem=(k,n,e)=>f.habs.some(h=>(h.k||"hab")===k&&h.n===n&&(k!=="hab"||h.e===e));
  const flt=a=>a.filter(x=>!q||x.n.toLowerCase().includes(q)||(x.d||"").toLowerCase().includes(q));
  const Tec=(o)=>{const L=[["Execução",o.execucao],["Custo",o.custo],["Alcance",o.alcance],["Gatilho",o.gatilho],["Pré-requisito",o.pre]].filter(x=>x[1]);return L.length>0&&<dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs bg-fm-sf2 rounded-lg p-3">{L.map(([a,b])=><div key={a}><dt className="inline text-gray-500">{a}: </dt><dd className="inline text-gray-200">{b}</dd></div>)}</dl>};
  const Item=(key,o,badge,bloq,idx,bloqueioLabel)=><details key={key} className="group bg-fm-sf border border-fm-lin rounded-xl">
   <summary className="cursor-pointer list-none flex items-center justify-between gap-2 p-3 min-h-[44px]">
    <span className="flex items-center gap-2 min-w-0 flex-wrap"><span className="text-fm-acc2 group-open:rotate-180 transition-transform">▾</span><b>{tc(o.n)}</b><ExecChip v={o.execucao}/></span>
    <span className="flex items-center gap-2 shrink-0">{o.custo&&<span className="text-xs font-bold text-fm-acc2 whitespace-nowrap tabular-nums">{o.custo}</span>}
     {idx==null?<button disabled={tem(o.k,o.n,o.e)||bloq} onClick={ev=>{ev.preventDefault();set("habs",[...f.habs,o])}} className="text-xs px-3 min-h-[36px] rounded-lg bg-fm-acc hover:bg-fm-acc2 text-white transition-colors disabled:bg-fm-sf2 disabled:text-gray-500">{tem(o.k,o.n,o.e)?"Adicionada":bloq?(bloqueioLabel||("Nível "+o.l)):"+ Adicionar"}</button>
      :<button className="text-red-300 text-xs min-h-[36px] px-2" onClick={ev=>{ev.preventDefault();set("habs",f.habs.filter((_,j)=>j!==idx))}}>Remover</button>}</span></summary>
   <div className="px-3 pb-4 space-y-3"><div className="flex flex-wrap gap-1"><span className="px-2 py-0.5 rounded-full bg-fm-sf2 text-[11px]">{badge}</span></div>{Tec(o)}<p className="text-sm text-gray-300 leading-relaxed">{o.d}</p></div></details>;
  const bd=o=>o.k==="hab"?(o.b?"Base":"Poder de Classe")+(o.l>1?" · Nível "+o.l:"")+" · "+o.e:(o.k==="tal"?"Talento · ":"Aptidão · ")+o.e;
  const tabBtn=(k,n)=><button key={k} onClick={()=>setSub(k)} className={"flex-1 min-h-[44px] rounded-full text-sm font-semibold transition-colors "+(sub===k?"bg-fm-acc text-white":"text-gray-300 hover:bg-fm-sf2")}>{n}</button>;
  const Chip=(on,t,fn)=><button key={t} onClick={fn} className={"px-3 min-h-[36px] rounded-full text-xs transition-colors "+(on?"bg-fm-acc text-white":"bg-fm-sf2 text-gray-300 hover:bg-fm-lin")}>{t}</button>;
  const HABS=(DB.HAB[esp]||[]).map(x=>({...x,k:"hab",e:esp}));
  let lista=[];
  if(!mh){
   if(sub==="base")lista=flt(HABS.filter(x=>x.b)).map((x,i)=>Item("b"+i,x,bd(x),x.l>nivel));
   else if(sub==="poderes"){
    if(pt==="poderes")lista=flt(HABS.filter(x=>!x.b&&(!fm.lv||x.l===fm.lv))).map((x,i)=>Item("p"+i,x,bd(x),x.l>nivel));
    else if(pt==="tal")lista=flt(DB.TAL.filter(t=>!fm.tc||t.c===fm.tc)).map((t,i)=>Item("t"+i,{k:"tal",e:t.c,l:0,n:t.n,d:t.d},bd({k:"tal",e:t.c}),false));
    else lista=flt(DB.APT.filter(t=>!fm.ac||t.c===fm.ac)).map((t,i)=>{const reqEnergia=t.n==="ENERGIA REVERSA"&&!podeAprenderEnergiaReversa;return Item("a"+i,{k:"apt",e:t.c,l:0,n:t.n,d:t.d,pre:t.pre||""},bd({k:"apt",e:t.c}),reqEnergia,undefined,"Requisitos pendentes")});
   }
  }else{
   const L=f.habs.map((h,i)=>({...h,k:h.k||"hab",i}));
   const sel=sub==="base"?L.filter(h=>h.k==="hab"&&h.b):pt==="poderes"?L.filter(h=>h.k==="hab"&&!h.b):L.filter(h=>h.k===pt);
   lista=sel.map(h=>Item("m"+h.i,h,h.l===0&&h.e==="Própria"?"Própria":bd(h),false,h.i));
  }
  const levels=[...new Set(HABS.filter(x=>!x.b).map(h=>h.l))].sort((a,b)=>a-b);
  if(sub==="feiticos")return <div className="space-y-4"><div className="flex gap-1 p-1 bg-fm-sf border border-fm-lin rounded-full">{tabBtn("base","Habilidades de Base")}{tabBtn("poderes","Poderes de Classe")}</div></div>;
  return <div className="space-y-4">
   <div className="flex gap-1 p-1 bg-fm-sf border border-fm-lin rounded-full">{tabBtn("base","Habilidades de Base")}{tabBtn("poderes","Poderes de Classe")}</div>
   <div className="flex flex-wrap gap-3 items-end">
    {(sub==="base"||pt==="poderes")&&<label className="flex flex-col gap-1 text-xs text-gray-400 flex-1 min-w-[10rem]">Especialização<select className="w-full min-h-[44px]" value={esp} onChange={e=>setFe({...fe,esp:e.target.value})}>{Object.keys(DB.HAB).map(k=><option key={k}>{k}</option>)}</select></label>}
    <label className="flex flex-col gap-1 text-xs text-gray-400 flex-[2] min-w-[10rem]">Buscar<input className="w-full min-h-[44px] text-base" placeholder="Buscar por nome ou texto..." value={busca} onChange={e=>setBusca(e.target.value)}/></label>
    <div className="flex gap-1.5">{Chip(!mh,"Compêndio",()=>setFm({...fm,hm:"todas"}))}{Chip(mh,"Minhas ("+f.habs.length+")",()=>setFm({...fm,hm:"minhas"}))}</div>
   </div>
   {sub==="poderes"&&<div className="flex flex-wrap gap-1.5">{[["poderes","Poderes"],["tal","Talentos"],["apt","Aptidões"]].map(([k,n])=>Chip(pt===k,n,()=>setFm({...fm,pt:k})))}</div>}
   {sub==="poderes"&&!mh&&pt==="poderes"&&<div className="flex flex-wrap gap-1.5">{[0,...levels].map(n=>Chip((fm.lv||0)===n,n===0?"Todos":"Nív. "+n,()=>setFm({...fm,lv:n})))}</div>}
   {sub==="poderes"&&!mh&&pt==="tal"&&<div className="flex gap-1.5">{["","Geral","Origem"].map(c=>Chip((fm.tc||"")===c,c||"Todos",()=>setFm({...fm,tc:c})))}</div>}
   {sub==="poderes"&&!mh&&pt==="apt"&&<div className="flex flex-wrap gap-1.5">{["","Aura","Controle e Leitura","Domínio","Barreira","Energia Reversa","Especiais","Adicionais"].map(c=>Chip((fm.ac||"")===c,c||"Todas",()=>setFm({...fm,ac:c})))}</div>}
   <p className="text-xs text-gray-500"><span className="tabular-nums">{lista.length}</span> item(ns). Os chips coloridos mostram como a habilidade é executada. Toque para ver custo, alcance, gatilho e o efeito. Habilidades só podem ser adicionadas até o seu nível.</p>
   <div className="grid md:grid-cols-2 gap-2 items-start">{lista}</div>
   {mh&&sub==="poderes"&&pt==="poderes"&&<div className="grid sm:grid-cols-[1fr_2fr_auto] gap-3 items-end"><label className="flex flex-col gap-1 text-xs text-gray-400">Habilidade própria<input className="w-full min-h-[44px]" placeholder="Nome" value={f.custom.n} onChange={e=>set("custom",{...f.custom,n:e.target.value})}/></label><label className="flex flex-col gap-1 text-xs text-gray-400">Efeito<input className="w-full min-h-[44px]" placeholder="Efeito" value={f.custom.d} onChange={e=>set("custom",{...f.custom,d:e.target.value})}/></label><button className={BTN+" min-h-[44px]"} onClick={()=>{if(f.custom.n.trim())setF(p=>({...p,habs:[...p.habs,{k:"hab",e:"Própria",l:0,n:p.custom.n,d:p.custom.d}],custom:{n:"",d:""}}))}}>Adicionar própria</button></div>}
  </div>};
 return Habilidades(...args);
}
