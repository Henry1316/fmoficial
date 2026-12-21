import {collection,doc,getDoc,getDocs,setDoc,deleteDoc} from 'firebase/firestore';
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
export async function publicarNaCampanha(uid,ficha,dados,atualizado){
 if(!ficha.campanha)return;
 await setDoc(doc(db,"campanhas",ficha.campanha,"jogadores",uid),{uid,nome:ficha.nome||"",nivel:Number(ficha.nivel)||1,dados,atualizado});
}
export async function campanhaExiste(codigo){
 const d=await getDoc(doc(db,"campanhas",codigo));
 return d.exists()?{nome:d.data().nome||codigo}:null;
}
export const sairDaCampanha=(uid,codigo)=>deleteDoc(doc(db,"campanhas",codigo,"jogadores",uid));
