import React,{useState,useEffect,useRef} from 'react';
import {UI} from './UI.jsx';
import {fbMsg} from '../lib/firebase.js';

const CHAVE="fm-convite-camp",VALIDADE=7*24*60*60*1000,FORMATO=/^[A-HJ-NP-Z2-9]{8}$/;
let memoria=null; // reserva para quando o localStorage está bloqueado
const gravar=c=>{memoria=c;try{c?localStorage.setItem(CHAVE,JSON.stringify(c)):localStorage.removeItem(CHAVE)}catch(e){}};
const ler=()=>{try{const c=JSON.parse(localStorage.getItem(CHAVE));if(c&&FORMATO.test(c.cod)&&Date.now()-c.em<VALIDADE)return c}catch(e){}return memoria};

// Roda uma vez, ao carregar o app: guarda o convite e tira o ?camp= da URL.
(()=>{try{
 const url=new URL(window.location.href);
 if(!url.searchParams.has("camp"))return;
 const cod=url.searchParams.get("camp").trim().toUpperCase();
 if(FORMATO.test(cod))gravar({cod,em:Date.now(),auto:false});
 url.searchParams.delete("camp");
 window.history.replaceState(window.history.state,"",url.pathname+url.search+url.hash);
}catch(e){}})();

export default function ConviteCampanha({user,nuvem,f,disponivel,onConta}){
 const [convite,setConvite]=useState(ler),[erro,setErro]=useState(""),[ocupado,setOcupado]=useState(false),[vez,setVez]=useState(0);
 const atual=useRef(),tentado=useRef("");
 atual.current={user,nuvem};
 const cod=convite&&convite.cod;
 const pronta=!!(user&&nuvem.fichaId&&f.pronto&&nuvem.status==="salvo");
 const descartar=()=>{gravar(null);setConvite(null);setErro("")};

 // Sem login após 2 s (tempo para a sessão ser restaurada): conectará sozinho quando entrar.
 useEffect(()=>{if(!convite||user||convite.auto)return;
  const t=setTimeout(()=>{const c={...convite,auto:true};gravar(c);setConvite(c)},2000);
  return()=>clearTimeout(t)},[convite,user]);

 // A ficha está na campanha do convite: concluído.
 useEffect(()=>{if(cod&&user&&f.campanha===cod){descartar();UI.toast("Sua ficha está na campanha "+cod+".")}},[cod,user,f.campanha]);

 useEffect(()=>{
  if(!cod||!pronta||f.campanha)return;
  const uid=user.uid,ficha=nuvem.fichaId,chave=[cod,uid,ficha,vez].join();
  if(tentado.current===chave)return;
  tentado.current=chave;
  (async()=>{
   if(!convite.auto&&!await UI.confirm("Entrar na campanha "+cod+" com a ficha "+(f.nome||"sem nome")+"? O mestre poderá ver sua ficha.")){descartar();return}
   const a=atual.current; // estado mais recente, depois da confirmação
   if(!a.user||a.user.uid!==uid||a.nuvem.fichaId!==ficha){tentado.current="";return}
   setOcupado(true);setErro("");
   try{setErro(await a.nuvem.entrarCamp(cod)||"")}catch(e){setErro(fbMsg(e))}
   setOcupado(false);
  })();
 },[cod,pronta,f.campanha,user&&user.uid,nuvem.fichaId,vez]);

 if(!convite||(!user&&disponivel&&!convite.auto))return null;
 let texto,acao=null;
 if(!disponivel)texto="A nuvem não está configurada neste site, então não é possível entrar na campanha.";
 else if(!user){texto="Entre na sua conta para conectar sua ficha automaticamente.";acao=["Entrar na conta",onConta]}
 else if(f.campanha){texto="Sua ficha já está na campanha "+f.campanha+". Para aceitar este convite, saia dela em Conta.";acao=["Abrir Conta",onConta]}
 else if(!pronta){texto="Para conectar, abra uma ficha sincronizada com a nuvem (crie ou importe em Conta) e aguarde o salvamento.";acao=["Abrir Conta",onConta]}
 else{texto=ocupado?"Conectando…":erro||"Aguardando conexão.";if(!ocupado)acao=["Tentar de novo",()=>setVez(v=>v+1)]}

 return <div role="status" className="fixed left-3 right-3 bottom-3 z-40 mx-auto max-w-2xl rounded-[2px] border border-[#27272a] border-l-4 border-l-fm-acc bg-[#121214] p-4 text-sm text-[#f2efe9]">
  <p className="break-words"><b>Convite pendente: campanha {cod}.</b> {texto}</p>
  <div className="mt-3 flex flex-wrap gap-2">
   {acao&&<button type="button" onClick={acao[1]} className="min-h-[44px] rounded-[2px] bg-fm-acc px-4 font-semibold">{acao[0]}</button>}
   <button type="button" disabled={ocupado} onClick={descartar} className="min-h-[44px] rounded-[2px] border border-[#27272a] px-4 font-semibold">Descartar convite</button>
  </div>
 </div>;
}
