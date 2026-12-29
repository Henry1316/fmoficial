import React,{useState,useEffect,useRef} from 'react';
import {ouvirIniciativa} from '../services/fichasService.js';

const CHAVE="fm-iniciativa-recolhida";

export function BarraIniciativa({dados,uid,aberta,onAlternar}){
 const atual=useRef(null);
 const {rodada,turnoAtual,fila}=dados,vez=fila.find(x=>x.k===turnoAtual),minha=!!vez&&vez.k===uid;
 // Mantém quem está na vez visível, rolando só a barra (nunca a página).
 useEffect(()=>{const el=atual.current;if(el&&el.parentNode)el.parentNode.scrollLeft=el.offsetLeft-el.parentNode.clientWidth/2+el.clientWidth/2},[turnoAtual,aberta]);
 return <section aria-label="Iniciativa da mesa" className={"rounded-xl border bg-fm-sf "+(minha?"border-fm-acc":"border-fm-lin")}>
  <button type="button" onClick={onAlternar} aria-expanded={aberta} className="flex w-full min-h-[44px] items-center gap-3 px-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fm-acc2">
   <b className="shrink-0 tabular-nums">Rodada {rodada}</b>
   <span role="status" className="min-w-0 flex-1 truncate">{minha?<b className="text-fm-acc2">Sua vez!</b>:vez?<>Vez de <b>{vez.nome}</b></>:<span className="text-gray-400">Aguardando o primeiro turno</span>}</span>
   <span aria-hidden="true" className="shrink-0 text-gray-400">{aberta?"▴":"▾"}</span>
  </button>
  {aberta&&<ol className="relative flex gap-1.5 overflow-x-auto px-3 pb-2">
   {fila.map(x=>{const on=x.k===turnoAtual;return <li key={x.k} ref={on?atual:null} aria-current={on?"step":undefined} className={"shrink-0 max-w-[12rem] rounded-lg border px-2.5 py-1 text-xs "+(on?"border-fm-acc bg-fm-acc text-white font-bold":"border-fm-lin bg-fm-sf2 "+(x.tipo==="inimigo"?"text-gray-300":"text-white"))+(x.ativo?"":" line-through opacity-50")}>
    <span className="block truncate">{x.nome}{x.k===uid?" (você)":""}</span></li>})}
  </ol>}
 </section>;
}

// Só aparece quando o Mestre tem um combate publicado na campanha.
export default function IniciativaBar({codigo,uid}){
 const [dados,setDados]=useState(null);
 const [aberta,setAberta]=useState(()=>{try{return localStorage.getItem(CHAVE)!=="1"}catch(e){return true}});
 useEffect(()=>{setDados(null);return ouvirIniciativa(codigo,setDados,()=>setDados(null))},[codigo,uid]);
 if(!dados)return null;
 const alternar=()=>{try{localStorage.setItem(CHAVE,aberta?"1":"0")}catch(e){}setAberta(!aberta)};
 return <BarraIniciativa dados={dados} uid={uid} aberta={aberta} onAlternar={alternar}/>;
}
