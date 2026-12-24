import React,{useState,useEffect,useRef,useMemo,useCallback} from 'react';
import {doc,onSnapshot} from 'firebase/firestore';
import {db,fbAtivo,fbMsg} from '../lib/firebase.js';
import {INIT} from '../data/regras.js';
import {KEY} from '../utils/storage.js';
import {UI} from '../components/UI.jsx';
import {normalizarFicha,empacotar,hashTexto} from '../utils/fichaNuvem.js';
import {listarFichas,lerFicha,salvarFicha,criarFicha,excluirFicha,criarSalvador,lerFichaLegada,publicarNaCampanha,campanhaExiste,sairDaCampanha,edicaoPendente,gravarVisto} from '../services/fichasService.js';

const BK=KEY+"-backup-local",MARCA="fm-feiticeiros-import-v1",ATIVA="fm-feiticeiros-ficha-ativa-v1";
const ler=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const gravarLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const dadosOuNull=f=>{try{return empacotar(f)}catch(e){return null}};

export const ROTULO_STATUS={salvando:"Salvando…",salvo:"Salvo na nuvem",offline:"Offline",erro:"Erro ao salvar",carregando:"Carregando…",local:"Só neste navegador",convidado:"Modo convidado"};

// Sincroniza a ficha ativa com users/{uid}/fichas/{id}. Sem login (ou sem Firebase) nada muda: continua só no localStorage.
export function useNuvem(f,setF,user){
 const uid=user&&user.uid;
 const [fichas,setFichas]=useState([]),[fichaId,setFichaId]=useState(null),[status,setStatus]=useState("convidado"),[info,setInfo]=useState({erro:"",quando:0}),[online,setOnline]=useState(()=>typeof navigator==="undefined"||navigator.onLine!==false),[marca,setMarca]=useState(0);
 const fRef=useRef(f),idRef=useRef(null),uidRef=useRef(null),ult=useRef(""),salvador=useRef(null);
 fRef.current=f;idRef.current=fichaId;uidRef.current=uid||null;

 const msgErro=e=>e&&e.code==="grande"?"A ficha ficou grande demais para a nuvem (limite de 1 MB).":fbMsg(e);
 const ehOffline=e=>!navigator.onLine||(e&&(e.code==="unavailable"||e.code==="auth/network-request-failed"));

 // Grava uma ficha agendada. O id e o uid vêm junto do pedido: trocar de ficha no meio do debounce nunca grava na errada.
 if(!salvador.current)salvador.current=criarSalvador(async p=>{
  if(!p||p.id!==idRef.current||p.uid!==uidRef.current)return;
  if(!navigator.onLine){setStatus("offline");return}
  try{
   const r=await salvarFicha(p.uid,p.id,p.ficha);
   if(p.id!==idRef.current)return;
   ult.current=r.dados;setInfo({erro:"",quando:r.atualizado});setStatus(dadosOuNull(fRef.current)===r.dados?"salvo":"salvando");
   setFichas(l=>l.map(x=>x.id===p.id?{...x,nome:p.ficha.nome||"",nivel:Number(p.ficha.nivel)||1,atualizado:r.atualizado}:x).sort((a,b)=>b.atualizado-a.atualizado));
   try{await publicarNaCampanha(p.uid,p.ficha,r.dados,r.atualizado,p.id)}catch(e){setInfo({erro:"A ficha foi salva, mas não foi possível enviar à campanha "+p.ficha.campanha+". Saia dela e entre de novo.",quando:r.atualizado})}
  }catch(e){
   if(ehOffline(e)){setStatus("offline");return}
   setInfo(i=>({...i,erro:msgErro(e)}));setStatus("erro");
  }
 });

 // Backup do que está só neste navegador antes de uma ficha da nuvem tomar o lugar (nunca é apagado automaticamente).
 const guardarBackupLocal=useCallback((novoDados)=>{
  const atual=fRef.current;
  if(idRef.current!==null||!atual||!atual.pronto)return false;
  if(novoDados&&dadosOuNull(atual)===novoDados)return false;
  if(localStorage.getItem(BK))return false;
  gravarLS(BK,atual);setMarca(m=>m+1);return true;
 },[]);

 const abrir=useCallback(async(id,opc={})=>{
  const u=uidRef.current;if(!u)return "";
  await salvador.current.forcar().catch(()=>{});
  const r=await lerFicha(u,id);
  if(!r)return "Essa ficha não existe mais.";
  if(uidRef.current!==u)return "";
  const bk=guardarBackupLocal(r.dados);
  setF({...INIT,...r.ficha});ult.current=r.dados;idRef.current=id;setFichaId(id);
  const a=ler(ATIVA)||{};a[u]=id;gravarLS(ATIVA,a);
  setStatus("salvo");setInfo({erro:"",quando:r.atualizado});
  if(bk)UI.toast("A ficha que estava só neste navegador foi mantida como backup. Use \"Importar ficha local\" para enviá-la à nuvem.");
  return opc.silencioso?"":"Ficha aberta: "+(r.nome||"sem nome")+".";
 },[setF,guardarBackupLocal]);

 // Ao entrar: lista as fichas, traz a ficha do modelo antigo (fichas/{uid}) se for o caso e abre a última usada.
 useEffect(()=>{
  salvador.current.cancelar();ult.current="";idRef.current=null;setFichas([]);setFichaId(null);setInfo({erro:"",quando:0});
  if(!fbAtivo||!uid){setStatus("convidado");return}
  let vivo=true;setStatus("carregando");
  (async()=>{
   try{
    let lista=await listarFichas(uid);
    if(!lista.length){
     const leg=await lerFichaLegada(uid).catch(()=>null);
     if(leg&&leg.ficha&&leg.ficha.pronto){await criarFicha(uid,leg.ficha);lista=await listarFichas(uid)}
    }
    if(!vivo)return;
    setFichas(lista);
    if(lista.length){const a=(ler(ATIVA)||{})[uid],alvo=lista.find(x=>x.id===a)||lista[0];await abrir(alvo.id,{silencioso:true})}
    else setStatus("local");
   }catch(e){if(!vivo)return;if(ehOffline(e))setStatus("offline");else{setInfo({erro:msgErro(e),quando:0});setStatus("erro")}}
  })();
  return()=>{vivo=false}
 },[uid]);

 useEffect(()=>{const on=()=>setOnline(true),off=()=>setOnline(false);window.addEventListener("online",on);window.addEventListener("offline",off);return()=>{window.removeEventListener("online",on);window.removeEventListener("offline",off)}},[]);

 // Salvamento automático com debounce; ao voltar a conexão tenta de novo o que ficou pendente.
 useEffect(()=>{
  if(!fbAtivo||!uid||!fichaId||!f.pronto)return;
  const t=dadosOuNull(f);
  if(t===null){setInfo(i=>({...i,erro:"A ficha ficou grande demais para a nuvem (limite de 1 MB)."}));setStatus("erro");return}
  if(t===ult.current){setStatus(s=>s==="salvando"?"salvo":s);return}
  setStatus(online?"salvando":"offline");
  if(online)salvador.current.agendar({uid,id:fichaId,ficha:f});
 },[f,fichaId,uid,online]);
 useEffect(()=>()=>{salvador.current.cancelar()},[]);

 const novaFicha=async()=>{
  const u=uidRef.current;if(!u)return "";
  try{
   await salvador.current.forcar().catch(()=>{});
   guardarBackupLocal(null);
   const r=await criarFicha(u,INIT);
   setFichas(await listarFichas(u));
   setF({...INIT});ult.current=r.dados;idRef.current=r.id;setFichaId(r.id);
   const a=ler(ATIVA)||{};a[u]=r.id;gravarLS(ATIVA,a);
   setStatus("salvo");setInfo({erro:"",quando:r.atualizado});
   return "Nova ficha criada na nuvem.";
  }catch(e){return msgErro(e)}
 };

 const excluir=async id=>{
  const u=uidRef.current;if(!u)return "";
  const alvo=fichas.find(x=>x.id===id);
  if(!await UI.confirm("Excluir a ficha \""+((alvo&&alvo.nome)||"sem nome")+"\" da nuvem? Esta ação não pode ser desfeita.",{sim:"Excluir"}))return "";
  try{
   const eraAtiva=id===idRef.current;
   if(eraAtiva){salvador.current.cancelar();idRef.current=null;ult.current="";setFichaId(null)}
   await excluirFicha(u,id);
   const l=await listarFichas(u);setFichas(l);
   if(eraAtiva)setStatus("local");
   return "Ficha excluída da nuvem.";
  }catch(e){return msgErro(e)}
 };

 // Candidato a importação: o backup local (se houver) ou a ficha atual quando ainda não existe nenhuma na nuvem.
 const candidato=()=>{
  const b=ler(BK);if(b&&b.pronto)return b;
  const a=fRef.current;return idRef.current===null&&fichas.length===0&&a&&a.pronto?a:null;
 };
 const temLocalParaImportar=useMemo(()=>{
  if(!fbAtivo||!uid||status==="carregando")return false;
  const b=ler(BK);
  if(b&&b.pronto){const d=dadosOuNull(b);return !d||((ler(MARCA)||{})[uid]!==hashTexto(d))}
  return fichaId===null&&fichas.length===0&&!!f.pronto;
 },[uid,fichas,fichaId,status,marca,f.pronto]);

 const importarLocal=async()=>{
  const u=uidRef.current,c=candidato();
  if(!u||!c)return "Não há ficha local para importar.";
  try{
   await salvador.current.forcar().catch(()=>{});
   const d=dadosOuNull(c);if(d===null)return msgErro({code:"grande"});
   const r=await criarFicha(u,c);
   const m=ler(MARCA)||{};m[u]=hashTexto(d);gravarLS(MARCA,m);setMarca(x=>x+1);
   setFichas(await listarFichas(u));
   setF({...INIT,...normalizarFicha(c)});ult.current=r.dados;idRef.current=r.id;setFichaId(r.id);
   const a=ler(ATIVA)||{};a[u]=r.id;gravarLS(ATIVA,a);
   setStatus("salvo");setInfo({erro:"",quando:r.atualizado});
   return "Ficha local enviada para a nuvem. O backup deste navegador foi mantido.";
  }catch(e){return msgErro(e)}
 };

 // "Salvar agora": grava já o que estiver pendente; sem ficha da nuvem ativa, cria uma a partir da atual.
 const salvar=async()=>{
  const u=uidRef.current;if(!u)return "";
  try{
   if(idRef.current===null){
    if(!fRef.current.pronto)return "Termine a criação do personagem antes de salvar.";
    const r=await criarFicha(u,fRef.current);
    setFichas(await listarFichas(u));ult.current=r.dados;idRef.current=r.id;setFichaId(r.id);
    const a=ler(ATIVA)||{};a[u]=r.id;gravarLS(ATIVA,a);setStatus("salvo");setInfo({erro:"",quando:r.atualizado});
    return "Ficha salva na nuvem.";
   }
   await salvador.current.forcar();
   const r=await salvarFicha(u,idRef.current,fRef.current);
   ult.current=r.dados;setStatus("salvo");setInfo({erro:"",quando:r.atualizado});
   return "Ficha salva na nuvem.";
  }catch(e){return msgErro(e)}
 };
 const carregar=async()=>{
  if(!idRef.current)return "Nenhuma ficha da nuvem está aberta.";
  if(!await UI.confirm("Substituir a ficha deste navegador pela versão salva na nuvem?"))return "";
  try{salvador.current.cancelar();const m=await abrir(idRef.current,{silencioso:true});return m||"Ficha carregada da nuvem."}catch(e){return msgErro(e)}
 };

 const entrarCamp=async code=>{code=(code||"").trim().toUpperCase();if(!code)return "Digite o código.";try{const c=await campanhaExiste(code);if(!c)return "Código de campanha não encontrado.";setF(p=>({...p,campanha:code}));return "Você entrou na campanha "+c.nome+". O mestre verá sua ficha."}catch(e){return fbMsg(e)}};
 const sairCamp=async()=>{try{if(fRef.current.campanha&&uidRef.current)await sairDaCampanha(uidRef.current,fRef.current.campanha)}catch(e){}setF(p=>({...p,campanha:""}));return "Você saiu da campanha."};

 // Escuta o próprio documento na campanha. Só lê: nada é gravado até o jogador responder.
 const [aviso,setAviso]=useState(null);
 useEffect(()=>{
  const codigo=f.campanha;setAviso(null);
  if(!fbAtivo||!uid||!codigo)return;
  return onSnapshot(doc(db,"campanhas",codigo,"jogadores",uid),sn=>{
   const c=sn.data(),e=edicaoPendente(c,codigo,uid);
   setAviso(e?{...e,codigo,uid,fichaId:c.fichaId||null,texto:c.ficha||c.dados}:null);
  },()=>setAviso(null));
 },[uid,f.campanha]);
 const outraFicha=!!(aviso&&aviso.fichaId&&aviso.fichaId!==fichaId);
 const aplicarMestre=()=>{
  if(!aviso||outraFicha)return "";
  try{
   const m=normalizarFicha(JSON.parse(aviso.texto)),nova={...fRef.current};
   (aviso.campos||Object.keys(m)).forEach(k=>{if(k!=="campanha")nova[k]=m[k]});
   gravarVisto(aviso.codigo,aviso.uid,aviso.id);setAviso(null);
   setF(nova); // o salvamento automático grava na nuvem e republica na campanha
   return "Alterações do Mestre aplicadas.";
  }catch(e){return "Não foi possível ler a ficha enviada pelo Mestre."}
 };
 const ignorarMestre=async()=>{
  if(!aviso)return;
  gravarVisto(aviso.codigo,aviso.uid,aviso.id);setAviso(null);
  const a=fRef.current,d=dadosOuNull(a);
  if(d&&!outraFicha&&idRef.current)try{await publicarNaCampanha(aviso.uid,a,d,Date.now(),idRef.current)}catch(e){}
 };

 const statusExibido=!fbAtivo||!uid?"convidado":(!online?"offline":status);
 return {status:statusExibido,fichas,fichaId,info,temLocalParaImportar,abrir,novaFicha,excluir,importarLocal,salvar,carregar,entrarCamp,sairCamp,mestre:{aviso,outraFicha,aplicar:aplicarMestre,ignorar:ignorarMestre}};
}
