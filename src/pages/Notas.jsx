import React from 'react';
import {INIT} from '../data/regras.js';
import {UI} from '../components/UI.jsx';

export default function renderNotas(ctx,...args){
 const {f,set,CARD,BTN,setBk,PRI,setF,bk}=ctx;
 const TA="w-full bg-fm-sf2 border border-fm-lin rounded-lg text-sm text-white p-3";
 const Notas=()=><div className="space-y-4">
  <section className={CARD+" p-4 grid sm:grid-cols-2 gap-3"}>
{[["tracos","Traços de Personalidade"],["ideais","Ideais"],["ligacoes","Ligações"],["complicacoes","Complicações"],["dominio","Domínio Inato"]].map(([k,l])=><label key={k} className={"flex flex-col gap-1 text-xs text-gray-400"+(k==="dominio"?" sm:col-span-2":"")}>{l}<textarea className={TA} rows={2} value={f[k]||""} onChange={e=>set(k,e.target.value)}/></label>)}
  </section>
  <label className={CARD+" p-4 flex flex-col gap-1 text-sm"}>Aparência e personalidade<textarea rows="4" className={TA} value={f.aparencia} onChange={e=>set("aparencia",e.target.value)}/></label>
  <label className={CARD+" p-4 flex flex-col gap-1 text-sm"}>Anotações da campanha<textarea rows="8" className={TA} value={f.notas} onChange={e=>set("notas",e.target.value)}/></label>
  <section className={CARD+" p-4 space-y-3"}><b className="text-sm">Backup da ficha</b>
   <div className="grid sm:grid-cols-2 gap-2"><button className={BTN+" min-h-[44px]"} onClick={()=>setBk(JSON.stringify(f))}>Exportar (gera o texto)</button><button className={PRI+" min-h-[44px]"} onClick={()=>{try{setF({...INIT,...JSON.parse(bk)});UI.toast("Ficha importada.")}catch(e){UI.toast("Texto inválido.","erro")}}}>Importar (cole o texto)</button></div>
   <label className="flex flex-col gap-1 text-xs text-gray-400">Texto do backup<textarea rows="4" className={TA+" text-xs"} placeholder="Copie este texto para guardar a ficha ou cole aqui para restaurar." value={bk} onChange={e=>setBk(e.target.value)}/></label></section>
 </div>;
 return Notas(...args);
}
