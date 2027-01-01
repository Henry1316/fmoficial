import {collection,doc,getDoc,getDocs,setDoc,addDoc,deleteDoc,runTransaction,deleteField,updateDoc,onSnapshot,query,orderBy,limit,where,writeBatch,serverTimestamp} from 'firebase/firestore';
import {db} from '../lib/firebase.js';
import {novoId} from '../utils/id.js';
import {normalizarFicha,empacotar,criarDebounce} from '../utils/fichaNuvem.js';

export const ESPERA_SALVAR=2500;

const colFichas=uid=>collection(db,"users",uid,"fichas");
const docFicha=(uid,id)=>doc(db,"users",uid,"fichas",id);
// O conteúdo vai como texto (campo "dados"): o Firestore não aceita arrays dentro de arrays e a ficha tem vários.
const visual=dados=>{try{const f=JSON.parse(dados||"{}");return {esp:f.pronto?f.esp||"":"",retrato:f.retrato||""}}catch(e){return {esp:"",retrato:""}}};
const resumo=(id,c)=>({id,nome:c.nome||"",nivel:Number(c.nivel)||1,atualizado:c.atualizado||0,...visual(c.dados)});

export async function listarFichas(uid){
 const q=await getDocs(colFichas(uid)),l=[];
 q.forEach(d=>l.push(resumo(d.id,d.data())));
 return l.sort((a,b)=>b.atualizado-a.atualizado);
}

export async function lerFicha(uid,id){
 const d=await getDoc(docFicha(uid,id));
 if(!d.exists())return null;
 const c=d.data();
 return {...resumo(d.id,c),dados:c.dados||"{}",ficha:normalizarFicha(JSON.parse(c.dados||"{}"))};
}

// Grava (cria ou atualiza) e devolve o texto gravado e o horário.
export async function salvarFicha(uid,id,ficha){
 const dados=empacotar(ficha),atualizado=Date.now();
 await setDoc(docFicha(uid,id),{dono:uid,nome:ficha.nome||"",nivel:Number(ficha.nivel)||1,dados,atualizado});
 return {id,dados,atualizado};
}

export async function criarFicha(uid,ficha){
 const id=novoId();
 const r=await salvarFicha(uid,id,ficha);
 return {...r,id};
}

export const excluirFicha=(uid,id)=>deleteDoc(docFicha(uid,id));

// Salvamento com debounce: agendar() a cada mudança, forcar() antes de trocar de ficha/sair.
export const criarSalvador=(aoSalvar,espera=ESPERA_SALVAR)=>criarDebounce(aoSalvar,espera);

// Ficha do modelo anterior (fichas/{uid}), só leitura: usada para trazer para o novo formato sem apagar o original.
export async function lerFichaLegada(uid){
 const d=await getDoc(doc(db,"fichas",uid));
 if(!d.exists())return null;
 const c=d.data();
 return {nome:c.nome||"",ficha:normalizarFicha(JSON.parse(c.dados||"{}"))};
}

// Campanhas (recurso já existente no app): espelha a ficha ativa para o mestre ver.
const docJogador=(codigo,uid)=>doc(db,"campanhas",codigo,"jogadores",uid);
// "ficha" é texto (o Firestore não aceita arrays dentro de arrays). Fichas muito grandes ficam só em "dados" para não passar de 1 MB.
const copia=dados=>({dados,ficha:new Blob([dados]).size<450000?dados:deleteField()});

// Último id de edição do Mestre já respondido neste navegador.
const chaveVisto=(codigo,uid)=>"fm-edicao-mestre-"+codigo+"-"+uid;
export const lerVisto=(codigo,uid)=>{try{return localStorage.getItem(chaveVisto(codigo,uid))}catch(e){return null}};
export const gravarVisto=(codigo,uid,id)=>{try{localStorage.setItem(chaveVisto(codigo,uid),id)}catch(e){}};
export const edicaoPendente=(c,codigo,uid)=>{const e=c&&c.edicaoMestre;return e&&e.id&&e.id!==c.respondida&&e.id!==lerVisto(codigo,uid)?e:null};

export async function publicarNaCampanha(uid,ficha,dados,atualizado,fichaId){
 const codigo=ficha.campanha;
 if(!codigo)return;
 const ref=docJogador(codigo,uid);
 await runTransaction(db,async tx=>{
  const d=await tx.get(ref),c=d.exists()?d.data():{};
  // Enquanto o jogador não responder, a versão do Mestre não é sobrescrita.
  if(edicaoPendente(c,codigo,uid))return;
  tx.set(ref,{uid,nome:ficha.nome||"",nivel:Number(ficha.nivel)||1,...copia(dados),atualizado:Math.max(atualizado,(c.atualizado||0)+1),...(fichaId?{fichaId}:{}),...(c.edicaoMestre?{respondida:c.edicaoMestre.id}:{})},{merge:true});
 });
}

export async function lerJogadorCampanha(codigo,jogadorUid){
 const d=await getDoc(docJogador(codigo,jogadorUid));
 if(!d.exists())throw new Error("O jogador não está mais nesta campanha.");
 const c=d.data();
 return normalizarFicha(JSON.parse(c.ficha||c.dados||"{}"));
}

// Aplica só os campos alterados pelo Mestre sobre a versão mais recente do jogador.
export async function atualizarFichaPeloMestre(codigo,jogadorUid,fichaAtualizada,resumo,nomeMestre,campos=Object.keys(fichaAtualizada)){
 const ref=docJogador(codigo,jogadorUid);
 await runTransaction(db,async tx=>{
  const d=await tx.get(ref);
  if(!d.exists())throw new Error("O jogador não está mais nesta campanha.");
  const c=d.data(),base=normalizarFicha(JSON.parse(c.ficha||c.dados||"{}"));
  campos.forEach(k=>{if(k!=="campanha")base[k]=fichaAtualizada[k]});
  const ant=c.edicaoMestre&&c.respondida!==c.edicaoMestre.id?c.edicaoMestre:null,em=Date.now();
  tx.update(ref,{...copia(empacotar(base)),nome:base.nome||"",nivel:Number(base.nivel)||1,atualizado:Math.max(em,(c.atualizado||0)+1),
   edicaoMestre:{id:novoId(),em,por:nomeMestre||"Mestre",resumo:(ant?ant.resumo+"; "+resumo:resumo).slice(0,400),campos:[...new Set([...((ant&&ant.campos)||[]),...campos])]}});
 });
}
export async function campanhaExiste(codigo){
 const d=await getDoc(doc(db,"campanhas",codigo));
 return d.exists()?{nome:d.data().nome||codigo}:null;
}
// Capa da campanha: usa "foto" se for o campo que o documento já tem; senão, "capa".
export const capaDe=c=>(c&&(c.capa||c.foto))||"";
// updateDoc só mexe no campo da capa: "mestre" e o resto do documento ficam como estão.
// Devolve o que mudou, para atualizar a tela sem recarregar.
export async function salvarCapaCampanha(camp,valor){
 const campo="foto" in camp&&!("capa" in camp)?"foto":"capa";
 await updateDoc(doc(db,"campanhas",camp.id),valor?{[campo]:valor}:{capa:deleteField(),foto:deleteField()});
 return valor?{[campo]:valor}:{capa:"",foto:""};
}
export const sairDaCampanha=(uid,codigo)=>deleteDoc(doc(db,"campanhas",codigo,"jogadores",uid));

// Feed de rolagens da mesa: campanhas/{codigo}/rolagens/{rolagemId}.
const colRolagens=codigo=>collection(db,"campanhas",codigo,"rolagens");
const numero=v=>typeof v==="number"&&Number.isFinite(v)?v:null;
const texto=(v,max)=>String(v??"").slice(0,max);

// O Firestore recusa "undefined", então todo campo sai com um valor. "dado" é o d20 natural.
export async function registrarRolagem(codigo,{uid,autor,titulo,formula,total,detalhe,origem,dado,dano,ref}){
 if(!db||!codigo||!uid)return;
 await addDoc(colRolagens(codigo),{uid,autor:texto(autor,60),titulo:texto(titulo,120),formula:texto(formula,120),detalhe:texto(detalhe,500),
  origem:texto(origem,20),total:numero(total),dado:numero(dado),dano:numero(dano),ref:texto(ref,40),criadoEm:serverTimestamp()});
}

// Mais recentes primeiro. Devolve a função que desinscreve.
export function ouvirRolagens(codigo,callback,limite=25,aoFalhar=()=>{}){
 if(!db||!codigo)return()=>{};
 return onSnapshot(query(colRolagens(codigo),orderBy("criadoEm","desc"),limit(limite)),{includeMetadataChanges:true},sn=>{
  callback(sn.docs.map(d=>{const c=d.data({serverTimestamps:"estimate"});return {...c,id:d.id,criadoEm:c.criadoEm&&c.criadoEm.toMillis?c.criadoEm.toMillis():Date.now()}}),{doServidor:!sn.metadata.fromCache});
 },aoFalhar);
}

// Só o mestre (garantido pelas regras do Firestore). Apaga em lotes, pois cada batch aceita até 500 operações.
export async function limparRolagens(codigo){
 for(;;){
  const q=await getDocs(query(colRolagens(codigo),limit(400)));
  if(q.empty)return;
  const lote=writeBatch(db);
  q.forEach(d=>lote.delete(d.ref));
  await lote.commit();
  if(q.size<400)return;
 }
}

// Iniciativa ao vivo: campo "iniciativa" do documento da campanha (o Mestre grava, os jogadores leem).
// updateDoc mexe só nesse campo; null apaga.
export async function publicarIniciativa(codigo,dados){
 if(!db||!codigo)return;
 await updateDoc(doc(db,"campanhas",codigo),{iniciativa:dados||deleteField()});
}

export function ouvirIniciativa(codigo,callback,aoFalhar=()=>{}){
 if(!db||!codigo)return()=>{};
 return onSnapshot(doc(db,"campanhas",codigo),d=>{
  const i=d.exists()?d.data().iniciativa:null;
  callback(i&&Array.isArray(i.fila)&&i.fila.length?i:null);
 },aoFalhar);
}

// Reação ao Vivo: campanhas/{codigo}/reacoesPendentes/{id}, um documento por alvo.
export const MAX_REACOES=20;
const colReacoes=codigo=>collection(db,"campanhas",codigo,"reacoesPendentes");
const docReacao=(codigo,id)=>doc(db,"campanhas",codigo,"reacoesPendentes",id);

export async function criarReacaoPendente(campId,d){
 if(!db||!campId||!d.alvoUid)return;
 const ref=await addDoc(colReacoes(campId),{alvoUid:d.alvoUid,alvoNome:texto(d.alvoNome,60),atacante:texto(d.atacante,60),nomeAtaque:texto(d.nomeAtaque,120),
  tipo:d.tipo==="tr"?"tr":"ataque",periciaTR:["Reflexos","Fortitude","Vontade"].includes(d.periciaTR)?d.periciaTR:"Reflexos",
  acertoOuCD:numero(d.acertoOuCD),dano:numero(d.dano),esconderValores:!!d.esconderValores,status:"pendente",resposta:null,criadoEm:serverTimestamp()});
 // Sem histórico infinito: passou do teto, apaga as mais antigas já encerradas (e só depois as pendentes).
 try{
  const q=await getDocs(colReacoes(campId)),sobra=q.size-MAX_REACOES;
  if(sobra>0){
   const peso=x=>(x.data().status==="pendente"?1e15:0)+(x.data().criadoEm?.toMillis?.()??Date.now());
   await Promise.all(q.docs.filter(x=>x.id!==ref.id).sort((a,b)=>peso(a)-peso(b)).slice(0,sobra).map(x=>deleteDoc(x.ref)));
  }
 }catch(e){}
 return ref.id;
}

// O jogador passa {alvoUid}: as regras só deixam ler as reações dele. Sem isso, o Mestre ouve todas.
export function ouvirReacoesPendentes(campId,callback,{alvoUid,aoFalhar=()=>{}}={}){
 if(!db||!campId)return()=>{};
 const col=colReacoes(campId);
 return onSnapshot(alvoUid?query(col,where("alvoUid","==",alvoUid)):col,sn=>{
  callback(sn.docs.map(d=>{const c=d.data({serverTimestamps:"estimate"});return {...c,id:d.id,criadoEm:c.criadoEm?.toMillis?.()??Date.now()}}).sort((a,b)=>a.criadoEm-b.criadoEm));
 },aoFalhar);
}

export async function responderReacao(campId,reacaoId,resposta,status="respondida"){
 if(!db||!campId||!reacaoId)return;
 await updateDoc(docReacao(campId,reacaoId),{status,resposta});
}

export async function removerReacaoPendente(campId,reacaoId){
 if(!db||!campId||!reacaoId)return;
 await deleteDoc(docReacao(campId,reacaoId));
}
