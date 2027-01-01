import React,{useState,useEffect} from 'react';
import {criarReacaoPendente,ouvirReacoesPendentes,responderReacao,removerReacaoPendente} from '../services/fichasService.js';
import {fbMsg} from '../lib/firebase.js';
import {UI} from './UI.jsx';
import {BTN,BTN_PRIMARIO,TITULO} from './estilo.js';

const ROTULO={pendente:"Pendente",respondida:"Respondida",cancelada:"Cancelada",aplicada:"Aplicada"};
const ESCOLHA={interceptador:"Interceptador",protetor:"Protetor",propria:"Reação própria/Feitiço",tr:"Rolou TR",direto:"Recebeu direto",manual:"Resolver com o Mestre",mestre:"Resolvida pelo Mestre"};
const INPUT="min-h-[40px] w-full !bg-[#0b0b0c] border !border-[#27272a] rounded-[2px] px-2 text-sm";
const LB="flex flex-col gap-1 text-xs text-[#9b968e]";
const VAZIO={atacante:"",nomeAtaque:"",tipo:"ataque",periciaTR:"Reflexos",acertoOuCD:"",dano:"",esconderValores:false};

export const resumoResposta=p=>!p?"":[ESCOLHA[p.escolha]||p.escolha,p.reacao&&p.reacao!==p.escolha&&ESCOLHA[p.reacao],
 p.totalTR!=null&&"TR "+p.totalTR+(p.passou===true?" (sucesso)":p.passou===false?" (falha)":""),p.reducao!=null&&"redução "+p.reducao,
 p.gasto>0&&"gastou "+p.gasto,p.danoFinal!=null&&"dano "+p.danoFinal,p.pvRestante!=null&&"PV "+p.pvRestante,p.nota].filter(Boolean).join(" · ");

export default function ReacaoMestre({codigo,jogadores,inimigos}){
 const [lista,setLista]=useState([]),[erro,setErro]=useState(""),[alvos,setAlvos]=useState([]),[d,setD]=useState(VAZIO),[enviando,setEnviando]=useState(false);
 useEffect(()=>ouvirReacoesPendentes(codigo,l=>{setLista(l);setErro("")},{aoFalhar:e=>setErro(fbMsg(e))}),[codigo]);
 // Só quem tem conta na campanha recebe o popup.
 const online=jogadores.filter(j=>j.uid),marcados=online.filter(j=>alvos.includes(j.uid));
 const campo=k=>({value:d[k],onChange:e=>setD({...d,[k]:e.target.value})});
 const n=v=>v===""||!Number.isFinite(Number(v))?null:Math.trunc(Number(v));
 const falha=e=>UI.toast("Reação: "+fbMsg(e),"erro");
 const enviar=async()=>{setEnviando(true);
  try{for(const j of marcados)await criarReacaoPendente(codigo,{...d,atacante:d.atacante.trim()||"Inimigo",nomeAtaque:d.nomeAtaque.trim()||"Ataque",acertoOuCD:n(d.acertoOuCD),dano:n(d.dano),alvoUid:j.uid,alvoNome:j.f.nome||"Jogador"});
   UI.toast("Reação enviada.");setD({...d,nomeAtaque:"",acertoOuCD:"",dano:""})}
  catch(e){falha(e)}
  setEnviando(false)};
 const pendentes=lista.filter(r=>r.status==="pendente").length;
 return <details className="rounded-[2px] border border-[#27272a] bg-[#121214] p-4 text-[#f2efe9]">
  <summary className={"cursor-pointer min-h-[36px] text-xl font-bold "+TITULO}>Enviar reação pro jogador{pendentes>0&&<span className="ml-2 text-sm text-[#b91c1c]">{pendentes} pendente(s)</span>}</summary>
  <div className="mt-3 space-y-3">
   <div role="group" aria-label="Alvos" className="flex flex-wrap gap-1.5">
    {online.map(j=>{const on=alvos.includes(j.uid);return <button key={j.uid} type="button" aria-pressed={on} onClick={()=>setAlvos(on?alvos.filter(x=>x!==j.uid):[...alvos,j.uid])} className={"min-h-[40px] px-3 rounded-[2px] border text-sm font-semibold "+(on?"border-[#b91c1c] bg-[#b91c1c]":"border-[#27272a] bg-[#0b0b0c] text-[#9b968e]")}>{j.f.nome||"Jogador"}</button>})}
    {online.length>1&&<button type="button" className={"min-h-[40px] "+BTN} onClick={()=>setAlvos(marcados.length===online.length?[]:online.map(j=>j.uid))}>Área: todos</button>}
    {!online.length&&<p className="text-sm text-[#9b968e]">Nenhum jogador com conta entrou na campanha ainda.</p>}
   </div>
   <div className="grid gap-2 sm:grid-cols-2">
    <label className={LB}>Atacante<input className={INPUT} list="reacao-atacantes" maxLength={60} {...campo("atacante")}/></label>
    <datalist id="reacao-atacantes">{inimigos.map(m=><option key={m.id} value={m.nome}/>)}</datalist>
    <label className={LB}>Ataque / efeito<input className={INPUT} maxLength={120} {...campo("nomeAtaque")}/></label>
    <label className={LB}>Tipo<select className={INPUT} {...campo("tipo")}><option value="ataque">Ataque</option><option value="tr">Teste de Resistência</option></select></label>
    {d.tipo==="tr"&&<label className={LB}>Perícia do TR<select className={INPUT} {...campo("periciaTR")}><option>Reflexos</option><option>Fortitude</option><option>Vontade</option></select></label>}
    <label className={LB}>{d.tipo==="tr"?"CD (opcional)":"Acerto (opcional)"}<input type="number" className={INPUT} {...campo("acertoOuCD")}/></label>
    <label className={LB}>Dano base (opcional)<input type="number" min="0" className={INPUT} {...campo("dano")}/></label>
   </div>
   <label className="flex min-h-[40px] items-center gap-2 text-sm"><input type="checkbox" checked={d.esconderValores} onChange={e=>setD({...d,esconderValores:e.target.checked})}/>Esconder valores pro jogador</label>
   <button type="button" className={"min-h-[44px] w-full disabled:opacity-40 "+BTN_PRIMARIO} disabled={!marcados.length||enviando} onClick={enviar}>{enviando?"Enviando…":"Enviar"+(marcados.length>1?" para "+marcados.length:"")}</button>
   {erro&&<p role="alert" className="text-sm text-red-300">{erro}</p>}
   <ul className="space-y-2">{[...lista].reverse().map(r=><li key={r.id} className="rounded-[2px] border border-[#27272a] bg-[#0b0b0c] p-3 text-sm space-y-2">
    <div className="flex items-start justify-between gap-2"><span className="min-w-0 break-words"><b>{r.alvoNome}</b> · {r.atacante}: {r.nomeAtaque}
      <span className="block text-xs text-[#9b968e]">{r.tipo==="tr"?"TR "+r.periciaTR:"Ataque"}{r.acertoOuCD!=null&&" · "+(r.tipo==="tr"?"CD ":"acerto ")+r.acertoOuCD}{r.dano!=null&&" · dano "+r.dano}{r.esconderValores&&" · oculto"}</span></span>
     <span className={"shrink-0 text-xs font-semibold "+(r.status==="pendente"?"text-amber-300":"text-emerald-300")}>{ROTULO[r.status]}</span></div>
    {r.resposta&&<p className="text-xs">{resumoResposta(r.resposta)}</p>}
    <div className="flex flex-wrap gap-2">
     {r.status==="pendente"&&<><button type="button" className={"min-h-[36px] "+BTN} onClick={()=>responderReacao(codigo,r.id,{escolha:"mestre"}).catch(falha)}>Resolver agora</button>
      <button type="button" className={"min-h-[36px] "+BTN} onClick={()=>removerReacaoPendente(codigo,r.id).catch(falha)}>Cancelar</button></>}
     {r.status==="respondida"&&<button type="button" className={"min-h-[36px] "+BTN} onClick={()=>responderReacao(codigo,r.id,r.resposta,"aplicada").catch(falha)}>Marcar aplicada</button>}
     {r.status!=="pendente"&&<button type="button" className={"min-h-[36px] "+BTN} onClick={()=>removerReacaoPendente(codigo,r.id).catch(falha)}>Limpar</button>}
    </div></li>)}</ul>
  </div>
 </details>;
}
