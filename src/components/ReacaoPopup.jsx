import React,{useState,useEffect,useRef} from 'react';
import {ouvirReacoesPendentes,responderReacao} from '../services/fichasService.js';
import {fbMsg} from '../lib/firebase.js';
import {UI} from './UI.jsx';
import {TRS} from '../data/regras.js';
import {num,sg} from '../utils/calc.js';
import {estilosAtivos,valoresEstilo} from '../utils/bonus.js';

const B1="min-h-[44px] w-full rounded-xl border border-[#262b36] px-3 py-2 text-sm font-semibold hover:border-[#6366f1] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]";
const B2=B1+" !border-[#6366f1] bg-[#6366f1] text-white";
const IN="min-h-[44px] w-24 rounded-lg border !border-[#262b36] !bg-[#0f1117] text-center text-base tabular-nums";

export default function ReacaoPopup(props){
 const {codigo,uid}=props;
 const [lista,setLista]=useState([]),[ativa,setAtiva]=useState(null);
 const vistas=useRef(new Set());
 useEffect(()=>ouvirReacoesPendentes(codigo,setLista,{alvoUid:uid,aoFalhar:e=>console.warn("[Reação]",e)}),[codigo,uid]);
 // Uma por vez, da mais antiga para a mais nova. A ativa fica na tela mesmo depois de respondida.
 useEffect(()=>{if(ativa)return;const p=lista.find(r=>r.alvoUid===uid&&r.status==="pendente"&&!vistas.current.has(r.id));if(p)setAtiva(p)},[lista,ativa,uid]);
 if(!ativa)return null;
 const fila=lista.filter(r=>r.status==="pendente"&&r.id!==ativa.id).length;
 return <Janela key={ativa.id} {...props} r={ativa} viva={lista.find(x=>x.id===ativa.id)} fila={fila} fechar={()=>{vistas.current.add(ativa.id);setAtiva(null)}}/>;
}

export function Janela({codigo,r,viva,fila,fechar,f,bn,nivel,M,setF,rolar,partesBase,modo,setModo}){
 const [etapa,setEtapa]=useState("escolha"),[reacao,setReacao]=useState(null),[tr,setTr]=useState(null),[propria,setPropria]=useState(false),[gasto,setGasto]=useState("");
 const [passouManual,setPassou]=useState(false),[meia,setMeia]=useState(true),[usarRed,setUsarRed]=useState(true),[manual,setManual]=useState(null),[aplicado,setAplicado]=useState(null);
 const enviado=useRef(false),caixa=useRef(null);
 useEffect(()=>{caixa.current?.focus()},[]);
 // O Mestre resolveu ou cancelou antes de o jogador responder.
 useEffect(()=>{if(!enviado.current&&(!viva||viva.status!=="pendente")){UI.toast("O Mestre encerrou essa reação.");fechar()}},[viva]);

 const ehTR=r.tipo==="tr",oculto=r.esconderValores,revelado=etapa==="final";
 const estilos=estilosAtivos(f,nivel),livre=!f.acoes?.reacao;
 const usaEst=f.esp==="Restringido",rec=usaEst?"est":"pe",nomeRec=usaEst?"Estamina":"PE";
 const recAtual=Math.max(0,Math.min(f[rec]?.[0]||0,usaEst?bn.estMax:bn.peMax));
 const interDados=valoresEstilo(nivel).interceptador.dados,interMod=Math.max(M("FOR"),M("DES"),M("SAB"));
 const cdVisivel=ehTR&&!oculto&&r.acertoOuCD!=null;
 const passou=!tr?false:cdVisivel?tr.total>=r.acertoOuCD:passouManual;
 const errou=!ehTR&&r.acertoOuCD!=null&&r.acertoOuCD<bn.defesa;
 let calc=r.dano;
 if(calc!=null){
  if(errou)calc=0;
  if(ehTR&&passou&&meia)calc=Math.floor(calc/2);
  if(reacao?.reducao!=null&&usarRed)calc=Math.max(0,calc-reacao.reducao);
 }
 const danoFinal=manual!=null?(manual===""?null:Math.max(0,num(manual))):calc;

 const resposta=(escolha,extra={})=>({escolha,reacao:reacao?.tipo??null,reducao:reacao?.reducao??null,gasto:reacao?.gasto??0,
  totalTR:tr?.total??null,passou:tr&&(cdVisivel||passouManual)?passou:null,...extra});
 const enviar=(dados,status)=>{enviado.current=true;if(!viva)return; return responderReacao(codigo,r.id,dados,status).catch(e=>UI.toast("Resposta não enviada ao Mestre: "+fbMsg(e),"erro"))};

 // Marca a Reação na ficha (campo que já existe) e desconta o recurso, se houver.
 const usar=(tipo,extra={},custo=0)=>{
  setF(p=>({...p,acoes:{...(p.acoes||{}),reacao:true},...(custo?{[rec]:[recAtual-custo,p[rec][1]]}:{})}));
  const nova={tipo,gasto:custo,...extra};setReacao(nova);setPropria(false);
  if(!ehTR){setEtapa("final");enviar({...resposta(tipo),reacao:tipo,reducao:nova.reducao??null,gasto:custo})}
 };
 const interceptar=()=>{
  let soma=0;const dados=Array.from({length:interDados},()=>{const v=1+Math.floor(Math.random()*10);soma+=v;return v});
  usar("interceptador",{reducao:Math.max(0,soma+interMod),txt:interDados+"d10 ["+dados.join(", ")+"] "+sg(interMod)});
 };
 const rolarTR=()=>{
  const n=r.periciaTR,attr=TRS.find(t=>t[0]===n)[1];
  const res=rolar("TR "+n,partesBase(attr,f.graus?.["TR:"+n]||0,num(f.outros?.["TR:"+n]),bn.trs[n]),undefined,true);
  setTr(res);setEtapa("final");
  enviar({...resposta("tr"),totalTR:res.total,passou:cdVisivel?res.total>=r.acertoOuCD:null});
 };
 const direto=()=>{setEtapa("final");enviar(resposta("direto"))};
 const manualMestre=()=>{enviar(resposta("manual"));fechar()};

 const aplicar=()=>{
  const dano=danoFinal,atual=Math.max(0,Math.min(f.pv[0],bn.pvMax)),temp=Math.min(f.pvt||0,dano),pv=Math.max(0,atual-(dano-temp));
  setF(p=>({...p,pv:[pv,p.pv[1]],...(temp?{pvt:(p.pvt||0)-temp}:{})}));
  setAplicado({dano,temp,pv});
  enviar(resposta(tr?"tr":reacao?.tipo||"direto",{danoFinal:dano,pvRestante:pv}),"aplicada");
 };
 const concluir=()=>{
  if(!aplicado)enviar(resposta(tr?"tr":reacao?.tipo||"direto",{danoFinal,nota:"PV não aplicado pelo app"}));
  fechar();
 };
 const sustentados=(f.spells||[]).filter(s=>/sustent|concentra/i.test(s.dur||""));
 const cdConc=aplicado?Math.max(10,Math.floor(aplicado.dano/2)):10;

 return <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/85 p-3">
  <div ref={caixa} tabIndex={-1} role="alertdialog" aria-modal="true" aria-labelledby="reacao-titulo" className="max-h-full w-full max-w-md space-y-3 overflow-y-auto rounded-2xl border border-[#262b36] border-t-4 border-t-[#6366f1] bg-[#171a21] p-4 text-sm text-gray-100 shadow-2xl shadow-[#6366f1]/30 outline-none">
   <header className="text-center">
    <p className="text-xs font-bold text-[#a5b4fc]">{ehTR?"Teste de Resistência: "+r.periciaTR:"Você está sendo atacado"}{fila>0&&" · +"+fila+" na fila"}</p>
    <h2 id="reacao-titulo" className="mt-1 break-words text-2xl font-black">{r.atacante}</h2>
    <p className="break-words text-base text-gray-300">{r.nomeAtaque}</p>
    <p className="mt-1 text-xs text-gray-400">Alvo: {r.alvoNome}</p>
    {r.alvoNome&&f.nome&&r.alvoNome!==f.nome&&<p className="mt-1 text-xs text-amber-300">Atenção: a ficha aberta é {f.nome}.</p>}
    {!oculto||revelado?<p className="mt-2 tabular-nums">{[r.acertoOuCD!=null&&!(ehTR&&oculto)&&(ehTR?"CD "+r.acertoOuCD:"Acerto "+r.acertoOuCD+" contra sua Defesa "+bn.defesa),r.dano!=null&&"Dano "+r.dano].filter(Boolean).join(" · ")}</p>
     :<p className="mt-2 text-xs text-gray-400">O Mestre escondeu os valores.</p>}
   </header>

   {etapa==="escolha"&&<div className="space-y-2">
    {reacao?<p className="rounded-lg border border-[#262b36] p-2 text-center text-xs">Reação usada{reacao.reducao!=null?": redução "+reacao.reducao:""}. Agora faça o TR.</p>
    :!livre?<p className="text-center text-xs text-amber-300">Sua Reação já foi usada.</p>:<>
     {estilos.includes("interceptador")&&<button type="button" className={B1} onClick={interceptar}>Interceptador (reduz {interDados}d10{sg(interMod)})</button>}
     {estilos.includes("protetor")&&<button type="button" className={B1} onClick={()=>usar("protetor")}>Protetor (aliado a 1,5 m)</button>}
     {propria?<div className="flex items-end gap-2">
       <label className="flex flex-col gap-1 text-xs text-gray-400">{nomeRec} ({recAtual})<input type="number" min="0" max={recAtual} className={IN} value={gasto} placeholder="0" onChange={e=>setGasto(e.target.value)}/></label>
       <button type="button" className={B2} disabled={num(gasto)<0||num(gasto)>recAtual} onClick={()=>usar("propria",{},num(gasto))}>Usar Reação</button></div>
      :<button type="button" className={B1} onClick={()=>setPropria(true)}>Reação própria / Feitiço</button>}
    </>}
    {ehTR&&<><div className="flex gap-1">{["desvantagem","normal","vantagem"].map(m=><button key={m} type="button" aria-pressed={modo===m} onClick={()=>setModo(m)} className={"min-h-[36px] flex-1 rounded-full text-xs capitalize "+(modo===m?"bg-[#262b36] font-bold":"text-gray-400")}>{m}</button>)}</div>
     <button type="button" className={B2} onClick={rolarTR}>Rolar TR de {r.periciaTR}</button></>}
    <button type="button" className={B1} onClick={direto}>Receber direto</button>
    <button type="button" className={B1+" text-gray-400"} onClick={manualMestre}>Resolver manual com o Mestre</button>
   </div>}

   {etapa==="final"&&<div className="space-y-2">
    {tr&&<div className="rounded-lg border border-[#262b36] p-2 text-center">
     <b className="block text-4xl tabular-nums">{tr.total}</b>
     <span className="text-xs text-gray-400">d20: {tr.dado}{tr.dados?" ["+tr.dados.join(", ")+"]":""} · {tr.partes.map(([l,v])=>l+" "+sg(v)).join(", ")}</span>
     {cdVisivel?<b className={"block "+(passou?"text-emerald-400":"text-red-400")}>{passou?"Sucesso":"Falha"}</b>
      :<label className="mt-1 flex items-center justify-center gap-2"><input type="checkbox" disabled={!!aplicado} checked={passouManual} onChange={e=>{setPassou(e.target.checked);setManual(null)}}/>O Mestre disse que passei</label>}
     {passou&&<label className="flex items-center justify-center gap-2 text-xs"><input type="checkbox" disabled={!!aplicado} checked={meia} onChange={e=>{setMeia(e.target.checked);setManual(null)}}/>Sucesso reduz o dano à metade</label>}
    </div>}
    {errou&&<p className="text-center text-emerald-400">O acerto não alcança sua Defesa.</p>}
    {reacao?.reducao!=null&&<div className="rounded-lg border border-[#262b36] p-2 text-xs">Interceptador: <b>{reacao.reducao}</b> ({reacao.txt})
     <label className="mt-1 flex items-center gap-2"><input type="checkbox" disabled={!!aplicado} checked={usarRed} onChange={e=>{setUsarRed(e.target.checked);setManual(null)}}/>Descontar do meu dano (desmarque se protegeu um aliado)</label></div>}
    {reacao?.tipo==="protetor"&&<p className="text-xs text-[#a5b4fc]">Protetor: imponha desvantagem no ataque contra o aliado ou dê vantagem na TR dele.</p>}
    {reacao?.tipo==="propria"&&<p className="text-xs text-[#a5b4fc]">Reação usada{reacao.gasto?" ("+reacao.gasto+" "+nomeRec+")":""}. Aplique o efeito com o Mestre e ajuste o dano se precisar.</p>}
    <label className="flex items-center justify-between gap-2 font-semibold">Dano recebido
     <input type="number" min="0" disabled={!!aplicado} className={IN} placeholder="—" value={manual??calc??""} onChange={e=>setManual(e.target.value)}/></label>
    {!aplicado?<button type="button" className={B2} disabled={danoFinal==null} onClick={aplicar}>Aplicar no PV</button>
     :<p role="status" className="text-center text-emerald-400">Aplicado: PV {aplicado.pv}/{bn.pvMax}{aplicado.temp>0&&" ("+aplicado.temp+" absorvido pelo PV temporário)"}</p>}
    {sustentados.length>0&&danoFinal>0&&<p className="rounded-lg border border-amber-500/50 p-2 text-xs text-amber-200">Se estiver sustentando algo ({sustentados.map(s=>s.n).slice(0,3).join(", ")}): teste de Concentração, Fortitude CD {aplicado?cdConc:"10 ou metade do dano (o maior)"} (p. 320).</p>}
    {aplicado&&aplicado.pv<=0&&<p role="alert" className="rounded-lg border border-red-500 bg-red-950/50 p-3 text-center font-bold text-red-200">Portas da Morte! Seu PV chegou a 0. Veja a aba Combate, em Vida e Alma.</p>}
    <button type="button" className={B1} onClick={concluir}>{aplicado?"Concluir":"Fechar sem aplicar"}</button>
   </div>}
  </div>
 </div>;
}
