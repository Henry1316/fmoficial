import React,{useState,useEffect} from 'react';
import {collection,query,where,getDocs,doc,setDoc,getDoc} from 'firebase/firestore';
import {db,fbAtivo,fbMsg} from '../lib/firebase.js';
import {useAuth} from '../hooks/useAuth.js';
import {ROTULO_STATUS} from '../hooks/useNuvem.js';
import {UI} from './UI.jsx';

export function ContaPainel({user,nuvem,f,mestre,onFechar}){
const {entrarGoogle,sair,entrarEmail,criarConta,esqueciSenha}=useAuth();
const [em,setEm]=useState(""),[sn,setSn]=useState(""),[msg,setMsg]=useState(""),[oc,setOc]=useState(false),[cod,setCod]=useState(""),[camps,setCamps]=useState([]),[nome,setNome]=useState(""),[email,setEmail]=useState(false);
const B="px-3 py-2 rounded-lg bg-[#26263f] hover:bg-[#33335a] text-sm",P="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm text-white",I="w-full bg-[#1d1d33] rounded-lg p-2 text-sm";
const rodar=async fn=>{setOc(true);setMsg("");try{const r=await fn();if(r)setMsg(r)}catch(e){setMsg(fbMsg(e))}setOc(false)};
const google=()=>rodar(async()=>{await entrarGoogle()}),entrar=()=>rodar(async()=>{await entrarEmail(em.trim(),sn)}),criar=()=>rodar(async()=>{await criarConta(em.trim(),sn)}),esqueci=()=>rodar(async()=>{if(!em.trim())return"Digite o e-mail acima.";await esqueciSenha(em.trim());return"Enviamos um e-mail para redefinir a senha."});
useEffect(()=>{if(!fbAtivo||!user||!mestre)return;getDocs(query(collection(db,"campanhas"),where("mestre","==",user.uid))).then(q=>{const l=[];q.forEach(d=>l.push({id:d.id,...d.data()}));setCamps(l.sort((a,b)=>(b.criada||0)-(a.criada||0)))}).catch(e=>setMsg(fbMsg(e)))},[user&&user.uid]);
const novaCamp=()=>rodar(async()=>{const nm=nome.trim()||"Minha campanha",A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";for(let t=0;t<3;t++){const c=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>A[b%A.length]).join("");try{await setDoc(doc(db,"campanhas",c),{mestre:user.uid,nome:nm,criada:Date.now()});setCamps(l=>[{id:c,nome:nm,criada:Date.now()},...l]);mestre.up({camp:c});setNome("");return"Campanha criada. Passe o código "+c+" aos jogadores."}catch(e){if(!e||e.code!=="permission-denied")throw e}}return"Não foi possível gerar um código. Tente de novo."});
const salvarMesa=()=>rodar(async()=>{const t=JSON.stringify(mestre.st);if(t.length>950000)return"A mesa ficou grande demais para a nuvem (limite de 1 MB; imagens pesam). Reduza ou remova imagens dos inimigos.";await setDoc(doc(db,"mestres",user.uid),{dados:t,atualizado:Date.now()});return"Mesa salva na nuvem."});
const carregarMesa=()=>rodar(async()=>{const d=await getDoc(doc(db,"mestres",user.uid));if(!d.exists())return"Não há mesa salva na nuvem.";if(!await UI.confirm("Substituir a mesa atual pela salva na nuvem?"))return"";mestre.setSt(s=>({...s,...JSON.parse(d.data().dados)}));return"Mesa carregada da nuvem."});
const hora=t=>new Date(t).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
const nomeUser=user&&(user.displayName||user.email||"Conta");
const corStatus=nuvem&&(nuvem.status==="erro"?"text-red-300":nuvem.status==="offline"?"text-amber-300":"text-emerald-300");
return <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto p-3" onClick={onFechar}>
<div className="w-full max-w-md bg-[#12121f] border border-[#26263f] rounded-2xl p-4 space-y-3 text-sm my-6" onClick={e=>e.stopPropagation()}>
<div className="flex justify-between items-center"><b className="text-lg">Conta</b><button onClick={onFechar} aria-label="Fechar" className="px-2">✕</button></div>
{!fbAtivo&&<p className="text-amber-200">Modo convidado: a nuvem não está configurada neste site (faltam as chaves do Firebase). O site continua funcionando, salvando só neste navegador.</p>}
{fbAtivo&&!user&&<div className="space-y-2"><p className="text-gray-300">Modo convidado: tudo fica salvo só neste navegador. Entre para guardar suas fichas na nuvem e usar campanhas.</p>
<button className={P+" w-full"} disabled={oc} onClick={google}>Entrar com Google</button>
{!email?<button className="text-xs text-violet-300 underline" onClick={()=>setEmail(true)}>Usar e-mail e senha</button>:<div className="space-y-2">
<input className={I} type="email" placeholder="E-mail" autoComplete="email" value={em} onChange={e=>setEm(e.target.value)}/><input className={I} type="password" placeholder="Senha (mínimo 6 caracteres)" autoComplete="current-password" value={sn} onChange={e=>setSn(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")entrar()}}/>
<div className="flex flex-wrap items-center gap-2"><button className={P} disabled={oc} onClick={entrar}>Entrar</button><button className={B} disabled={oc} onClick={criar}>Criar conta</button><button className="text-xs text-violet-300 underline" disabled={oc} onClick={esqueci}>Esqueci a senha</button></div></div>}</div>}
{fbAtivo&&user&&<div className="space-y-3"><div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 min-w-0">{user.photoURL&&<img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full shrink-0"/>}<span className="min-w-0"><b className="block truncate">{nomeUser}</b>{user.displayName&&user.email&&<span className="block truncate text-xs text-gray-400">{user.email}</span>}</span></span><button className={B} onClick={()=>sair()}>Sair</button></div>
{nuvem&&<div className="bg-[#161626] rounded-xl p-3 space-y-2"><b>Minhas fichas</b>
{nuvem.fichas.length>0?<div className="space-y-1">{nuvem.fichas.map(x=><div key={x.id} className={"flex items-center gap-2 rounded-lg p-2 "+(nuvem.fichaId===x.id?"bg-violet-700/40 border border-violet-500":"bg-[#1d1d33]")}><button className="flex-1 min-w-0 text-left" disabled={oc||nuvem.fichaId===x.id} onClick={()=>rodar(()=>nuvem.abrir(x.id))}><b className="block truncate">{x.nome||"Sem nome"}</b><span className="block text-xs text-gray-400">Nível {x.nivel}{nuvem.fichaId===x.id?" · aberta":""}{x.atualizado?" · "+hora(x.atualizado):""}</span></button><button aria-label={"Excluir "+(x.nome||"ficha")} className="px-2 text-red-300" disabled={oc} onClick={()=>rodar(()=>nuvem.excluir(x.id))}>🗑</button></div>)}</div>:<p className="text-xs text-gray-400">Você ainda não tem fichas na nuvem.</p>}
<div className="flex flex-wrap gap-2"><button className={B} disabled={oc} onClick={()=>rodar(nuvem.novaFicha)}>Nova ficha</button>{nuvem.temLocalParaImportar&&<button className={P} disabled={oc} onClick={()=>rodar(nuvem.importarLocal)}>Importar ficha local</button>}</div>
{nuvem.temLocalParaImportar&&<p className="text-xs text-gray-400">Há uma ficha salva neste navegador que ainda não está na nuvem. Importar não apaga a cópia local.</p>}</div>}
{nuvem&&<div className="bg-[#161626] rounded-xl p-3 space-y-2"><b>Ficha na nuvem</b><p className={(nuvem.info.erro?"text-red-300":corStatus)+" text-xs"}>{nuvem.info.erro||(ROTULO_STATUS[nuvem.status]+(nuvem.status==="salvo"&&nuvem.info.quando?" às "+hora(nuvem.info.quando)+". O salvamento é automático.":nuvem.status==="local"?". Importe a ficha local ou crie uma nova ficha para sincronizar.":"."))}</p>
<div className="flex flex-wrap gap-2"><button className={B} disabled={oc} onClick={()=>rodar(nuvem.salvar)}>Salvar agora</button><button className={B} disabled={oc||!nuvem.fichaId} onClick={()=>rodar(nuvem.carregar)}>Carregar da nuvem</button></div></div>}
{nuvem&&<div className="bg-[#161626] rounded-xl p-3 space-y-2"><b>Campanha (jogador)</b>
{f&&f.campanha?<><p>Você está na campanha <b className="tracking-widest">{f.campanha}</b>. O mestre vê sua ficha.</p><button className={B} disabled={oc} onClick={()=>rodar(nuvem.sairCamp)}>Sair da campanha</button></>:<div className="flex gap-2"><input className={I} placeholder="Código do mestre" value={cod} onChange={e=>setCod(e.target.value.toUpperCase())}/><button className={P} disabled={oc} onClick={()=>rodar(()=>nuvem.entrarCamp(cod))}>Entrar</button></div>}</div>}
{mestre&&<div className="bg-[#161626] rounded-xl p-3 space-y-2"><b>Campanhas do mestre</b>
<div className="flex gap-2"><input className={I} placeholder="Nome da nova campanha" value={nome} onChange={e=>setNome(e.target.value)}/><button className={P} disabled={oc} onClick={novaCamp}>Criar</button></div>
{camps.map(c=><button key={c.id} onClick={()=>mestre.up({camp:c.id})} className={"w-full text-left rounded-lg p-2 "+(mestre.st.camp===c.id?"bg-violet-700/40 border border-violet-500":"bg-[#1d1d33]")}><b>{c.nome||"Campanha"}</b><span className="block tracking-widest text-xs text-gray-300">Código: {c.id}{mestre.st.camp===c.id?" · ativa":""}</span></button>)}
<p className="text-xs text-gray-400">Com uma campanha ativa, as fichas dos jogadores que entraram nela aparecem e se atualizam sozinhas na aba Jogadores.</p>
<div className="flex flex-wrap gap-2"><button className={B} disabled={oc} onClick={salvarMesa}>Salvar mesa na nuvem</button><button className={B} disabled={oc} onClick={carregarMesa}>Carregar mesa da nuvem</button></div></div>}</div>}
{msg&&<p className="text-amber-200">{msg}</p>}
</div></div>}
