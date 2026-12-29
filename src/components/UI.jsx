import React,{useState,useEffect} from 'react';
import {novoId} from '../utils/id.js';

export const UI={host:null,fila:[],
 confirm(msg,o={}){return new Promise(res=>this.host?this.host.confirm({msg,res,...o}):res(false))},
 toast(msg,tipo="ok",op){this.host?this.host.toast(msg,tipo,op):this.fila.push([msg,tipo,op])}};
export function Dialogo({p,fim}){const r=React.useRef(null);
 useEffect(()=>{const d=r.current,antes=document.activeElement;d.showModal();d.querySelector("[data-foco]").focus();return()=>{d.close();antes&&antes.focus&&antes.focus()}},[]);
 const b="px-4 min-h-[44px] rounded-lg text-sm font-medium ";
 return <dialog ref={r} aria-labelledby="dlg-msg" onCancel={e=>{e.preventDefault();if(!p.obrig)fim(false)}} className="rounded-2xl border border-fm-lin bg-fm-sf text-gray-100 p-5 max-w-md w-[92vw]">
  <p id="dlg-msg" className="whitespace-pre-line text-sm leading-relaxed">{p.msg}</p>
  <div className="flex flex-wrap justify-end gap-2 mt-5"><button data-foco className={b+"bg-fm-sf2 border border-fm-lin hover:bg-fm-lin"} onClick={()=>fim(false)}>{p.nao||"Cancelar"}</button><button className={b+"bg-fm-acc hover:bg-fm-acc2 text-white"} onClick={()=>fim(true)}>{p.sim||"Confirmar"}</button></div></dialog>}
export function Avisos(){const [ds,setDs]=useState([]),[ts,setTs]=useState([]),timers=React.useRef({});
 useEffect(()=>{UI.host={confirm:p=>setDs(l=>[...l,{...p,id:novoId()}]),toast:(msg,tipo,op={})=>{const id=op.chave||novoId();clearTimeout(timers.current[id]);setTs(l=>[...l.filter(x=>x.id!==id),{id,msg,tipo,rotulo:op.rotulo,acao:op.acao}]);timers.current[id]=setTimeout(()=>setTs(l=>l.filter(x=>x.id!==id)),op.ms||(tipo==="erro"?8000:3500))}};
  UI.fila.splice(0).forEach(a=>UI.toast(...a));return()=>{UI.host=null}},[]);
 const p=ds[0];
 return <>{p&&<Dialogo key={p.id} p={p} fim={v=>{setDs(l=>l.slice(1));p.res(v)}}/>}
  <div aria-live="polite" role="status" className="toasts flex flex-col items-center gap-2 pointer-events-none">{ts.map(t=><div key={t.id} className={"flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm shadow-lg shadow-black/30 "+(t.tipo==="erro"?"bg-[#2a1618] border-[#5c2328] text-red-200":"bg-fm-sf2 border-fm-lin text-gray-100")}><span aria-hidden="true" className={"w-1.5 h-1.5 rounded-full shrink-0 "+(t.tipo==="erro"?"bg-red-400":"bg-fm-acc2")}/>{t.msg}{t.acao&&<button className="pointer-events-auto min-h-[44px] px-3 ml-1 font-semibold text-fm-acc2 underline" onClick={()=>{clearTimeout(timers.current[t.id]);setTs(l=>l.filter(x=>x.id!==t.id));t.acao()}}>{t.rotulo}</button>}</div>)}</div></>}
