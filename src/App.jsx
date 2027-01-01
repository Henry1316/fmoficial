import React,{useState,useEffect,useRef} from 'react';
import {dicaSigla,dicaPericia,dicaTR,TERMOS} from './data/dicas.js';
import {lerPP} from './utils/especializacoes.js';
import {load,salvar,KEY} from './utils/storage.js';
import {useAuth} from './hooks/useAuth.js';
import {useNuvem,ROTULO_STATUS} from './hooks/useNuvem.js';
import {PERS,Emblema,Decoracao,Heroi,lerImagem,GaleriaRetrato,Bar} from './components/Visual.jsx';
import {ACC,ESPS,FEIT,CURA,DECO_TAB,INIT,ORIGENS,ATTRS,VIDA,PEN,CLAS,TRS,GRAUS,PERICIAS} from './data/regras.js';
import {num,bt,mod,sg,classeDe} from './utils/calc.js';
import {calcularBonus,APTS,ALVOS_BONUS,CATS_EXTRA} from './utils/bonus.js';
import Nucleos,{ehMutante,integridade} from './components/Nucleos.jsx';
import {novoId} from './utils/id.js';
import {ContaPainel} from './components/ContaPainel.jsx';
import ConviteCampanha from './components/ConviteCampanha.jsx';
import {Mestre} from './pages/Mestre.jsx';
import {UI} from './components/UI.jsx';
import renderCombate from './pages/Combate.jsx';
import renderShikigami from './pages/Shikigami.jsx';
import renderFeiticos from './pages/Feiticos.jsx';
import renderInventario from './pages/Inventario.jsx';
import renderHabilidades from './pages/Habilidades.jsx';
import renderVitalidade from './pages/Vitalidade.jsx';
import renderNotas from './pages/Notas.jsx';
import renderLevelUp from './pages/LevelUp.jsx';
import renderStatus from './pages/Status.jsx';
import renderWizard from './pages/Wizard.jsx';
import {fbMsg} from './lib/firebase.js';
import Topbar from './components/Topbar.jsx';
import MenuDrawer from './components/MenuDrawer.jsx';
import Inicio from './components/Inicio.jsx';
import Personagens from './components/Personagens.jsx';
import Referencias from './components/Referencias.jsx';
import AjudaModal from './components/AjudaModal.jsx';
import LegalModal from './components/LegalModal.jsx';
import {AvisoRolagens} from './components/FeedRolagens.jsx';
import IniciativaBar from './components/IniciativaBar.jsx';
import ReacaoPopup from './components/ReacaoPopup.jsx';
import NotifGojo from './components/NotifGojo.jsx';
import KoganeTour,{tourPendente,reiniciarTour} from './components/KoganeTour.jsx';
import {registrarRolagem} from './services/fichasService.js';

const WZ0={passo:0,metodo:"fixos",pool:[15,14,13,12,10,8],asg:{},pts:{FOR:10,DES:10,CON:10,INT:10,SAB:10,PRE:10},origem:"",cla:"",b21:{},bf:{},esp:"",chave:"INT",nome:"",nivel:1};

// Dicas automáticas: ao passar o mouse, um texto curto com sigla ou rótulo conhecido ganha title. Vale para todas as abas da ficha.
const APELIDOS={Def:"DEF",Defesa:"DEF",Estamina:"EST",Treino:"BT",Treinamento:"BT",Mod:"MOD"};
function dicaAuto(e){
 const el=e.target;if(!el||!el.getAttribute||["INPUT","SELECT","TEXTAREA","OPTION"].includes(el.tagName))return;
 const dono=el.closest("[title]");if(dono&&!dono.hasAttribute("data-dica"))return;
 const txt=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(" ").trim();
 if(!txt||txt.length>60)return;
 const ds=[...new Set((txt.match(/[A-Za-zÀ-ÿ]+/g)||[]).map(w=>{const k=APELIDOS[w]||w;return TERMOS[k]||(k===k.toUpperCase()&&k.length>1||APELIDOS[w]?dicaSigla(k):"")}).filter(Boolean))].slice(0,3);
 if(ds.length){el.setAttribute("title",ds.join("\n"));el.setAttribute("data-dica","")}
}

export default function App(){
 const [f,setF]=useState(load);
 const [res,setRes]=useState(null);
 const [hist,setHist]=useState([]);
 const [ui,setUi]=useState({});
 const uv=(k,d="")=>ui[k]??d,setU=(k,v)=>setUi(p=>({...p,[k]:v})),campo=(k,d="")=>({value:uv(k,d),onChange:e=>setU(k,e.target.value)});
 const [modo,setModo]=useState("normal");
 const [tab,setTab]=useState("ficha");
 const [tela,setTela]=useState("inicio"),[menu,setMenu]=useState(false);
 const [tour,setTour]=useState(tourPendente),[vezTour,setVezTour]=useState(0);
 const abrirTour=()=>{setMenu(false);reiniciarTour();setVezTour(v=>v+1);setTour(true)};
 // Leva à tela real de cada passo. Sem ficha pronta, os passos da ficha mostram a criação.
 const passoTour=id=>{
  if(id==="fichas"||id==="entrar")setTela("personagens");
  else if(id==="criar")setTela("campanhas");
  else if(id==="referencias")setTela("referencias");
  else if(["base","tecnica","itens","nivel"].includes(id)){setTela("ficha");setTab({tecnica:"feiticos",itens:"inv"}[id]||"ficha")}
 };
 const fecharTour=()=>setTour(false);
 const setMestre=v=>setTela(v?"campanhas":"personagens");
 useEffect(()=>{window.scrollTo(0,0)},[tela]);
 const [conta,setConta]=useState(false),{user,disponivel,entrarGoogle,sair}=useAuth(),nuvem=useNuvem(f,setF,user);
 const [busca,setBusca]=useState("");
 const [legal,setLegal]=useState(null);
 const [sub,setSub]=useState("base");
 const [fe,setFe]=useState({});
 const [fm,setFm]=useState({});
 const [bk,setBk]=useState("");
 const [nf,setNf]=useState(null);
 const [na,setNa]=useState(null);
 const [lv,setLv]=useState(null);
 const [faltam,setFaltam]=useState(null);
 const [avOk,setAvOk]=useState(false);
 useEffect(()=>{const lista=[...Object.keys(PERS).map(k=>"assets/personagens/"+k+".jpg"),...[...Object.keys(PERS),"familia"].map(k=>"assets/personagens/tinta/"+k+".webp")];let feitos=0;const bad=[];
  lista.forEach(u=>{const im=new Image();const fim=()=>{feitos++;if(feitos===lista.length)setFaltam({bad,total:lista.length})};im.onload=fim;im.onerror=()=>{bad.push(u);fim()};im.src=u})},[]);
 const [wz,setWz]=useState(WZ0);
 // Tema por especialização só dentro da ficha; fora dela (ou sem especialização) valem os padrões do index.css.
 useEffect(()=>{const r=document.documentElement,esp=f.pronto?f.esp:wz.esp,c=tela==="ficha"?ACC[esp]:null;
  ["--acc","--acc2","--accl"].forEach((k,i)=>c?r.style.setProperty(k,c[i]):r.style.removeProperty(k));
  if(c)r.dataset.tema=esp;else delete r.dataset.tema},[tela,f.esp,wz.esp,f.pronto]);
 useEffect(()=>{salvar(KEY,f)},[f]);
 // Desfazer PV/PE/EST/PP: só mudanças feitas por quem usa a ficha passam por setFD (nuvem e Mestre usam setF).
 const pend=useRef(null),ultimo=useRef(null);
 const quem=p=>[p.nome,p.origem,p.esp].join("|");
 const atualDe=(p,k)=>k==="pvt"?p.pvt||0:k==="pp"?(Array.isArray(p.pp)?p.pp[0]:p.pp):p[k]?.[0];
 const setFD=fn=>setF(p=>{const n=typeof fn==="function"?fn(p):fn;
  const ks=["pv","pe","est","pp","pvt"].filter(k=>atualDe(p,k)!==atualDe(n,k));
  if(ks.length){const x=pend.current;pend.current={antes:x?x.antes:p,ks:[...new Set([...(x?x.ks:[]),...ks])]}}
  return n});
 useEffect(()=>{const x=pend.current;if(!x)return;pend.current=null;
  const u=ultimo.current,junta=u&&Date.now()-u.t<5000&&u.quem===quem(f),orig=junta?{...u.orig}:{};
  x.ks.forEach(k=>{if(!(k in orig))orig[k]=x.antes[k]});
  const dono=quem(f);ultimo.current={t:Date.now(),quem:dono,orig};
  UI.toast(Object.keys(orig).map(k=>k.toUpperCase()).join(", ")+" alterado","ok",{chave:"desfazer",ms:5000,rotulo:"Desfazer",acao:()=>{ultimo.current=null;
   setF(p=>{if(quem(p)!==dono)return p;const n={...p};
    Object.entries(orig).forEach(([k,v])=>{if(k==="pvt")n.pvt=v;else if(k!=="pp")n[k]=[v[0],p[k][1]];else if(v===undefined)delete n.pp;else n.pp=v});
    return n})}})},[f]);
 const set=(k,v)=>setFD(p=>({...p,[k]:v}));
 const nivel=Math.max(1,Math.min(20,num(f.nivel)||1)),meio=Math.floor(nivel/2),B=bt(nivel),preparoMax=f.esp==="Especialista em Combate"?Math.max(0,nivel+mod(f.attrs.SAB)):0;
 const bn=calcularBonus(f,nivel,B),aptEf=k=>num((f.aptN||{})[k])+(bn.aptN[k]||0);
 const temEnergiaReversa=(f.habs||[]).some(h=>(h.k||"hab")==="apt"&&(h.n||"").toUpperCase().includes("ENERGIA REVERSA"));
 const aptControle=aptEf("Controle e Leitura"),feiticariaTreinada=(f.graus||{})["Feitiçaria"]>=1;
 const podeAprenderEnergiaReversa=nivel>=8&&aptControle>=3&&feiticariaTreinada;
 const M=a=>mod(f.attrs[a]);
 const bonusGrau=g=>g===2?B+Math.floor(B/2):g===1?B:0;
 const almaMax=ehMutante(f)?integridade(f):f.pv[1],almaAt=Math.min(almaMax,f.alma??almaMax),almaPct=almaMax?almaAt/almaMax:1,estadoAlma=almaAt<=0?"Destruída":almaPct>=.75?"Estável":almaPct>=.5?"Danificado":almaPct>=.25?"Instável":"Crítico",almaPen={"Estável":0,"Danificado":3,"Instável":6,"Crítico":8,"Destruída":8}[estadoAlma],almaCusto={"Estável":0,"Danificado":2,"Instável":3,"Crítico":5,"Destruída":5}[estadoAlma];

 // Envia a rolagem ao feed da campanha. Sem conta ou campanha não faz nada, e uma falha nunca trava a rolagem local.
 function publicar(r){
  if(!user||!f.campanha)return;
  try{
   const d20=!r.semD20&&typeof r.dado==="number",partes=r.partes||[],linhas=r.linhas||[],bonus=partes.reduce((t,p)=>t+p[1],0);
   const iDano=linhas.findIndex(l=>String(l).startsWith("Dano se acertar")),dano=iDano<0?null:Number(String(linhas[iDano]).split(": ").pop());
   const formula=d20?(r.dados?"2d20 ("+r.modo+")":"d20")+(bonus?" "+sg(bonus):""):r.semD20?(linhas[0]||"").replace(/ \[[^\]]*\]/g,""):"";
   const detalhe=[d20?"d20: "+r.dado+(r.dados?" ["+r.dados.join(", ")+"]":""):"",partes.map(([l,v])=>l+" "+sg(v)).join(", "),...linhas].filter(Boolean).join(" · ");
   const origem=r.nome.startsWith("TR ")?"tr":PERICIAS.some(p=>p[0]===r.nome)?"pericia":r.semD20?"dano":"ataque";
   registrarRolagem(f.campanha,{uid:user.uid,autor:f.nome||user.displayName||"Jogador",titulo:r.nome,formula,total:r.semTotal?null:r.total,detalhe,origem,dado:d20?r.dado:null,dano}).catch(()=>{});
  }catch(e){}
 }

 function rolar(nome,partes,aviso,silencioso){partes=[...partes,...(almaPen?[["Alma "+estadoAlma,-almaPen]]:[]),...((f.exaust||0)?[["Exaustão "+f.exaust,-f.exaust]]:[]),...(num(fm.sit)?[["Situacional",num(fm.sit)]]:[])];if(estadoAlma==="Crítico")aviso=(aviso?aviso+" ":"")+"Alma Crítica: role com desvantagem.";
  const d=()=>1+Math.floor(Math.random()*20);
  const a=d(),b=modo==="normal"?null:d();
  const dado=b===null?a:modo==="vantagem"?Math.max(a,b):Math.min(a,b);
  const total=dado+partes.reduce((s,p)=>s+p[1],0);
  const r={nome,dado,dados:b===null?null:[a,b],modo,partes,total,aviso};
  if(!silencioso)setRes(r);setHist(h=>[r,...h].slice(0,15));publicar(r);
  return r;
 }
 const d20r=()=>1+Math.floor(Math.random()*20);
 const rd=(expr,crit)=>{let tot=0,pt=[];String(expr||"").replace(/\s/g,"").replace(/([+-]?)(\d+)d(\d+)|([+-]?)(\d+)(?!d)/g,(m,s1,n,fc,s2,k)=>{if(n){const sgn=s1==="-"?-1:1,cnt=num(n)*(crit?2:1),rs=[];for(let i=0;i<cnt;i++)rs.push(1+Math.floor(Math.random()*num(fc)));tot+=sgn*rs.reduce((a,b)=>a+b,0);pt.push((s1==="-"?"−":"")+cnt+"d"+fc+" ["+rs.join(",")+"]")}else if(k){const v=(s2==="-"?-1:1)*num(k);tot+=v;pt.push(sg(v))}return m});return{tot,txt:pt.join(" ")}};
 const mostrar=(r)=>{setRes(r);setHist(h=>[r,...h].slice(0,15));publicar(r)};
 function atacar(nome,partes,dano,margem,extra){partes=[...partes,...(almaPen?[["Alma "+estadoAlma,-almaPen]]:[]),...((f.exaust||0)?[["Exaustão "+f.exaust,-f.exaust]]:[]),...(num(fm.sit)?[["Situacional",num(fm.sit)]]:[])];
  const a=d20r(),b=modo==="normal"?null:d20r();
  const dado=b===null?a:modo==="vantagem"?Math.max(a,b):Math.min(a,b);
  const crit=dado>=(margem||20),total=dado+partes.reduce((t,x)=>t+x[1],0);
  const linhas=[...(extra||[])];
  if(dano){const r=rd(dano,crit);linhas.push("Dano se acertar"+(crit?" (crítico: dados ×2)":"")+": "+r.tot,r.txt)}
  mostrar({nome,dado,dados:b===null?null:[a,b],modo,partes,total,linhas,tag:dado===20?"CRÍTICO — acerta sempre":crit?"CRÍTICO — acerta se igualar ou superar a Defesa":dado===1?"DESASTRE — erra sempre; o alvo pode atacar você como reação":null});
 }
 const modAt=k=>M(k);
 const rolaDano=(nome,expr)=>{const r=rd(expr,false);mostrar({nome,semD20:true,total:r.tot,partes:[],linhas:[r.txt]})};
 const partesBase=(attr,grau,outros,auto)=>[[`Mod. ${attr}`,M(attr)],["½ Nível",meio],...(grau?[[grau===2?"Treinamento (Mestre)":"Treinamento",bonusGrau(grau)]]:[]),...(outros?[["Outros",outros]]:[]),...(auto?[["Bônus automáticos",auto]]:[])];

 const espInfo=ESPS[f.esp]||[0,0];
 const limite=8+2*M("FOR"),ocup=f.itens.reduce((t,i)=>t+(+i.q||0)*(+i.e||0),0),sobre=ocup>limite,imposs=ocup>limite*2;
 const bonUni=f.itens.filter(i=>i.t==="uniforme"&&i.eq).reduce((t,i)=>t+num(i.def),0);
 const defesa=bn.defesa,atencao=bn.atencao;
 const tip=(...al)=>bn.fontes.filter(x=>al.includes(x.alvo)&&!x.manual&&!x.bloqueado).map(x=>sg(x.valor)+" "+x.origem).join("\n")||undefined;
 const nAtivos=bn.fontes.filter(x=>!x.manual&&!x.bloqueado).length;
 const GRP=[["treino","Treinamentos"],["aliado","Aliados"],["anat","Anatomia"],["item","Itens equipados"],["extra","Bônus extras"]];
 const extras=Array.isArray(f.bonusExtras)?f.bonusExtras:[],setEx=l=>set("bonusExtras",l),edEx=(id,p)=>setEx(extras.map(x=>x.id===id?{...x,...p}:x));
 const NOMES_EX={"Perícia":PERICIAS.map(p=>p[0]),"TR":TRS.map(t=>t[0]),"Aptidão":APTS},LBX="flex flex-col gap-1 text-xs text-gray-400",SELX="w-full min-h-[44px] bg-fm-sf2 border border-fm-lin rounded-lg px-2 text-sm";
 const D20=<svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 2l-4 9h8zM3 7l5 4M21 7l-5 4M8 11l4 11 4-11M3 17l5-6M21 17l-5-6"/></svg>;
 const DiceBtn=({onClick})=><button onClick={onClick} title="Rolar d20" className="p-1.5 rounded-lg bg-fm-acc hover:bg-fm-acc2 active:scale-95 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fm-acc2">{D20}</button>;


 const CARD="bg-fm-sf border border-fm-lin rounded-xl p-3";
 const BTN="px-3 py-1 rounded-lg bg-fm-sf2 hover:bg-fm-lin text-sm transition-colors";
 const PRI="px-3 py-1 rounded-lg bg-fm-acc hover:bg-fm-acc2 text-sm text-white transition-colors disabled:bg-fm-sf2 disabled:text-gray-500";
 const upd=(id,patch)=>set("itens",f.itens.map(i=>i.id===id?{...i,...patch}:i));


 const controles=<div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
  <div className="inline-flex p-0.5 rounded-full bg-fm-sf2 border border-fm-lin">{["desvantagem","normal","vantagem"].map(m=><button key={m} aria-pressed={modo===m} onClick={()=>setModo(m)} className={"min-h-[40px] px-3 rounded-full capitalize "+(modo===m?"bg-fm-acc text-white":"text-gray-300")}>{m}</button>)}</div>
  <label className="flex items-center gap-2" title="Somado em todas as rolagens de d20">+X<input type="number" className="w-20 min-h-[40px] text-base text-center tabular-nums" placeholder="0" value={fm.sit??""} onChange={e=>setFm({...fm,sit:e.target.value})}/></label>
  {num(fm.sit)!==0&&<button className="min-h-[40px] px-2 text-fm-acc2 font-semibold" onClick={()=>setFm({...fm,sit:""})}>Zerar</button>}
 </div>;
 const Combate=(...args)=>renderCombate({controles,bn,f,nivel,M,meio,B,atacar,rd,mostrar,fm,set,CARD,DiceBtn,setFm,hist,PRI,setF:setFD,BTN,rolar,setNa,na,setTab,bonusGrau,partesBase},...args);


 const Shiki=(...args)=>renderShikigami({f,set,CARD,PRI,setF:setFD,BTN,setTab,fm,setFm,DiceBtn,atacar,rd,mostrar,rolar},...args);
 const CombateRaiz=()=>{const cs=fm.cs||"ataques",n=(f.shiki||[]).length;
  return <div className="space-y-4"><div className="grid grid-cols-2 gap-1 p-1 bg-fm-sf border border-fm-lin rounded-full">{[["ataques","Ataques"],["shiki","Shikigamis"+(n?" ("+n+")":"")]].map(([k,t])=><button key={k} onClick={()=>setFm({...fm,cs:k})} className={"min-h-[44px] rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fm-acc2 "+(cs===k?"bg-fm-acc text-white":"text-gray-300 hover:bg-fm-sf2")}>{t}</button>)}</div>{cs==="shiki"?Shiki():Combate()}</div>};
 const defFe=(nv,tipo)=>{const T=FEIT[nv];return{custo:tipo==="marcial"?0:T[1],alcance:T[5]+" m",area:tipo==="area"&&T[6]?T[6]+" m":"",dano:tipo==="tr"?T[2]:tipo==="atq"?T[3]:tipo==="area"?(T[4]||T[2]):tipo==="cura"&&CURA[nv]?CURA[nv][0]:"",rec:tipo==="marcial"?"Estamina":"PE"}};
 const addSp=(b)=>set("spells",[...f.spells,{...b,classe:classeDe(b),id:novoId(),fonte:b.fonte||"livro"}]);
 const Feiticos=(...args)=>renderFeiticos({controles,nivel,f,meio,M,fm,set,setF:setFD,mostrar,setTab,setFm,rd,atacar,B,PRI,addSp,nf,BTN,setNf,defFe,CARD,campo,uv,setU},...args);

 const Inventario=(...args)=>renderInventario({fm,nivel,set,f,M,meio,B,atacar,ocup,limite,CARD,imposs,sobre,bonUni,setFm,PRI,upd,DiceBtn},...args);

 const Habilidades=(...args)=>renderHabilidades({busca,fe,f,fm,set,setSub,sub,nivel,podeAprenderEnergiaReversa,setFe,setBusca,setFm,BTN,setF:setFD},...args);

 const Vitalidade=(...args)=>renderVitalidade({bn,f,uv,d20r,mostrar,set,setF:setFD,CARD,PRI,BTN,campo,almaPen,estadoAlma,almaAt,almaMax,rolar,partesBase,B,setU,nivel,ui},...args);
const Notas=(...args)=>renderNotas({f,set,CARD,BTN,setBk,PRI,setF,bk},...args);



 const Aviso=()=>faltam&&faltam.bad.length>0&&!avOk?<div className="fixed bottom-2 left-2 right-2 z-50 max-w-xl mx-auto bg-amber-900/95 border border-amber-500 rounded-xl p-3 text-xs text-amber-100 shadow-xl">
  <div className="flex justify-between gap-2"><b>Imagens não encontradas ({faltam.bad.length} de {faltam.total})</b><button className="underline" onClick={()=>setAvOk(true)}>fechar</button></div>
  <p className="mt-1">O app procurou estes arquivos e não achou. Confira se a pasta <b>assets</b> foi enviada junto com o index.html e se nomes e extensões são idênticos (maiúsculas contam).</p>
  <p className="mt-1 break-all">Endereço esperado, por exemplo: {new URL(faltam.bad[0],location.href).href}</p>
  <details className="mt-1"><summary className="cursor-pointer">Ver lista completa</summary><ul className="mt-1 max-h-40 overflow-y-auto">{faltam.bad.map(u=><li key={u} className="break-all">{u}</li>)}</ul></details></div>:null;
 const Avatar=(sz)=>f.retrato?<img src={f.retrato} alt="" style={{width:sz,height:sz,borderColor:"var(--acc)"}} className="selo rounded-full object-cover object-top bg-white shrink-0"/>:<span style={{width:sz,height:sz,color:"var(--acc)",borderColor:"var(--acc)"}} className="selo rounded-full bg-fm-sf flex items-center justify-center shrink-0"><Emblema k={f.esp} s={Math.round(sz*0.6)}/></span>;
 const LevelUp=(...args)=>renderLevelUp({lv,f,nivel,setF,setLv,BTN,B,PRI},...args);
 const NAVI={ficha:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-4 3.6-6 7-6s6.2 2 7 6"/>',combate:'<path d="M5 4l14 14M19 4L5 18M3 6l3-3M21 6l-3-3M7 20l-3-3M17 20l3-3"/>',feiticos:'<circle cx="12" cy="12" r="2"/><path d="M12 7a5 5 0 1 1-5 5M12 2.5a9.5 9.5 0 1 1-9.5 9.5"/>',pessoa:'<rect x="5" y="8" width="14" height="12" rx="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',notas:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>'},GRUPOS=[{id:"ficha",nome:"Ficha",tabs:[["ficha","Resumo"],["pericias","Perícias"]]},{id:"combate",nome:"Combate",tabs:[["combate","Ataques e Shikigamis"],["vida","Vida e Alma"]]},{id:"feiticos",nome:"Feitiços",tabs:[["feiticos","Feitiços"]]},{id:"pessoa",nome:"Personagem",tabs:[["hab","Habilidades"],["inv","Inventário"],["prog","Evolução"],...(ehMutante(f)?[["nuc","Núcleos"]]:[])]},{id:"notas",nome:"Notas",tabs:[["notas","Notas"]]}],
grupoAtual=GRUPOS.find(g=>g.tabs.some(t=>t[0]===tab))||GRUPOS[0],irTab=k=>{setTab(k);try{window.scrollTo({top:0})}catch(e){}};
const Status=(...args)=>renderStatus({bn,Avatar,f,nivel,temEnergiaReversa,set,preparoMax,almaPen,almaCusto,estadoAlma,defesa,setLv},...args);

 const Wizard=(...args)=>renderWizard({wz,setWz,setF,setTab,Aviso,setMestre,setConta,user,CARD,PRI,BTN,set},...args);

 const PainelConta=conta?<ContaPainel user={user} nuvem={nuvem} f={f} mestre={null} onFechar={()=>setConta(false)}/>:null;
 const entrar=async()=>{if(!disponivel){setConta(true);return}try{await entrarGoogle();setTela("personagens")}catch(e){UI.toast(fbMsg(e),"erro")}};
 const sairConta=async()=>{try{await sair();setTela("inicio")}catch(e){UI.toast(fbMsg(e),"erro")}};
 const abrirFicha=()=>{setTab("ficha");setTela("ficha")};
 const novoPersonagem=()=>{setWz(WZ0);abrirFicha()};
 const ativa=f.pronto?{nome:f.nome,esp:f.esp,origem:f.origem,nivel,retrato:f.retrato,pv:Math.min(f.pv[0],bn.pvMax)+"/"+bn.pvMax,
  recurso:f.esp==="Restringido"?["Estamina",Math.min(f.est[0],bn.estMax)+"/"+bn.estMax]:["PE",Math.min(f.pe[0],bn.peMax)+"/"+bn.peMax]}:null;
 // Topbar, menu e painel de conta ficam sempre montados; só o conteúdo muda.
 const moldura=conteudo=><>
  <Topbar usuario={user} onMenu={()=>setMenu(true)} onInicio={()=>setTela("inicio")} onEntrar={entrar} onPersonagens={()=>setTela("personagens")} onTutorial={abrirTour}/>
  <MenuDrawer aberto={menu} tela={tela==="ficha"?"personagens":tela} usuario={user} onFechar={()=>setMenu(false)} onNavegar={setTela} onSair={sairConta}/>
  {PainelConta}
  {!tour&&<NotifGojo user={user}/>}
  <ConviteCampanha user={user} nuvem={nuvem} f={f} disponivel={disponivel} onConta={()=>setConta(true)}/>
  {user&&f.campanha&&tela!=="campanhas"&&<AvisoRolagens codigo={f.campanha} uid={user.uid}/>}
  {user&&f.campanha&&f.pronto&&tela!=="campanhas"&&<ReacaoPopup key={f.campanha+user.uid} codigo={f.campanha} uid={user.uid} f={f} bn={bn} nivel={nivel} M={M} setF={setFD} rolar={rolar} partesBase={partesBase} modo={modo} setModo={setModo}/>}
  {nuvem.mestre.aviso&&<div role="alert" className="fixed left-3 right-3 top-[68px] z-50 mx-auto max-w-2xl rounded-[2px] border border-[#27272a] border-l-4 border-l-fm-acc bg-[#121214] p-4 text-sm text-[#f2efe9] font-['IBM_Plex_Sans',sans-serif]">
   <p className="break-words"><b>O Mestre alterou sua ficha:</b> {nuvem.mestre.aviso.resumo}</p>
   {nuvem.mestre.outraFicha&&<p className="mt-1 text-[#9b968e]">A alteração é de outra ficha sua. Abra a ficha vinculada à campanha para aplicar.</p>}
   <div className="mt-3 flex flex-wrap gap-2"><button disabled={nuvem.mestre.outraFicha} onClick={()=>{const m=nuvem.mestre.aplicar();if(m)UI.toast(m)}} className="min-h-[44px] rounded-[2px] bg-fm-acc px-4 font-semibold disabled:opacity-40">Aplicar alterações</button><button onClick={nuvem.mestre.ignorar} className="min-h-[44px] rounded-[2px] border border-[#27272a] px-4 font-semibold">Ignorar</button></div>
  </div>}
  <main className="pt-[60px] pb-16 sm:pb-0">{conteudo}</main>
  <footer className="border-t border-[#27272a] bg-fm-bg px-4 pt-4 pb-24 sm:px-20 sm:pb-4 font-['IBM_Plex_Sans',sans-serif] text-xs text-[#9b968e]">
   <div className="mx-auto flex max-w-5xl flex-col items-center gap-1 text-center sm:flex-row sm:justify-between">
    <p>F&amp;M: Feiticeiros · Projeto de fã sem fins lucrativos</p>
    <div className="flex flex-wrap justify-center gap-x-4">
     {[["privacidade","Política de Privacidade"],["termos","Termos de Uso"]].map(([k,t])=><button key={k} type="button" onClick={()=>setLegal(k)} className="min-h-[44px] underline underline-offset-4 hover:text-[#f2efe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-fm-acc">{t}</button>)}
    </div>
   </div>
  </footer>
  {!tour&&!menu&&!conta&&!res&&!lv&&!legal&&<button type="button" onClick={abrirTour} className="fixed left-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] z-[35] flex min-h-[44px] items-center gap-2 rounded-full border border-[#6366f1] bg-[#171a21] py-1 pl-1.5 pr-4 text-xs font-semibold text-gray-100 shadow-lg shadow-black/50 hover:bg-[#262b36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]">
   <span aria-hidden="true" className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#d4a72c] text-sm font-bold text-[#171a21]">K<img src="/kogane.png" alt="" onError={e=>{e.currentTarget.style.display="none"}} className="absolute inset-0 h-full w-full object-cover"/></span>
   Kogane, vem aqui de novo
  </button>}
  {tour&&<KoganeTour key={vezTour} onPasso={passoTour} onFechar={fecharTour}/>}
  <LegalModal aberto={!!legal} abaInicial={legal||"privacidade"} onFechar={()=>setLegal(null)}/>
  <AjudaModal oculto={tour||menu||conta||!!res||!!lv||!!legal}/>
 </>;
 if(tela==="inicio")return moldura(<Inicio usuario={user} onEntrar={entrar} onContinuar={()=>setTela("personagens")} onNavegar={setTela}/>);
 if(tela==="personagens")return moldura(<div data-tour="fichas"><Personagens usuario={user} nuvem={nuvem} ativa={ativa} onAcessar={abrirFicha} onNovo={novoPersonagem} onConta={()=>setConta(true)}/></div>);
 if(tela==="campanhas")return moldura(<Mestre onSair={()=>setMestre(false)}/>);
 if(tela==="referencias")return moldura(<Referencias/>);
 if(!f.pronto)return moldura(<div data-tour="wizard">{Wizard()}</div>);
 return moldura(<><Decoracao key={tab} par={DECO_TAB[tab]||DECO_TAB.ficha}/>{Aviso()}<div onMouseOver={dicaAuto} className="palco max-w-5xl mx-auto p-3 sm:p-5 space-y-4">
  <Heroi><header className="flex flex-wrap items-center justify-between gap-3">
   <div className="flex items-center gap-3">{Avatar(56)}<div><h1 className="jp text-2xl sm:text-3xl font-extrabold tracking-tight"><span className="text-fm-acc2">F&amp;M:</span> Feiticeiros</h1><p className="text-xs text-gray-300">{f.nome||"Feiticeiro sem nome"}{f.esp?" · "+f.esp:""}{f.nivel?" · Nível "+f.nivel:""}</p></div></div>
   <div className="flex flex-wrap items-center gap-2 text-sm">
    <span className="text-gray-400">Rolagem:</span>
    <div className="inline-flex p-0.5 rounded-full bg-fm-sf2 border border-fm-lin">{["desvantagem","normal","vantagem"].map(m=><button key={m} onClick={()=>setModo(m)} className={"min-h-[32px] px-3 rounded-full capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fm-acc2 "+(modo===m?"bg-fm-acc text-white":"text-gray-300 hover:text-white")}>{m}</button>)}</div>
    {num(fm.sit)!==0&&<button className="px-2 py-1 rounded-full bg-fm-acc text-white text-xs" title="Toque para zerar o bônus situacional" onClick={()=>setFm({...fm,sit:""})}>{sg(num(fm.sit))} ✕</button>}
    <button onClick={()=>setConta(true)} className="px-3 py-1.5 rounded-full bg-fm-sf2 border border-fm-lin hover:bg-fm-lin text-emerald-300 inline-flex items-center gap-1.5 transition-colors">{user&&user.photoURL&&<img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="w-4 h-4 rounded-full"/>}{user?(user.displayName||user.email||"Conta").split(/[ @]/)[0]:"Entrar"}</button>
    {user&&<span role="status" aria-live="polite" className={"text-[11px] "+(nuvem.status==="erro"?"text-red-300":nuvem.status==="offline"?"text-amber-300":"text-gray-400")}>{ROTULO_STATUS[nuvem.status]}</span>}
     <button data-tour="mestre" onClick={()=>setMestre(true)} className="px-3 py-1.5 rounded-full bg-fm-sf2 border border-fm-lin hover:bg-fm-lin text-fm-acc2 transition-colors">Modo Mestre</button>
    <button onClick={async()=>{if(await UI.confirm("Refazer a criação do personagem? Atributos, origem e especialização serão redefinidos."))set("pronto",false)}} className="px-3 py-1.5 rounded-full bg-fm-sf2 border border-fm-lin hover:bg-fm-lin text-fm-acc2 transition-colors">Refazer criação</button>
    <button onClick={async()=>{if(await UI.confirm("Apagar toda a ficha?")){setF(INIT);setHist([])}}} className="px-3 py-1.5 rounded-full bg-fm-sf2 border border-fm-lin hover:bg-fm-lin text-red-300 transition-colors">Limpar</button>
   </div>
  </header></Heroi>

 <div className="sticky top-[60px] z-30 bg-fm-bg/95 pb-1 pt-1 space-y-1">{Status()}
  {user&&f.campanha&&<IniciativaBar codigo={f.campanha} uid={user.uid}/>}
  <nav data-tour="abas" className="navprinc grid grid-cols-5 gap-1 p-1 bg-fm-sf border border-fm-lin rounded-2xl" aria-label="Seções do site">
   {GRUPOS.map(g=>{const ativo=g.id===grupoAtual.id,alerta=g.id==="combate"&&f.pv[0]<=0;return <button key={g.id} onClick={()=>irTab(ativo?tab:g.tabs[0][0])} aria-current={ativo?"page":undefined} className={"relative min-h-[44px] px-1 rounded-xl text-[11px] sm:text-sm font-semibold leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fm-acc2 "+(ativo?"bg-fm-acc text-white":"text-gray-300 hover:bg-fm-sf2")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{__html:NAVI[g.id]}}/><span>{g.nome}</span>{alerta&&<span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500" title="PV 0: veja Vida e Alma"/>}</button>})}
   </nav>
  {grupoAtual.tabs.length>1&&<div className="flex gap-1 p-1 bg-fm-sf border border-fm-lin rounded-full">{grupoAtual.tabs.map(([k,n])=><button key={k} onClick={()=>irTab(k)} className={"flex-1 min-h-[44px] px-2 rounded-full text-xs sm:text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fm-acc2 "+(tab===k?"bg-fm-acc text-white font-semibold":"text-gray-300 hover:bg-fm-sf2")}>{n}</button>)}</div>}
  </div>
  {tab==="combate"&&CombateRaiz()}{tab==="vida"&&Vitalidade("vida")}{tab==="prog"&&Vitalidade("prog")}{tab==="feiticos"&&Feiticos()}{tab==="inv"&&<div data-tour="inventario">{Inventario()}</div>}{tab==="hab"&&Habilidades()}{tab==="notas"&&Notas()}{tab==="nuc"&&ehMutante(f)&&<Nucleos f={f} setF={setFD} nivel={nivel}/>}
  {tab==="ficha"&&<>
  <section className="flex items-center gap-3 bg-fm-sf border border-fm-lin rounded-xl p-3">{Avatar(64)}<div className="text-sm space-y-1 min-w-0"><div className="flex flex-wrap gap-2"><label className="cursor-pointer px-3 py-1 rounded-lg bg-fm-sf2 hover:bg-fm-lin text-sm transition-colors">Enviar retrato<input type="file" accept="image/*" className="hidden" onChange={e=>lerImagem(e.target.files[0],d=>set("retrato",d))}/></label>{f.retrato&&<button className="px-3 py-1 rounded-lg bg-fm-sf2 hover:bg-fm-lin text-red-300 text-sm transition-colors" onClick={()=>set("retrato","")}>Remover</button>}</div><p className="text-xs text-gray-500">Envie uma imagem sua ou escolha um personagem abaixo. O retrato fica salvo só neste navegador. Sem retrato, aparece o emblema da especialização.</p><GaleriaRetrato atual={f.retrato} onPick={v=>set("retrato",v)}/></div></section>
  <section data-tour="base" className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-fm-sf border border-fm-lin rounded-xl p-3">
   <label className="col-span-2 text-xs text-gray-400">Nome do Personagem<input className="w-full text-base" value={f.nome} onChange={e=>set("nome",e.target.value)}/></label>
   <label className="text-xs text-gray-400">Nível (1-20)<input type="number" min="1" max="20" className="w-full text-base tabular-nums" value={f.nivel} onChange={e=>set("nivel",e.target.value)}/></label>
   <label className="text-xs text-gray-400">Origem<select className="w-full text-base" value={f.origem} onChange={e=>setF(p=>({...p,origem:e.target.value,cla:"",esp:e.target.value==="Restringido"?"Restringido":p.esp}))}><option value="">—</option>{Object.keys(ORIGENS).map(k=><option key={k}>{k}</option>)}</select></label>
   <label className="col-span-2 text-xs text-gray-400">Especialização
    <select className="w-full text-base" value={f.esp} onChange={e=>set("esp",e.target.value)}>{Object.keys(ESPS).map(k=><option key={k}>{k}</option>)}</select></label>
   <div className="col-span-2 flex gap-2 items-end">
   <label className="flex flex-col text-xs text-gray-400 w-28 shrink-0 whitespace-nowrap">Atrib. chave<select className="w-full text-base" value={f.chave} onChange={e=>set("chave",e.target.value)}>{ATTRS.map(([k])=><option key={k}>{k}</option>)}</select></label>
    <button className="flex-1 text-xs min-h-[44px] rounded-lg bg-fm-sf2 hover:bg-fm-lin px-3 py-2 transition-colors" title="PV: fixo do 1º nível + valor fixo por nível + CON. PE: valor da especialização por nível (+ mod. chave uma vez). Bônus de treinamento, aliados e anatomia ficam fora da base e são somados à parte; os valores atuais são enchidos até o máximo com bônus." onClick={()=>{const [v1,,fx]=VIDA[f.esp],c=M("CON"),pv=v1+c+(nivel-1)*(fx+c),pn=PEN[f.esp],pe=f.esp==="Restringido"?0:pn*nivel+(["Especialista em Técnica","Controlador","Suporte"].includes(f.esp)?M(f.chave):0),es=f.esp==="Restringido"?4*nivel:f.est[1];const b2=calcularBonus({...f,pv:[pv,pv],pe:[pe,pe],est:[es,es]},nivel,B);setF(p=>({...p,pv:[b2.pvMax,pv],pe:[b2.peMax,pe],est:[b2.estMax,es]}))}}>Calcular PV/PE/Estamina máx.</button>
   </div>
  </section>

  <section className="bg-fm-sf border border-fm-lin rounded-xl p-3 space-y-3">
   <b className="text-fm-acc2 text-sm">Atributos e níveis de aptidão</b>
   <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">{ATTRS.map(([k])=><div key={k} className="bg-fm-sf2 rounded-lg p-2"><div className="text-xs text-gray-400">{k}</div><div className="text-lg font-bold tabular-nums">{f.attrs[k]}</div><div className="text-xs text-fm-acc2 tabular-nums">{sg(M(k))}</div></div>)}</div>
   <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">{["Aura","Controle e Leitura","Domínio","Barreira","Energia Reversa"].map(k=><label key={k} className="bg-fm-sf2 rounded-lg p-2 text-center block"><div className="text-[11px] text-gray-400">{k}</div><input aria-label={"Nível de aptidão: "+k} type="number" min="0" max="5" step="1" className="w-full text-center text-lg font-bold tabular-nums bg-transparent border border-fm-lin rounded mt-1" value={num((f.aptN||{})[k])} onChange={e=>set("aptN",{...(f.aptN||{}),[k]:Math.max(0,Math.min(5,num(e.target.value)))})}/><div className="text-[10px] text-gray-500">{bn.aptN[k]?<span className="text-fm-acc2">{"+"+bn.aptN[k]+" bônus = "+aptEf(k)+" de 5"}</span>:"de 5"}</div></label>)}</div>
   <p className="text-xs text-gray-400">Energia Reversa: requer nível 8, Controle e Leitura 3 e Feitiçaria Treinada. {podeAprenderEnergiaReversa?"Pré-requisitos atendidos.":"Pré-requisitos ainda não atendidos."}</p>
  </section>

  {ORIGENS[f.origem]&&<section className="bg-fm-sf border border-fm-lin rounded-xl p-3 text-sm space-y-1">
   <div><b className="text-fm-acc2">{f.origem}</b> — <span className="text-gray-400">Atributos: {ORIGENS[f.origem][0]}</span></div>
   <p className="text-gray-300">{ORIGENS[f.origem][1]}</p>
   {f.origem==="Herdado"&&<div className="pt-1">
    <select className="text-base" value={f.cla} onChange={e=>set("cla",e.target.value)}><option value="">Escolha o clã</option>{Object.keys(CLAS).map(k=><option key={k}>{k}</option>)}</select>
    {CLAS[f.cla]&&<div className="mt-2"><span className="text-gray-400">Atributos: {CLAS[f.cla][0]}</span><p className="text-gray-300">{CLAS[f.cla][1]}</p></div>}
   </div>}
  </section>}

 <section className="grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-2">
   <div className="grid" title={dicaSigla("PV")}><Bar label="PV — Pontos de Vida" color="#ef4444" val={[Math.min(f.pv[0],bn.pvMax),bn.pvMax]} onChange={v=>set("pv",[v[0],Math.max(0,v[1]-bn.bonus.pv)])}/></div>
   <div className="grid" title={dicaSigla(f.esp==="Restringido"?"EST":"PE")}>{f.esp==="Restringido"?<Bar label="Estamina" color="#f59e0b" val={[Math.min(f.est[0],bn.estMax),bn.estMax]} onChange={v=>set("est",[v[0],Math.max(0,v[1]-bn.bonus.est)])}/>:<Bar label="PE — Energia Amaldiçoada" color="#8b5cf6" val={[Math.min(f.pe[0],bn.peMax),bn.peMax]} onChange={v=>set("pe",[v[0],Math.max(0,v[1]-bn.bonus.pe)])}/>}</div>
   {f.esp==="Especialista em Combate"&&<div className="grid" title={dicaSigla("PP")}><Bar label="PP — Pontos de Preparo" color="#f97316" val={[lerPP(f.pp,preparoMax),preparoMax]} onChange={v=>set("pp",[Math.max(0,Math.min(preparoMax,v[0])),preparoMax])}/></div>}
  </section>

  <section className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
   {[["Bônus Treino",sg(B),dicaSigla("BT")],["Defesa",defesa,[dicaSigla("DEF"),tip("Defesa")].filter(Boolean).join("\n")],["Atenção",atencao,tip("Atenção","Perícia: Percepção")],["Deslocamento",bn.desloc+" m",tip("Deslocamento")],["Integridade Alma",almaAt+"/"+almaMax,undefined],["Iniciativa",sg(bn.iniciativa),tip("Iniciativa")]].map(([l,v,t])=>
    <div key={l} title={t} className="bg-fm-sf border border-fm-lin rounded-xl p-2"><div className="text-[11px] text-gray-400">{l}</div><div className="text-xl font-bold tabular-nums">{v}</div></div>)}
  </section>
  <div className="flex flex-wrap gap-3 text-xs text-gray-400 items-center">
   <label>Outros Defesa <input type="number" className="w-14 tabular-nums" value={f.defOutros} onChange={e=>set("defOutros",e.target.value)}/></label>
   <label>Outros Iniciativa <input type="number" className="w-14 tabular-nums" value={f.iniOutros} onChange={e=>set("iniOutros",e.target.value)}/></label>
   <label>Deslocamento (m) <input type="number" className="w-14 tabular-nums" value={f.desloc} onChange={e=>set("desloc",num(e.target.value))}/></label>
   <span className="flex items-center gap-1">Rolar Iniciativa <DiceBtn onClick={()=>rolar("Iniciativa",[["Mod. DES",M("DES")],...(num(f.iniOutros)?[["Outros",num(f.iniOutros)]]:[]),...(bn.bonus.iniciativa?[["Bônus automáticos",bn.bonus.iniciativa]]:[])])}/></span>
  </div>
  {bn.fontes.length>0&&<details className="bg-fm-sf border border-fm-lin rounded-xl p-3 text-xs">
   <summary className="cursor-pointer font-semibold text-fm-acc2">Bônus automáticos ({nAtivos}{bn.fontes.length>nAtivos?" · "+(bn.fontes.length-nAtivos)+" pendente(s)":""})</summary>
   <p className="text-gray-400 mt-2">Somados aos valores exibidos e às rolagens sem alterar os campos base da ficha. Treinamentos, aliados e anatomia: Personagem &gt; Evolução · itens: Inventário · extras: painel logo abaixo.</p>
   <div className="mt-2 space-y-2">{GRP.map(([g,t])=>{const l=bn.fontes.filter(x=>(x.chave||"").split(":")[0]===g);return l.length>0&&<div key={g}><div className="font-semibold text-gray-400">{t}</div>
    <ul className="mt-1 space-y-1">{l.map((x,i)=><li key={i} className={x.manual||x.bloqueado?"text-amber-300":"text-gray-300"}>{x.manual||x.bloqueado?<>{x.origem}: {x.nota}</>:<><b className="tabular-nums text-fm-acc2">{sg(x.valor)}</b> {x.alvo} <span className="text-gray-500">— {x.origem}{g==="extra"?" ["+x.cat+"]":""}</span></>}</li>)}</ul></div>})}</div>
  </details>}
  <details className="bg-fm-sf border border-fm-lin rounded-xl p-3 text-xs">
   <summary className="cursor-pointer font-semibold text-fm-acc2">Bônus extras ativos ({extras.filter(x=>x.ativo!==false).length}/{extras.length})</summary>
   <div className="mt-2 space-y-2">
    <p className="text-gray-400">Bônus livres de Votos de Restrição, Habilidades, Talentos, Aptidões ou efeitos do Mestre. Só valem enquanto estiverem ativos. Perícia, TR e aptidão pedem o nome (aptidão chega no máximo a 5).</p>
    {extras.map(x=><div key={x.id} className={"bg-fm-sf2 rounded-lg p-2 space-y-2 "+(x.ativo===false?"opacity-60":"")}>
     <div className="flex items-center gap-2">
      <label className="flex items-center gap-2 text-gray-300 min-h-[44px] shrink-0"><input type="checkbox" style={{minWidth:"auto"}} checked={x.ativo!==false} onChange={e=>edEx(x.id,{ativo:e.target.checked})}/>Ativo</label>
      <input aria-label="Origem do bônus" className="flex-1 min-w-0 min-h-[44px] text-sm" placeholder="Origem (ex.: Voto de silêncio)" value={x.origem||""} onChange={e=>edEx(x.id,{origem:e.target.value})}/>
      <button aria-label="Remover bônus extra" className="min-h-[44px] min-w-[44px] text-red-300" onClick={()=>setEx(extras.filter(y=>y.id!==x.id))}>✕</button>
     </div>
     <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
      <label className={LBX}>Categoria<select className={SELX} value={x.cat||"Outro"} onChange={e=>edEx(x.id,{cat:e.target.value})}>{CATS_EXTRA.map(c=><option key={c}>{c}</option>)}</select></label>
      <label className={LBX}>Alvo<select className={SELX} value={x.alvo||"Defesa"} onChange={e=>edEx(x.id,{alvo:e.target.value,nome:""})}>{ALVOS_BONUS.map(c=><option key={c}>{c}</option>)}</select></label>
      {NOMES_EX[x.alvo]?<label className={LBX}>Nome<select className={SELX} value={x.nome||""} onChange={e=>edEx(x.id,{nome:e.target.value})}><option value="">Escolha</option>{NOMES_EX[x.alvo].map(n=><option key={n}>{n}</option>)}</select></label>:<span className="hidden sm:block"/>}
      <label className={LBX}>Valor<input type="number" step="0.5" className="w-full min-h-[44px] no-spin text-center tabular-nums" value={x.valor??""} onChange={e=>edEx(x.id,{valor:e.target.value})}/></label>
     </div>
    </div>)}
    <button className="px-3 min-h-[44px] rounded-lg bg-fm-sf2 hover:bg-fm-lin text-sm transition-colors" onClick={()=>setEx([...extras,{id:novoId(),origem:"",cat:"Voto",alvo:"Defesa",nome:"",valor:"1",ativo:true}])}>+ Bônus extra</button>
   </div>
  </details>

  <section>
   <h2 className="font-bold mb-2">Atributos</h2>
   <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
    {ATTRS.map(([k,n])=><div key={k} className="bg-fm-sf border border-fm-lin rounded-xl p-2 text-center">
     <div className="text-xs text-gray-400">{n}</div>
     <div className="text-2xl font-black text-fm-acc2 tabular-nums">{sg(M(k))}</div>
     <div className="flex items-center justify-center gap-1 mt-1">
      <button className="w-8 h-8 rounded-lg bg-fm-sf2 hover:bg-fm-lin transition-colors" onClick={()=>set("attrs",{...f.attrs,[k]:Math.max(1,f.attrs[k]-1)})}>−</button>
      <input type="number" className="w-12 text-center tabular-nums" value={f.attrs[k]} onChange={e=>set("attrs",{...f.attrs,[k]:Math.max(1,Math.min(30,num(e.target.value)))})}/>
      <button className="w-8 h-8 rounded-lg bg-fm-sf2 hover:bg-fm-lin transition-colors" onClick={()=>set("attrs",{...f.attrs,[k]:Math.min(30,f.attrs[k]+1)})}>+</button>
     </div>
     <div className="text-[11px] text-gray-500 mt-1">{k}</div>
    </div>)}
   </div>
  </section>

  <div className="grid md:grid-cols-2 gap-4">
   <section>
    <h2 className="font-bold mb-2" title={dicaSigla("TR")}>Testes de Resistência</h2>
    <div className="space-y-1">
     {TRS.map(([n,a])=>{const g=f.graus["TR:"+n]||0,o=num(f.outros["TR:"+n]);
      return <div key={n} title={"Teste de Resistência de "+n+"\n"+dicaTR(n)+"\n"+partesBase(a,g,o,bn.trs[n]).map(([l,v])=>l+" "+sg(v)).join("\n")} className="flex items-center gap-2 bg-fm-sf border border-fm-lin rounded-lg p-2">
       <button onClick={()=>set("graus",{...f.graus,["TR:"+n]:(g+1)%3})} className={"text-[11px] w-20 rounded-full py-1 transition-colors "+(g===2?"bg-amber-500 text-black":g===1?"bg-fm-acc text-white":"bg-fm-sf2 text-gray-400")}>{GRAUS[g]}</button>
       <div className="flex-1"><b>{n}</b> <span className="text-xs text-gray-400">({a})</span>{bn.trs[n]?<span className="text-[10px] text-fm-acc2"> auto {sg(bn.trs[n])}</span>:null}</div>
       <input type="number" title="Outros bônus" className="w-12 text-center tabular-nums" value={f.outros["TR:"+n]||0} onChange={e=>set("outros",{...f.outros,["TR:"+n]:e.target.value})}/>
       <span className="w-10 text-right font-bold tabular-nums">{sg(M(a)+meio+bonusGrau(g)+o+(bn.trs[n]||0))}</span>
       <DiceBtn onClick={()=>rolar("TR "+n,partesBase(a,g,o,bn.trs[n]))}/>
      </div>})}
    </div>
   </section>

   <section>
    <h2 className="font-bold mb-2">Histórico</h2>
    <div className="space-y-1 text-sm max-h-72 overflow-y-auto">
     {hist.length===0&&<p className="text-gray-500">Nenhuma rolagem ainda.</p>}
     {hist.map((h,i)=><div key={i} className="flex justify-between bg-fm-sf border border-fm-lin rounded-lg px-3 py-1.5">
      <span>{h.nome}</span><span className="text-gray-400 tabular-nums">{h.semD20?"dano":"d20 "+h.dado}{h.dados?` [${h.dados.join(",")}]`:""}</span><b className={"tabular-nums "+(h.dado===20?"text-emerald-400":h.dado===1?"text-red-400":"")}>{h.total}</b></div>)}
    </div>
   </section>
  </div>

  </>}
  {tab==="pericias"&&<>
  <section>
   <h2 className="font-bold mb-1">Perícias</h2>
   <p className="text-xs text-gray-400 mb-2">Clique no grau para alternar Destreinado → Treinado → Mestre. Bônus = Mod. do atributo + ½ nível + treinamento (Mestre = 1,5× o bônus) + outros.</p>
   <div className="grid md:grid-cols-2 gap-1">
    {PERICIAS.map(([n,a,req,comp])=>{const g=f.graus[n]||0,o=num(f.outros[n]),bloq=req&&g===0;
     return <div key={n} title={n+(bloq?" (exige treinamento)":"")+"\n"+dicaPericia(n)+"\n"+partesBase(a,g,o,bn.pericias[n]).map(([l,v])=>l+" "+sg(v)).join("\n")} className="flex items-center gap-2 bg-fm-sf border border-fm-lin rounded-lg p-2">
      <button onClick={()=>set("graus",{...f.graus,[n]:(g+1)%3})} className={"text-[11px] w-20 rounded-full py-1 transition-colors "+(g===2?"bg-amber-500 text-black":g===1?"bg-fm-acc text-white":"bg-fm-sf2 text-gray-400")}>{GRAUS[g]}</button>
      <div className="flex-1 leading-tight"><b>{n}</b> <span className="text-xs text-gray-400">({a})</span>
       <div className="text-[10px] text-gray-500">{req?"requer treino ":""}{comp?"· complementar":""}{bn.pericias[n]?<span className="text-fm-acc2">{" · auto "+sg(bn.pericias[n])}</span>:null}</div></div>
      <input type="number" title="Outros bônus" className="w-12 text-center tabular-nums" value={f.outros[n]||0} onChange={e=>set("outros",{...f.outros,[n]:e.target.value})}/>
      <span className="w-10 text-right font-bold tabular-nums">{sg(M(a)+meio+bonusGrau(g)+o+(bn.pericias[n]||0))}</span>
      <DiceBtn onClick={()=>rolar(n,partesBase(a,g,o,bn.pericias[n]),bloq?"Esta perícia exige treinamento segundo o livro.":null)}/>
     </div>})}
   </div>
  </section>
  </>}
  <p className="text-xs text-gray-500 pb-6">Salvo automaticamente neste navegador (localStorage).{user?" Também na nuvem ("+user.email+").":""} Regras: Feiticeiros &amp; Maldições v2.5.2.</p>

  {lv&&LevelUp()}
  {res&&<div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50" onClick={()=>setRes(null)}>
   <div className="bg-fm-sf border border-fm-acc rounded-2xl p-5 w-full max-w-sm text-center" onClick={e=>e.stopPropagation()}>
    <div className="text-sm text-gray-400">{res.nome}{res.modo&&res.modo!=="normal"&&" · "+res.modo}</div>
    <div className={"text-6xl font-black my-2 tabular-nums "+(res.total&&res.dado===20?"text-emerald-400":res.dado===1?"text-red-400":"text-white")}>{res.semTotal?"—":res.total}</div>
    {(res.tag||(res.dado===20?"20 natural!":res.dado===1?"1 natural":null))&&<div className={"text-sm font-bold "+(res.dado===1?"text-red-400":"text-emerald-400")}>{res.tag||(res.dado===20?"20 natural!":"1 natural")}</div>}
    
    <div className="mt-2 text-sm space-y-1">
     {!res.semD20&&<div>d20: <b className="tabular-nums">{res.dado}</b>{res.dados&&<span className="text-gray-400"> (dados: {res.dados.join(" e ")})</span>}</div>}
     {res.partes.map(([l,v],i)=><div key={i} className="text-gray-300">{l}: <b className="tabular-nums">{sg(v)}</b></div>)}
     {(res.linhas||[]).map((l,i)=><div key={"l"+i} className="text-fm-acc2">{l}</div>)}
    </div>
    {res.aviso&&<div className="mt-3 text-xs text-amber-300">{res.aviso}</div>}
    <button className="mt-4 min-h-[44px] px-5 rounded-xl bg-fm-acc hover:bg-fm-acc2 text-white transition-colors" onClick={()=>setRes(null)}>Fechar</button>
   </div>
  </div>}
 </div></>);
}
