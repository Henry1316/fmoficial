import React,{useState,useEffect} from 'react';
import {collection,onSnapshot,query,where,getDocs,doc,getDoc} from 'firebase/firestore';
import {db,fbAtivo,fbMsg} from '../lib/firebase.js';
import {useAuth} from '../hooks/useAuth.js';
import {carregarMesa,salvar,load,MKEY} from '../utils/storage.js';
import {MFR,MPAT,PREC,PDIF,MGR,mnome,MBEST,MORI,MSUBS,MARQ,MNOM,MTEMAS,MPRIM,MSOBR,MTRS,MMOD,MTIPOS,MPATI,MDIFS,MTAMS,MTIPO,MKL,mquota,mgrau,MCONDLV,MCONDS,MVS} from '../data/mestre.js';
import {muid,d20v,d20m,mpdados,rolaExpr,macao,mtr,malma,morigem,mgerar,mdefault,mpreencher,mfix,MR} from '../utils/mestre.js';
import {UI} from '../components/UI.jsx';
import {num,sg,mod} from '../utils/calc.js';
import {ContaPainel} from '../components/ContaPainel.jsx';
import {ATTRS} from '../data/regras.js';
import {DB} from '../data/index.js';
import {FichaMestreModal} from '../components/FichaMestreModal.jsx';
import {Catalogo} from '../components/Catalogo.jsx';
import {BTN as BOTAO,BTN_PRIMARIO,CORPO,TITULO} from '../components/estilo.js';
import {capaDe,salvarCapaCampanha,ouvirRolagens,publicarIniciativa} from '../services/fichasService.js';
import {montarIniciativa,planoIniciativa} from '../utils/iniciativa.js';
import ReacaoMestre from '../components/ReacaoMestre.jsx';
import EscudoMestre from '../components/EscudoMestre.jsx';
import {resumoCond} from '../data/dicas.js';

const CAPA_LARGURA=800,CAPA_LIMITE=400*1024;
// "Sangrando" é o nome salvo nas mesas; em dicas.js a condição se chama "Sangramento".
const resumo=c=>resumoCond(c==="Sangrando"?"Sangramento":c);
const nomeBase=n=>(n||"").replace(/( \(cópia\)| #\d+| \d+)+$/,"")||n||"";

// Reduz a imagem para até 800px de largura e converte em JPEG (data URL).
const comprimirCapa=file=>new Promise((ok,falha)=>{
 const r=new FileReader();
 r.onerror=()=>falha(new Error("Não foi possível ler o arquivo."));
 r.onload=()=>{const im=new Image();
  im.onerror=()=>falha(new Error("Não foi possível abrir essa imagem. Tente JPG ou PNG."));
  im.onload=()=>{const z=Math.min(1,CAPA_LARGURA/im.width),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*z));c.height=Math.max(1,Math.round(im.height*z));
   const x=c.getContext("2d");x.fillStyle="#0b0b0c";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
   const url=c.toDataURL("image/jpeg",.72);
   // O que vai para o Firestore é o texto, então o limite vale para o tamanho dele.
   if(url.length>CAPA_LIMITE)falha(new Error("A imagem ficou com mais de 400 KB mesmo reduzida. Escolha uma menor ou recorte antes."));else ok(url)};
  im.src=r.result};
 r.readAsDataURL(file);
});

// Usar com key={src}, para tentar de novo quando o endereço mudar.
function Capa({src,nome,className,onFalha}){
 const [quebrou,setQuebrou]=useState(false);
 if(src&&!quebrou)return <img src={src} alt="" onError={()=>{setQuebrou(true);onFalha&&onFalha()}} className={"block object-cover rounded-[2px] border border-[#27272a] "+className}/>;
 return <div aria-hidden={!quebrou} className={"flex flex-col items-center justify-center gap-1 rounded-[2px] border border-[#27272a] bg-[#0b0b0c] "+className}>
  <span className={"text-4xl font-bold leading-none text-[#9b968e] border-b-[3px] border-[#b91c1c] px-2 pb-1 "+TITULO}>{(nome||"C").trim().charAt(0)||"C"}</span>
  {quebrou&&<span className="text-xs text-[#9b968e]">Imagem indisponível</span>}
 </div>;
}

function ModalCapa({camp,onFechar,onSalva}){
 const atual=capaDe(camp);
 const [previa,setPrevia]=useState(atual),[link,setLink]=useState(""),[erro,setErro]=useState(""),[quebrada,setQuebrada]=useState(""),[ocupado,setOcupado]=useState("");
 useEffect(()=>{const esc=e=>{if(e.key==="Escape"&&!ocupado)onFechar()};window.addEventListener("keydown",esc);return()=>window.removeEventListener("keydown",esc)},[ocupado,onFechar]);
 const escolher=v=>{setErro("");setQuebrada("");setPrevia(v)};
 const arquivo=async e=>{const file=e.target.files&&e.target.files[0];e.target.value="";if(!file)return;
  if(!file.type.startsWith("image/")){setErro("Escolha um arquivo de imagem.");return}
  setOcupado("lendo");setErro("");
  try{escolher(await comprimirCapa(file))}catch(x){setErro(x.message)}
  setOcupado("")};
 const usarLink=()=>{const v=link.trim();
  if(!/^https?:\/\//i.test(v)){setErro("O link precisa começar com https:// ou http://");return}
  escolher(v)};
 const salvar=async()=>{setOcupado("salvando");setErro("");
  try{onSalva(await salvarCapaCampanha(camp,previa))}
  catch(x){setErro("Não foi possível salvar a capa: "+fbMsg(x));setOcupado("")}};
 const B="h-10 px-3 rounded-[2px] border border-[#27272a] text-sm font-semibold text-[#f2efe9] hover:border-[#f2efe9] disabled:opacity-40";
 const falhou=!!previa&&quebrada===previa;
 return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onMouseDown={e=>e.target===e.currentTarget&&!ocupado&&onFechar()}>
  <div role="dialog" aria-modal="true" aria-labelledby="titulo-capa" className="w-full max-w-[480px] max-h-full overflow-y-auto rounded-[2px] border border-[#27272a] bg-[#121214] p-4 space-y-4">
   <div className="flex items-start justify-between gap-3"><h2 id="titulo-capa" className={"!text-2xl !font-bold leading-none min-w-0 break-words "+TITULO}>Capa de {camp.nome||"Campanha"}</h2>
    <button type="button" autoFocus className={B} disabled={!!ocupado} onClick={onFechar}>Fechar</button></div>
   <Capa key={previa} src={previa} nome={camp.nome} className="h-[180px] w-full" onFalha={()=>setQuebrada(previa)}/>
   <label className={B+" flex items-center justify-center cursor-pointer focus-within:border-[#f2efe9] "+(ocupado?"opacity-40 pointer-events-none":"")}>{ocupado==="lendo"?"Preparando imagem…":"Enviar imagem do aparelho"}<input type="file" accept="image/*" className="sr-only" disabled={!!ocupado} onChange={arquivo}/></label>
   <div className="flex gap-2"><input type="url" aria-label="Link direto da imagem" placeholder="https://… link direto da imagem" value={link} onChange={e=>setLink(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!ocupado&&usarLink()} className="min-w-0 flex-1 h-10 !bg-[#0b0b0c] !border-[#27272a] px-3 !text-sm"/><button type="button" className={B} disabled={!!ocupado||!link.trim()} onClick={usarLink}>Usar link</button></div>
   {(erro||falhou)&&<p role="alert" className="rounded-[2px] border border-[#b91c1c] p-3 text-sm">{erro||"Esse endereço não carregou como imagem. Use outro link ou envie o arquivo."}</p>}
   <div className="flex flex-wrap justify-between gap-2 border-t border-[#27272a] pt-4">
    <button type="button" className={B} disabled={!!ocupado||!previa} onClick={()=>escolher("")}>Remover capa</button>
    <button type="button" className="h-10 px-4 rounded-[2px] border border-[#b91c1c] bg-[#b91c1c] text-sm font-semibold text-[#f2efe9] hover:bg-[#991b1b] disabled:opacity-40" disabled={!!ocupado||falhou||previa===atual} onClick={salvar}>{ocupado==="salvando"?"Salvando…":"Salvar capa"}</button>
   </div>
  </div>
 </div>;
}

export function Mestre({onSair}){
const DEF0={jog:[],mesa:[],rod:1,lib:[],turno:null,modo:"n",auto:true,comp:false};
 const {user}=useAuth(),[contaM,setContaM]=useState(false),[capaDeId,setCapaDeId]=useState("");
 const [st,setSt]=useState(()=>carregarMesa(DEF0));
 const [rolagens,setRolagens]=useState([]),[feed,setFeed]=useState([]),[erroFeed,setErroFeed]=useState("");
 const campFeed=fbAtivo&&user&&st.camp?st.camp:"";
 useEffect(()=>{setFeed([]);setErroFeed("");if(!campFeed)return;
  return ouvirRolagens(campFeed,l=>{setFeed(l);setErroFeed("")},25,e=>setErroFeed("Não foi possível receber o feed: "+fbMsg(e)))},[campFeed,user&&user.uid]);
 const [tab,setTab]=useState("jog"),[log,setLog]=useState([]),[alvo,setAlvo]=useState(""),[ui,setUi]=useState({}),[fl,setFl]=useState({pat:"Comum",di:1,arq:"Lutador",tam:"Médio",qtd:1,nd:5,nome:"",ori:"Espírito Amaldiçoado",sub:"Comum",fr:MFR[2],ae:false});
 useEffect(()=>{salvar(MKEY,st)},[st]);
 // Iniciativa ao vivo: grava só quando a versão pública muda (PV, notas e rolagens não disparam).
 const iniPublica=montarIniciativa(st,{graus:MGR.map(g=>g[0]),patamares:MPAT}),iniTexto=JSON.stringify(iniPublica);
 useEffect(()=>{if(!fbAtivo||!user||!st.camp)return;
  const {gravar,publicada}=planoIniciativa(iniPublica,st.camp,st.iniCamp);
  // A campanha anterior pode ter sido excluída: só a falha na atual é avisada.
  gravar.forEach(([cod,dados])=>publicarIniciativa(cod,dados).catch(e=>{if(cod===st.camp)UI.toast("Iniciativa não enviada aos jogadores: "+fbMsg(e),"erro")}));
  if(publicada!==(st.iniCamp||""))setSt(s=>({...s,iniCamp:publicada}))},[user&&user.uid,st.camp,iniTexto]);
 useEffect(()=>{if(!fbAtivo||!user||!st.camp)return;const nm=x=>(x||"").trim().toLowerCase();return onSnapshot(collection(db,"campanhas",st.camp,"jogadores"),sn=>{const novos=[];sn.forEach(d=>{const c=d.data();try{const fj=JSON.parse(c.dados);if(fj&&fj.attrs&&fj.pv)novos.push({uid:c.uid||d.id,at:c.atualizado||0,f:fj})}catch(e){}});if(!novos.length)return;setSt(s=>{const jog=[...s.jog];novos.forEach(n=>{const i=jog.findIndex(j=>j.uid===n.uid||(!j.uid&&nm(j.f.nome)&&nm(j.f.nome)===nm(n.f.nome)));if(i>=0){if((jog[i].cloudAt||0)<n.at)jog[i]={...jog[i],f:n.f,uid:n.uid,cloudAt:n.at}}else jog.push({id:muid(),f:n.f,uid:n.uid,cloudAt:n.at})});return {...s,jog}})},e=>say("Campanha: "+fbMsg(e)))},[user&&user.uid,st.camp]);
 const [vista,setVista]=useState("lista"),[camps,setCamps]=useState([]),[busca,setBusca]=useState(""),[buscando,setBuscando]=useState(false),[erroCamps,setErroCamps]=useState("");
 const up=p=>setSt(s=>({...s,...p})),say=t=>setLog(l=>[t,...l].slice(0,80)),U=(k,v)=>setUi(o=>({...o,[k]:v}));
 // Só leitura: campanhas em que sou mestre e a campanha em que a ficha deste navegador entrou. Recarrega ao fechar o painel de conta.
 useEffect(()=>{if(!fbAtivo||!user){setCamps([]);setErroCamps("");setBuscando(false);return}if(contaM)return;let ativo=true;setBuscando(true);setErroCamps("");
  (async()=>{try{const q=await getDocs(query(collection(db,"campanhas"),where("mestre","==",user.uid))),l=[];q.forEach(d=>l.push({...d.data(),id:d.id,papel:"Mestre"}));l.sort((a,b)=>(b.criada||0)-(a.criada||0));
    const cod=load().campanha;if(cod&&!l.some(c=>c.id===cod)){const d=await getDoc(doc(db,"campanhas",cod));if(d.exists())l.push({...d.data(),id:cod,papel:"Jogador"})}
    const tudo=await Promise.all(l.map(async c=>{try{return {...c,n:(await getDocs(collection(db,"campanhas",c.id,"jogadores"))).size}}catch(e){return {...c,n:null}}}));
    if(ativo)setCamps(tudo)}catch(e){if(ativo)setErroCamps(fbMsg(e))}if(ativo)setBuscando(false)})();
  return()=>{ativo=false}},[user&&user.uid,contaM]);
 const copiar=async cod=>{try{await navigator.clipboard.writeText(cod);UI.toast("Código copiado.")}catch(e){UI.toast("Não foi possível copiar. Código: "+cod,"erro")}};
 const copiarLink=async cod=>{const link=`${window.location.origin}/?camp=${cod}`;try{await navigator.clipboard.writeText(link);UI.toast("Link de convite copiado.")}catch(e){UI.toast("Não foi possível copiar. Link: "+link,"erro")}};
 const abrirMesa=c=>{if(c&&c.papel==="Jogador"){onSair();return}if(c&&c.id)up({camp:c.id});setVista("mesa");window.scrollTo(0,0)};
const imagemInimigo=e=>{const file=e.target.files&&e.target.files[0];e.target.value="";if(!file)return;if(!file.type.startsWith("image/")){UI.toast("Escolha um arquivo de imagem.","erro");return;}if(file.size>8*1024*1024){UI.toast("A imagem precisa ter até 8 MB.","erro");return;}const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const max=720,scale=Math.min(1,max/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*scale)),h=Math.max(1,Math.round(im.height*scale)),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);setFl(f=>({...f,img:c.toDataURL("image/jpeg",.78)}));};im.onerror=()=>UI.toast("Não foi possível abrir essa imagem.","erro");im.src=r.result;};r.onerror=()=>UI.toast("Não foi possível ler o arquivo.","erro");r.readAsDataURL(file);};
 const CARD="bg-[#121214] border border-[#27272a] rounded-[2px] p-4",BTN="px-3 min-h-[36px] rounded-[2px] border border-[#27272a] bg-transparent hover:border-[#f2efe9] text-sm font-semibold text-[#f2efe9] transition-colors disabled:opacity-40",PRI="px-3 min-h-[36px] rounded-[2px] border border-[#b91c1c] bg-[#b91c1c] hover:border-[#991b1b] hover:bg-[#991b1b] text-sm font-semibold text-[#f2efe9] transition-colors disabled:opacity-40";
 const LB="flex flex-col gap-1 text-xs text-[#9b968e]",NI="no-spin !px-1 text-center tabular-nums",TA="w-full bg-[#0b0b0c] border border-[#27272a] rounded-[2px] p-2",TILE="bg-[#0b0b0c] border border-[#27272a] rounded-[2px] p-2",STEP="w-8 h-8 rounded-[2px] border border-[#27272a] hover:border-[#f2efe9] transition-colors";
 const H2="!text-2xl !font-bold leading-none "+TITULO,H3="block !text-xl font-bold leading-none "+TITULO;
 const MCH=(on,off)=>"px-3 py-1.5 rounded-[2px] text-sm font-semibold border "+(off?"opacity-30 cursor-not-allowed ":"")+(on?"bg-[#b91c1c] border-[#b91c1c] text-[#f2efe9]":"bg-[#0b0b0c] border-[#27272a] text-[#9b968e]");
const setJ=(id,fn)=>up({jog:st.jog.map(j=>j.id===id?{...j,...fn(j)}:j)});
 const setM=(id,fn)=>up({mesa:st.mesa.map(m=>m.id===id?{...m,...fn(m)}:m)});
 const setF2=(id,p)=>setSt(s=>({...s,jog:s.jog.map(j=>j.id===id?{...j,f:{...j.f,...p}}:j)}));
 const danoJ=(id,v)=>setSt(s=>({...s,jog:s.jog.map(j=>{if(j.id!==id)return j;const f=j.f,t=f.pvt||0,a=Math.min(t,v),r=v-a;return {...j,f:{...f,pvt:t-a,pv:[Math.max(0,f.pv[0]-r),f.pv[1]]}}})}));
 const curaJ=(id,v)=>setSt(s=>({...s,jog:s.jog.map(j=>j.id===id?{...j,f:{...j.f,pv:[Math.min(j.f.pv[1],j.f.pv[0]+v),j.f.pv[1]]}}:j)}));
 const votoSet=(id,k,txt)=>setSt(s=>({...s,jog:s.jog.map(j=>j.id!==id?j:{...j,f:{...j.f,votos:(j.f.votos||[]).map((v,i)=>i===k?v.replace("Aguardando mestre",txt):v)}})}));
 const setIni=(k,v)=>{const val=v===""?null:num(v);up({mesa:st.mesa.map(m=>m.id===k?{...m,ini:val}:m),jog:st.jog.map(j=>j.id===k?{...j,ini:val}:j)})};
 const sel=st.mesa.filter(m=>ui["x"+m.id]).map(m=>m.id);
 const clone=l=>({acoes:(l.acoes||[]).map(a=>({...a})),habs:(l.habs||[]).map(h=>({...h}))});
 const salvarMod=m=>{up({lib:[...st.lib,{id:muid(),nome:m.nome,s:m.s,...clone(m),dm:!!m.dm,vta:m.vta||0,nota:m.nota||""}]});say("Modelo salvo na biblioteca: "+m.nome+".")};
 const dup=m=>{const base=m.nome.replace(/( \(cópia\)| #\d+)+$/,""),n=Math.max(1,...st.mesa.map(x=>x.nome.startsWith(base+" #")?+x.nome.slice(base.length+2)||1:1))+1;up({mesa:[...st.mesa,{...m,id:muid(),nome:base+" #"+n,cond:[],cont:0,...clone(m),pv:m.s.pvMax,tmp:0,rp:m.s.rp,rt:m.s.rt,pe:m.s.pe,ini:null,neg:0,dmOn:false,final:false,fase:undefined}]});say("Duplicado: "+base+" #"+n+".")};
 const daLib=(l,q)=>{const r=[];for(let i=0;i<q;i++)r.push({id:muid(),nome:l.nome+(q>1?" "+(i+1):""),s:l.s,...clone(l),pv:l.s.pvMax,tmp:0,rp:l.s.rp,rt:l.s.rt,pe:l.s.pe,est:l.s.est||0,dm:!!l.dm,vta:l.vta||0,nota:l.nota||"",ini:null});up({mesa:[...st.mesa,...r]});say("Da biblioteca para a mesa: "+l.nome+(q>1?" ×"+q:"")+".")};
 const dificPat=p=>{const G=st.jog.length,i=MPAT.indexOf(p),r=PREC[p];if(!G)return p+": dificuldade "+PDIF[i]+" para "+r+" jogador"+(r>1?"es":"")+". Os jogadores precisam entrar na sala para comparar com o seu grupo.";const aj=G<r?1:G>r?-1:0,ef=PDIF[Math.max(0,Math.min(4,i+aj))];return p+" (recomendado: "+r+" jogador"+(r>1?"es":"")+"). Seu grupo tem "+G+": dificuldade "+ef+(aj>0?" (+1 passo: menos jogadores que o recomendado)":aj<0?" (−1 passo: mais jogadores que o recomendado)":"")+"."};
  const calcDano=(m,v,rd)=>{const d=Math.max(0,v-(rd?m.s.rd:0)),a=Math.min(m.tmp,d),r=d-a,pv=Math.max(0,m.pv-r),p={tmp:m.tmp-a,pv,neg:(m.neg||0)+Math.max(0,r-m.pv)};if(pv===0&&m.pv>0&&m.dm&&!m.dmOn)p.dmOn=true;return p};
 const dano=(m,v,rd)=>{const p=calcDano(m,v,rd);setM(m.id,()=>p);if(p.dmOn)say(m.nome+" entra em Desafiando a Morte: perde metade das ações e faz TR de Fortitude todo turno.")};
 const danoLote=(ids,v,rd)=>{if(!ids.length||!v)return;up({mesa:st.mesa.map(m=>ids.includes(m.id)?{...m,...calcDano(m,v,rd)}:m)});say("Dano "+v+(rd?" (com RD)":" (direto)")+" em "+ids.length+" inimigo(s).")};
 const curaM=(m,v)=>{const k=m.dmOn?Math.floor(v/2):v,pv=Math.min(m.s.pvMax,m.pv+k);setM(m.id,()=>({pv,...(pv>0?{dmOn:false,final:false,neg:0}:{})}))};
 const testeDM=m=>{const cd=25+Math.floor((m.neg||0)/50),x=d20v(st.modo),b=m.s.tr.Fortitude,tot=x.r+b,ok=tot>=cd;setM(m.id,()=>({final:!ok}));rol(m.nome+" — Desafiando a Morte: Fortitude d20 "+x.r+x.t+" "+sg(b)+" = "+tot+" vs CD "+cd+(ok?" — resiste e continua lutando":" — FALHA: pode ser finalizada com uma ação completa"),{titulo:m.nome+" — Desafiando a Morte",formula:"d20 "+sg(b),total:tot,dado:x.r})};
 // Rolagens do Mestre existem só neste estado local: nada é gravado no Firestore.
 const rol=(t,info)=>{say(t);setRolagens(l=>[{...info,id:muid()+"-"+Date.now().toString(36),detalhe:t,criadoEm:Date.now()},...l].slice(0,25))};
 // Feed somente leitura. Ignora rolagens do Mestre gravadas por versões anteriores.
 const feedJog=feed.filter(r=>r.origem!=="mestre");
 const al=st.jog.find(j=>j.id===alvo);
 const atacar=m=>{const a=d20m(),tot=a+m.s.ac,df=al?mpdados(al.f).def:null,cr=a===20,hit=a===20||(a!==1&&df!==null&&tot>=df),dg=rolaExpr(m.s.dado,cr);
  const info={titulo:m.nome+" — Ataque",formula:"d20 "+sg(m.s.ac),total:tot,dado:a};
  rol(m.nome+" ataca"+(al?" "+(al.f.nome||"jogador"):"")+": d20 "+a+" "+sg(m.s.ac)+" = "+tot+(df!==null?" vs Defesa "+df+(a===1?" — DESASTRE":hit?" — ACERTA":" — ERRA"):"")+(cr?" (CRÍTICO)":"")+" · Dano "+dg.t+" ("+dg.txt+")",info)};
const teste=(m,nome,b)=>{const x=d20v(st.modo);rol(m.nome+" — "+nome+": d20 "+x.r+x.t+" "+sg(b)+" = "+(x.r+b),{titulo:m.nome+" — "+nome,formula:"d20 "+sg(b),total:x.r+b,dado:x.r})};
 const setA=(m,i,p)=>setM(m.id,()=>({acoes:m.acoes.map((x,k)=>k===i?{...x,...p}:x)}));
 const dadoAcao=(s,a,c)=>(a.dadoManual||"").trim()||c.dado;
const regen=m=>{const k=m.s.regen||0;if(!k)return;const c=k*mod(m.s.a.CON),g=m.dmOn?Math.floor(c/2):c,pv=Math.min(m.s.pvMax,m.pv+g);setM(m.id,()=>({pv,pe:Math.max(0,(m.pe??m.s.pe)-4),...(pv>0?{dmOn:false,final:false,neg:0}:{})}));say(m.nome+" regenera "+g+" PV"+(m.dmOn?" (metade: Desafiando a Morte)":"")+" (−4 PE).")};
const usar=(m,a)=>{const c=macao(m.s,a),dadoEf=dadoAcao(m.s,a,c),ac=a.tipo==="acerto"||a.tipo==="fisica"||a.tipo==="arma";let t=m.nome+" usa "+a.n+(al?" em "+(al.f.nome||"jogador"):""),aplic=0;
  const titulo=m.nome+" — "+a.n;let info;
  if(ac){const x=d20v(st.modo),r=x.r,tot=r+c.ac,df=al?mpdados(al.f).def:null,cr=r===20,hit=cr||(r!==1&&df!==null&&tot>=df),dg=rolaExpr(dadoEf,cr);
   t+=": d20 "+r+x.t+" "+sg(c.ac)+" = "+tot+(df!==null?" vs Defesa "+df+(r===1?" — DESASTRE":hit?" — ACERTA":" — ERRA"):"")+(cr?" (CRÍTICO)":"")+" · Dano "+dg.t+" "+(a.dano||"")+" ("+dg.txt+")";
   info={titulo,formula:"d20 "+sg(c.ac),total:tot,dado:r};
   if(al&&hit)aplic=dg.t}
  else{const dg=rolaExpr(dadoEf,false);t+=": TR de "+a.tr+" CD "+c.cd+" · falha "+dg.t+" "+(a.dano||"")+", sucesso "+Math.floor(dg.t/2)+" ("+dg.txt+")";
   info={titulo,formula:"TR de "+a.tr,total:dg.t,dado:null};
   if(al){const b=mtr(al.f,a.tr),y=d20m(),tt=y+b,ok=tt>=c.cd;t+=" · "+(al.f.nome||"jogador")+" rola "+a.tr+": d20 "+y+" "+sg(b)+" = "+tt+(ok?" — PASSA (metade)":" — FALHA");aplic=ok?Math.floor(dg.t/2):dg.t}}
  if(al&&aplic>0){if(st.auto){const tp=al.f.pvt||0,rr=aplic-Math.min(tp,aplic),npv=Math.max(0,al.f.pv[0]-rr);danoJ(al.id,aplic);t+=" · aplicado: −"+aplic+" (→ PV "+npv+"/"+al.f.pv[1]+")"+(npv===0?" — CAIU A 0 PV":"")}else t+=" · dano não aplicado automaticamente"}
  if(a.cn)t+=" · Condição: "+a.cn;
  if(c.pe){const rec=m.s.restrito?"est":"pe",rot=m.s.restrito?"Estamina":"PE";t+=" · −"+c.pe+" "+rot;setM(m.id,()=>({[rec]:Math.max(0,(m[rec]??m.s[rec])-c.pe)}))}
  rol(t,info)};
 const pegar=(m,it)=>setM(m.id,()=>it.kind==="tec"?{acoes:[...(m.acoes||[]),it.data]}:{habs:[...(m.habs||[]),{k:it.k,n:it.n,d:it.d}]});
const iniciativa=so=>{up({mesa:st.mesa.map(m=>({...m,ini:d20m()+m.s.ini,tmp:Math.max(m.tmp,m.s.guarda)})),...(so?{}:{jog:st.jog.map(j=>({...j,ini:d20m()+mpdados(j.f).ini}))}),turno:null});say("Iniciativa rolada para "+(so?"os inimigos (Guarda Inabalável aplicada). Digite a dos jogadores.":"todos (Guarda Inabalável aplicada)."))};
const vivo=o=>{const m=st.mesa.find(x=>x.id===o.k);return !m||m.pv>0||m.dmOn};
 const avisoDM=k=>{const m=st.mesa.find(x=>x.id===k);return m&&m.dmOn?" ⚠ Está em Desafiando a Morte: role o teste de Fortitude no cartão.":""};
 const ordem=[...st.mesa.filter(m=>m.ini!=null).map(m=>({k:m.id,n:m.nome,i:m.ini,m:1})),...st.jog.filter(j=>j.ini!=null).map(j=>({k:j.id,n:j.f.nome||"Jogador",i:j.ini}))].sort((x,y)=>y.i-x.i);
 const pode=o=>st.pular===false||vivo(o);
 const passo=d=>{if(!ordem.some(pode)){say("Defina ou role as iniciativas primeiro.");return}
  let i=ordem.findIndex(o=>o.k===st.turno),volta=false;
  if(i<0){if(d<0)return;i=-1}
  do{i+=d;if(i>=ordem.length){i=0;volta=true}if(i<0){i=ordem.length-1;volta=true}}while(!pode(ordem[i]));
  if(volta&&d<0&&st.rod<=1)return;
  const o=ordem[i],rod=volta?st.rod+d:st.rod;
  up({turno:o.k,rod,...(volta&&d>0?{mesa:st.mesa.map(m=>({...m,tmp:Math.max(m.tmp,m.s.guarda)}))}:{})});
  say("Rodada "+rod+" — vez de "+o.n+"."+avisoDM(o.k))};
 const tirar=ids=>{let t=st.turno;if(ids.includes(t)){const i=ordem.findIndex(o=>o.k===t),a=ordem.slice(0,i).reverse().find(o=>!ids.includes(o.k));t=a?a.k:null}up({mesa:st.mesa.filter(m=>!ids.includes(m.id)),turno:t})};
 const derrotada=m=>m.pv<=0&&!m.dmOn;
 const CONDS=["Sangrando","Caído","Atordoado","Agarrado","Cego","Surpreso","Envenenado","Lento"];
 const proxRod=()=>{up({rod:st.rod+1,turno:(ordem.filter(vivo)[0]||{}).k??null,mesa:st.mesa.map(m=>({...m,tmp:Math.max(m.tmp,m.s.guarda)}))});say("Rodada "+(st.rod+1)+" — Guarda Inabalável aplicada.")};
 const rapido=m=>{const s=m.s,v=ui["v"+m.id]??"",ee=s.restrito?"est":"pe",max=s[ee]||0,cur=m[ee]??max,rd=st.rdOn!==false,B=BTN+" min-h-[44px] tabular-nums";
  const barra=(l,a,b,cor)=><div><div className="flex justify-between text-xs mb-1"><span className="text-[#9b968e]">{l}</span><b className="tabular-nums text-sm">{a}/{b}{l==="PV"&&m.tmp>0?" (+"+m.tmp+" temp.)":""}</b></div><div className="h-4 bg-[#0b0b0c] border border-[#27272a]"><div style={{width:Math.max(0,Math.min(100,a/b*100))+"%",background:cor,height:"100%"}}/></div></div>;
  const ir=f=>{f(m,num(v),rd);U("v"+m.id,"")};
  return <div className="space-y-3">
   {barra("PV",m.pv,s.pvMax,"#b91c1c")}{max>0&&barra(s.restrito?"Estamina":"PE",cur,max,"#9b968e")}
   <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-[6rem_1fr_1fr_auto_auto_auto]">
    <input type="number" inputMode="numeric" min="0" aria-label={"Valor para "+m.nome} placeholder="valor" className={"col-span-3 sm:col-span-1 w-full min-h-[44px] "+NI} value={v} onChange={e=>U("v"+m.id,e.target.value)} onKeyDown={e=>e.key==="Enter"&&ir(dano)}/>
    <button className={PRI+" min-h-[44px] col-span-3 sm:col-span-1"} onClick={()=>ir(dano)}>Dano</button><button className={B+" col-span-3 sm:col-span-1"} onClick={()=>ir(curaM)}>Curar</button>
    <button className={B} onClick={()=>dano(m,5,false)}>−5</button><button className={B} onClick={()=>dano(m,10,false)}>−10</button><button className={B} onClick={()=>curaM(m,5)}>+5</button>
   </div>
   {m.dmOn&&<button className={PRI+" w-full min-h-[44px]"} onClick={()=>testeDM(m)}>Desafiando a Morte: rolar Fortitude</button>}
   {(m.acoes||[]).length>0&&<div className="grid gap-1.5 sm:grid-cols-2">{m.acoes.map((a,i)=>{const c=macao(s,a),ac=a.tipo==="acerto"||a.tipo==="fisica"||a.tipo==="arma";return <button key={i} title="Rolar" className={BTN+" min-h-[52px] py-1.5 text-left border-l-[3px] !border-l-[#b91c1c]"} onClick={()=>usar(m,a)}><span className="block truncate">{a.n}</span><span className="block text-xs font-normal text-[#9b968e] tabular-nums">{ac?"Acerto "+sg(c.ac):"CD "+c.cd+" "+(a.tr||"")} · <b className="text-[#f2efe9]">{dadoAcao(s,a,c)}</b> {a.dano||""}</span></button>})}</div>}
   <div role="group" aria-label="Condições" className="grid grid-cols-2 sm:grid-cols-4 gap-1">{CONDS.map(c=>{const on=(m.cond||[]).includes(c);return <button key={c} title={resumo(c)} aria-pressed={on} onClick={()=>{U("cd"+m.id,c);setM(m.id,()=>({cond:on?m.cond.filter(x=>x!==c):[...(m.cond||[]),c]}))}} className={"min-h-[32px] rounded-[2px] border text-xs "+(on?"border-[#b91c1c] bg-[#b91c1c] text-[#f2efe9]":"border-[#27272a] text-[#9b968e]")}>{c}</button>})}</div>
    {dicaC(m.id)}
    <div className="flex items-center gap-1.5 text-xs" role="group" aria-label={"Contador de turnos ou recarga de "+m.nome}><span className="mr-auto text-[#9b968e]">Turnos / recarga</span>
     <button aria-label="Diminuir contador" className={BTN+" min-h-[40px] min-w-[44px]"} disabled={!m.cont} onClick={()=>setM(m.id,()=>({cont:Math.max(0,(m.cont||0)-1)}))}>−1</button>
     <b className="min-w-[2rem] text-center text-lg tabular-nums">{m.cont||0}</b>
     <button aria-label="Aumentar contador" className={BTN+" min-h-[40px] min-w-[44px]"} onClick={()=>setM(m.id,()=>({cont:(m.cont||0)+1}))}>+1</button>
     <button className={BTN+" min-h-[40px]"} disabled={!m.cont} onClick={()=>setM(m.id,()=>({cont:0}))}>Zerar</button></div>
   </div>};
  const dicaC=id=>{const c=ui["cd"+id];return c&&resumo(c)?<p role="status" className="text-xs text-[#9b968e]"><b className="text-[#f2efe9]">{c}:</b> {resumo(c)}</p>:null};
 const fila=[...st.mesa.map(m=>({k:m.id,n:m.nome,i:m.ini,m})),...st.jog.map(j=>({k:j.id,n:j.f.nome||"Jogador",i:j.ini,j}))].sort((a,b)=>(b.i??-1e9)-(a.i??-1e9));
 const vivosM=st.mesa.filter(m=>m.pv>0||m.dmOn),topP=vivosM.length?MPAT[Math.max(...vivosM.map(m=>MPAT.indexOf(m.s.pat)))]:null,dif=topP?dificPat(topP)+(vivosM.length>1?" Há "+(vivosM.length-1)+" outro(s) inimigo(s) além do mais forte: o encontro tende a ser mais difícil que o indicado.":""):"";
 const Sel=(k,op)=><select value={fl[k]} onChange={e=>setFl({...fl,[k]:k==="di"?+e.target.value:e.target.value})}>{op.map((o,i)=><option key={o} value={k==="di"?i:o}>{o}</option>)}</select>;
 const atualC=camps.find(c=>c.id===st.camp&&c.papel==="Mestre"),n1=(n,s,p)=>n+" "+(n===1?s:p);
 const linhas=[...camps,...(user&&atualC?[]:[{id:"",local:true,nome:"Mesa deste navegador",papel:"Mestre",n:st.jog.length}])];
 const qb=busca.trim().toLowerCase(),vistas=linhas.filter(c=>!qb||[c.nome,c.id,c.papel].some(v=>(v||"").toLowerCase().includes(qb)));
 const souMestre=c=>!!(user&&c&&c.id&&c.mestre===user.uid);
 const campCapa=camps.find(c=>c.id===capaDeId&&souMestre(c));
 const donoFeed=!!campFeed&&souMestre(atualC);
 const lista=(itens,vazio)=>itens.length?<ul className="max-h-72 overflow-y-auto divide-y divide-[#27272a]">{itens.map(r=><li key={r.id} className="flex items-start gap-2 py-2 text-xs">
   <div className="min-w-0 flex-1 break-words"><b className="block">{r.autor?r.autor+" · ":""}{r.titulo}</b><span className="text-[#9b968e]">{r.detalhe||r.formula}</span></div>
   {r.total!=null&&<b className={"shrink-0 min-w-[2rem] rounded-[2px] px-1 text-center text-lg tabular-nums "+(r.dado===20?"bg-[#b91c1c]":"")}>{r.total}</b>}</li>)}</ul>:<p className="py-2 text-xs text-[#9b968e]">{vazio}</p>;
 const blocoJogadores=()=><details className={CARD+" !p-3"}><summary className="cursor-pointer min-h-[36px] flex items-center text-sm font-bold">Rolagens dos jogadores ({feedJog.length})</summary>
   {erroFeed&&<p role="alert" className="text-xs border border-[#b91c1c] p-2">{erroFeed}</p>}{lista(feedJog,"Nenhuma rolagem recebida.")}</details>;
 const capaSalva=mud=>{setCamps(l=>l.map(c=>c.id===capaDeId?{...c,...mud}:c));setCapaDeId("");UI.toast(capaDe(mud)?"Capa salva.":"Capa removida.")};
 // Vale só enquanto a tela do Mestre está aberta: ajusta painel de conta, catálogo, diálogos e avisos, que são componentes compartilhados.
 const TEMA=`body{background:#0b0b0c}
.mm,dialog,.toasts{--bg:#0b0b0c;--sf:#121214;--sf2:#121214;--lin:#27272a;--lin2:#27272a;--acc:#b91c1c;--acc2:#991b1b;--accl:#f2efe9;color:#f2efe9}
.mm{accent-color:#b91c1c}
.mm *,dialog,dialog *,.toasts *{box-shadow:none!important}
.mm [class*="rounded"],.mm input,.mm select,.mm textarea,dialog,dialog button,.toasts>div{border-radius:2px!important}
.mm :focus-visible,dialog :focus-visible{outline-color:#f2efe9}
.mm .bg-violet-700\\/40,.mm .bg-violet-600{background-color:#b91c1c!important}
.mm .text-amber-200{color:#f2efe9!important}
.mm .border-violet-500,.mm .border-violet-400{border-color:#b91c1c!important}
.mm .border-\\[\\#2d2d4a\\]{border-color:#27272a!important}
.mm .bg-\\[\\#0f0f1c\\]{background-color:#0b0b0c!important}
dialog{background:#121214!important;border-color:#27272a!important}
dialog button:last-child{background:#b91c1c!important;border-color:#b91c1c!important}
.toasts>div{background:#121214!important;border-color:#b91c1c!important;color:#f2efe9!important}
.toasts>div>span{background:#b91c1c!important}`;
 return <div className={"mm min-h-[calc(100vh-60px)] bg-[#0b0b0c] text-[#f2efe9] "+CORPO}><style>{TEMA}</style><div className="max-w-[1120px] mx-auto px-5 sm:px-6 pt-10 pb-20 space-y-4">
  {ui.ficha&&<FichaMestreModal codigo={st.camp} jogadorUid={ui.ficha} nomeMestre={(user&&user.displayName)||"Mestre"} onFechar={()=>U("ficha",null)}/>}
  {contaM&&<ContaPainel user={user} nuvem={null} f={null} mestre={{st,setSt,up}} onFechar={()=>setContaM(false)}/>}
  {campCapa&&<ModalCapa camp={campCapa} onFechar={()=>setCapaDeId("")} onSalva={capaSalva}/>}
  {vista==="mesa"&&capaDe(atualC)&&<Capa key={capaDe(atualC)} src={capaDe(atualC)} nome={atualC.nome} className="h-[140px] sm:h-[220px] w-full"/>}
  <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#27272a] pb-5">
   <div className="min-w-0"><h1 className={"text-[clamp(2.4rem,5vw,3.6rem)] font-extrabold leading-[0.95] break-words "+TITULO}>{vista==="lista"?"Campanhas":atualC?atualC.nome||"Campanha":"Mesa do Mestre"}</h1>
    <p className="mt-1.5 text-sm text-[#9b968e]">{vista==="lista"?"Acompanhe mesas como jogador ou abra o painel do Mestre.":atualC?"Código da sala: "+atualC.id:"Fichas dos jogadores, biblioteca de inimigos e combate."}</p></div>
   <div className="flex flex-wrap gap-2.5">{vista==="mesa"&&<button className={"h-10 "+BOTAO} onClick={()=>setVista("lista")}>Todas as campanhas</button>}
    {vista==="mesa"&&souMestre(atualC)&&<button className={"h-10 "+BOTAO} onClick={()=>setCapaDeId(atualC.id)}>Alterar capa</button>}
    <button className={"h-10 "+BOTAO} onClick={onSair}>Voltar às fichas</button>
    {vista==="lista"?<button data-tour="nova-campanha" className={"h-10 "+BTN_PRIMARIO} onClick={()=>setContaM(true)}>{user?"+ Nova campanha":"Entrar para criar campanha"}</button>:<button className={"h-10 "+BOTAO} onClick={()=>setContaM(true)}>{user?"Conta e nuvem":"Entrar / campanha"}</button>}</div>
  </header>

  {vista==="lista"&&<section>
   <input type="search" aria-label="Buscar campanha" placeholder="Buscar campanha ou código..." value={busca} onChange={e=>setBusca(e.target.value)} className="w-full h-[42px] mb-6 !bg-[#121214] !border-[#27272a] px-3.5 !text-sm focus:!border-[#b91c1c]"/>
   {erroCamps&&<p role="alert" className="mb-4 border border-[#b91c1c] rounded-[2px] p-3 text-sm">{erroCamps}</p>}
   {buscando&&<p className="mb-4 text-sm text-[#9b968e]">Carregando campanhas…</p>}
   <div className="grid gap-3">{vistas.map(c=><article key={c.id||"local"} className="grid gap-4 rounded-[2px] border border-[#27272a] bg-[#121214] p-4 sm:grid-cols-[200px_minmax(0,1fr)_auto] sm:items-center sm:gap-6">
     <Capa key={capaDe(c)} src={capaDe(c)} nome={c.nome} className="h-[150px] sm:h-[108px] w-full"/>
     <div className="min-w-0"><h2 className={"!block !text-3xl !font-bold leading-none break-words "+TITULO}>{c.nome||"Campanha"}</h2>
      <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[13px] text-[#9b968e]">
       {c.id&&<span className="inline-flex items-stretch border border-[#27272a] rounded-[2px]"><span className="px-2 py-1 text-xs tracking-[0.18em] tabular-nums text-[#f2efe9]">{c.id}</span><button aria-label={"Copiar código "+c.id} className="border-l border-[#27272a] px-2 text-xs text-[#f2efe9] hover:bg-[#27272a]" onClick={()=>copiar(c.id)}>Copiar</button></span>}<span>{c.papel}</span>
       <span className="tabular-nums">{c.n==null?"jogadores não visíveis":n1(c.n,"jogador","jogadores")}</span>
       {c.criada&&<span className="tabular-nums">Criada em {new Date(c.criada).toLocaleDateString("pt-BR")}</span>}
       {c.id&&c.id===st.camp&&<span className="text-[#f2efe9] border-l-[3px] border-[#b91c1c] pl-2">Sincronizando</span>}</div></div>
     <div className="flex flex-wrap gap-2 justify-self-start">{souMestre(c)&&<button className={"h-[34px] !px-3 !text-[13px] "+BOTAO} onClick={()=>setCapaDeId(c.id)}>Alterar capa</button>}
      <button className={"h-[34px] !px-3 !text-[13px] "+BOTAO} onClick={()=>abrirMesa(c)}>{c.papel==="Jogador"?"Abrir minha ficha":"Acessar mesa"}</button></div>
    </article>)}</div>
   {!vistas.length&&<p className="py-8 text-sm text-[#9b968e]">Nenhuma campanha encontrada.</p>}
   {camps.filter(c=>c.papel==="Mestre").length>1&&<p className="mt-4 text-xs text-[#9b968e]">Biblioteca e combate são os mesmos em todas as campanhas. Acessar uma delas define de qual sala as fichas chegam.</p>}
  </section>}

  {vista==="mesa"&&<>
  <nav className="grid grid-cols-3 border-b border-[#27272a]">{[["jog","Jogadores ("+st.jog.length+")"],["bib","Biblioteca"],["mesa","Combate ("+st.mesa.length+")"]].map(([k,n])=><button key={k} onClick={()=>setTab(k)} aria-current={tab===k?"page":undefined} className={"min-h-[48px] border-b-[3px] text-xl font-bold transition-colors "+TITULO+" "+(tab===k?"border-[#b91c1c] bg-[#121214] text-[#f2efe9]":"border-transparent text-[#9b968e] hover:text-[#f2efe9]")}>{n}</button>)}</nav>
  <EscudoMestre />
  {tab==="mesa"&&campFeed&&<ReacaoMestre key={campFeed} codigo={campFeed} jogadores={st.jog} inimigos={st.mesa}/>}
 {tab!=="mesa"&&log.length>0&&<div className={CARD+" text-sm space-y-1"}><div className="text-[#f2efe9] font-semibold">{log[0]}</div>{log.slice(1,5).map((l,i)=><div key={i} className="text-[#9b968e] text-xs">{l}</div>)}{log.length>5&&<details className="text-xs text-[#9b968e]"><summary className="cursor-pointer min-h-[36px] flex items-center text-[#f2efe9]">Registro completo (<span className="tabular-nums">{log.length}</span>)</summary><div className="space-y-1 mt-1 max-h-64 overflow-auto">{log.slice(5).map((l,i)=><div key={i}>{l}</div>)}</div></details>}</div>}
  {tab==="jog"&&<section className="space-y-3">
   <div className={CARD+" flex flex-wrap items-center justify-between gap-3"}><div className="min-w-0"><h2 className={H2}>Sala da campanha</h2><p className="mt-2 text-xs text-[#9b968e]">{user&&st.camp?"Passe o código aos jogadores. As fichas entram e se atualizam sozinhas.":"Crie ou escolha uma campanha para receber as fichas dos jogadores."}</p></div>
    <div className="flex flex-wrap items-center gap-2">{user&&st.camp?<><span className="text-xl tracking-[0.2em] tabular-nums">{st.camp}</span><button className={BTN} onClick={()=>copiar(st.camp)}>Copiar código</button><button className={BTN} onClick={()=>copiarLink(st.camp)}>Copiar link</button></>:<button className={PRI} onClick={()=>setContaM(true)}>{user?"Criar campanha":"Entrar na conta"}</button>}</div></div>
   {campFeed&&blocoJogadores()}
   {st.jog.length===0&&<p className="text-center text-[#9b968e] py-6">Nenhum jogador na sala ainda.</p>}
   {st.jog.map(j=>{const f=j.f,p=mpdados(f),ab=ui["j"+j.id],am=malma(f),mo=f.morte||{s:0,f:0},jv=ui["jv"+j.id]??"",pend=(f.votos||[]).map((v,k)=>[v,k]).filter(([v])=>/Aguardando mestre/.test(v)),ST=(k,d)=>setF2(j.id,{[k]:Math.max(0,(f[k]||0)+d)});return <div key={j.id} className={CARD+" space-y-3"+(st.turno===j.id?" outline outline-2 outline-[#b91c1c]":"")}>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"><div className="min-w-0"><b className="block truncate max-w-[14rem]">{f.nome||"Sem nome"}</b><span className="text-xs text-[#9b968e]"><span className="tabular-nums">Nv {p.n}</span> · {f.origem||"—"} · {f.esp}</span></div>
     {[["PV","pv","#b91c1c"],[f.esp==="Restringido"?"EST":"PE",f.esp==="Restringido"?"est":"pe","#9b968e"]].map(([l,k,c])=><span key={k} className="flex items-center gap-1 bg-[#0b0b0c] rounded-[2px] pl-3 pr-1 py-0.5"><b style={{color:c}}>{l}</b><button aria-label={"Diminuir "+l} className="w-8 h-8 rounded-[2px] bg-[#27272a]" onClick={()=>setJ(j.id,()=>({f:{...f,[k]:[Math.max(0,f[k][0]-1),f[k][1]]}}))}>−</button><b className="min-w-[3.5rem] text-center tabular-nums">{f[k][0]}/{f[k][1]}</b><button aria-label={"Aumentar "+l} className="w-8 h-8 rounded-[2px] bg-[#27272a]" onClick={()=>setJ(j.id,()=>({f:{...f,[k]:[Math.min(f[k][1],f[k][0]+1),f[k][1]]}}))}>+</button></span>)}
     {(f.pvt||0)>0&&<span className="text-xs text-[#f2efe9] tabular-nums">+{f.pvt} PV temp.</span>}
     <span className="text-xs text-[#9b968e] tabular-nums">Def <b className="text-[#f2efe9]">{p.def}</b> · Aten <b className="text-[#f2efe9]">{p.aten}</b> · Ini <b className="text-[#f2efe9]">{sg(p.ini)}</b></span>
     <label className={LB}>Rolou<input type="number" className={"w-14 "+NI} value={j.ini??""} onChange={e=>setIni(j.id,e.target.value)}/></label>
     <span className="ml-auto flex gap-1"><button className={BTN+" min-h-[44px]"} onClick={()=>fbAtivo&&user&&st.camp&&j.uid?U("ficha",j.uid):U("j"+j.id,!ab)}>{ab?"Minimizar":"Detalhes"}</button><button aria-label="Remover jogador" className={BTN+" min-h-[44px] text-[#b91c1c]"} onClick={async()=>await UI.confirm("Remover "+(f.nome||"jogador")+"?")&&up({jog:st.jog.filter(x=>x.id!==j.id)})}>✕</button></span></div>
    <div className="flex flex-wrap items-end gap-x-4 gap-y-2 text-xs">
     <label className={LB}>Valor<input type="number" className={"w-16 "+NI} placeholder="valor" value={jv} onChange={e=>U("jv"+j.id,e.target.value)}/></label><button className={BTN+" min-h-[44px]"} onClick={()=>{danoJ(j.id,num(jv));U("jv"+j.id,"")}}>Dano no PV</button><button className={BTN+" min-h-[44px]"} onClick={()=>{curaJ(j.id,num(jv));U("jv"+j.id,"")}}>Cura</button>
     <span className={"tabular-nums pb-3 "+(am.pen?"text-[#b91c1c]":"text-[#f2efe9]")}>Alma: <b>{am.est}</b> ({am.at}/{am.mx}){am.pen>0&&" · −"+am.pen+" nos testes"}</span>
     <span className="flex items-center gap-1 pb-1">Exaustão<button aria-label="Diminuir exaustão" className={STEP} onClick={()=>ST("exaust",-1)}>−</button><b className={"tabular-nums "+(f.exaust?"text-[#f2efe9]":"")}>{f.exaust||0}</b><button aria-label="Aumentar exaustão" className={STEP} onClick={()=>ST("exaust",1)}>+</button></span>
     <span className="flex items-center gap-1 pb-1">Morte <b className="text-[#f2efe9] tabular-nums">{mo.s||0}✓</b><b className="text-[#b91c1c] tabular-nums">{mo.f||0}✗</b><button className={STEP+" !w-auto px-2"} onClick={()=>setF2(j.id,{morte:{s:Math.min(3,(mo.s||0)+1),f:mo.f||0}})}>+✓</button><button className={STEP+" !w-auto px-2"} onClick={()=>setF2(j.id,{morte:{s:mo.s||0,f:Math.min(3,(mo.f||0)+1)}})}>+✗</button><button className={STEP+" !w-auto px-2"} onClick={()=>setF2(j.id,{morte:{s:0,f:0}})}>zerar</button></span>
     {(f.cond||[]).map(c=><button key={c} title={resumo(c)} onClick={()=>U("cd"+j.id,c)} className="px-2 min-h-[32px] rounded-[2px] bg-[#b91c1c]/40 text-[#f2efe9]">{c}</button>)}</div>
     {(f.cond||[]).includes(ui["cd"+j.id])&&dicaC(j.id)}
    {pend.length>0&&<div className="space-y-2">{pend.map(([v,k])=><div key={k} className="flex flex-wrap items-start gap-2 text-xs bg-[#0b0b0c] border border-[#b91c1c] rounded-[2px] p-3"><span className="flex-1 min-w-[12rem] whitespace-pre-wrap break-words"><b className="text-[#f2efe9]">Voto aguardando você:</b> {v}</span><button className={PRI+" min-h-[44px]"} onClick={()=>votoSet(j.id,k,"Aprovado pelo mestre")}>Aprovar</button><button className={BTN+" min-h-[44px] text-[#b91c1c]"} onClick={()=>votoSet(j.id,k,"Recusado pelo mestre")}>Recusar</button></div>)}</div>}
    {ab&&<div className="space-y-3"><div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">{ATTRS.map(([k])=><div key={k} className={TILE}><div className="text-[#9b968e]">{k}</div><b className="text-lg tabular-nums">{f.attrs[k]}</b><div className="text-[#f2efe9] tabular-nums">{sg(p.m(k))}</div></div>)}</div>
     <div className="text-xs"><div className="text-[#9b968e] mb-1">Condições (clique para ligar/desligar)</div><div className="flex flex-wrap gap-1.5">{DB.CON.map(c=>{const on=(f.cond||[]).includes(c.n);return <button key={c.n} title={resumo(c.n)||c.d} aria-pressed={on} onClick={()=>{U("cd"+j.id,c.n);setF2(j.id,{cond:on?(f.cond||[]).filter(x=>x!==c.n):[...(f.cond||[]),c.n]})}} className={"px-3 min-h-[36px] rounded-[2px] transition-colors "+(on?"bg-[#b91c1c] text-[#f2efe9]":"bg-[#0b0b0c] text-[#9b968e] hover:bg-[#27272a]")}>{c.n}</button>})}</div>{!(f.cond||[]).includes(ui["cd"+j.id])&&dicaC(j.id)}</div>
      {(f.votos||[]).filter(v=>!/Aguardando mestre/.test(v)).map((v,k)=><div key={k} className={"text-xs whitespace-pre-wrap break-words "+TILE}>{v}</div>)}</div>}
   </div>})}
  </section>}

  {tab==="bib"&&(()=>{const pas=ui.pas||1;const gr=MGR.find(g=>fl.nd>=g[1]&&fl.nd<=g[2])||MGR[MGR.length-1],sp=fl.ori==="Espírito Amaldiçoado",so=fl.ori==="Feiticeiro Jujutsu"||fl.ori==="Usuário de Maldição",
 s=morigem(mgerar(fl.pat,fl.nd,fl.di,fl.arq,fl.tam),fl),tec=mdefault(s),auto=mnome(fl)+" ("+gr[0]+")",nome=fl.nome||auto,F=p=>setFl(f=>mfix({...f,...(p.ori!==undefined&&p.nome===undefined?{nome:""}:{}),...p}));
 const criar=(f,q,nm)=>{const x=morigem(mgerar(f.pat,f.nd,f.di,f.arq,f.tam),f),r=[];for(let i=0;i<q;i++)r.push({id:muid(),nome:nm+(q>1?" "+(i+1):""),img:f.img||"",s:x,pv:x.pvMax,tmp:0,rp:x.rp,rt:x.rt,pe:x.pe,est:x.est||0,acoes:(f.pre||[]).filter(x=>x.kind==="tec").map(x=>({...x.data})),habs:(f.pre||[]).filter(x=>x.kind!=="tec").map(x=>({k:x.k,n:x.n,d:x.d})),ini:null});return r};
 const addF=(l,msg)=>{up({mesa:[...st.mesa,...l]});say(msg)};
 const salvarBib=()=>{const x=criar(fl,1,nome)[0];up({lib:[...st.lib,{id:muid(),nome:x.nome,img:x.img||"",s:x.s,acoes:x.acoes,habs:x.habs,dm:false,vta:0,nota:""}]});say("Salvo na biblioteca: "+nome+".")};
 const enc=(lista,tit)=>{const r=[];lista.forEach(([pat,q])=>{const a=Object.keys(MBEST[pat]).map(Number),nd=Math.max(Math.min(...a),Math.min(Math.max(...a),fl.nd));r.push(...criar({...fl,pat,nd},q,mnome(fl)+" "+pat+" ND"+nd))});addF(r,"Encontro "+tit+": "+r.length+" inimigos adicionados.")};
 const sugerir=()=>{const n=st.jog.length,av=Math.round(st.jog.reduce((t,j)=>t+(num(j.f.nivel)||1),0)/n);F({nd:Math.max(1,Math.min(30,av)),pat:n<=1?"Capanga":n<=3?"Comum":n<=5?"Desafio":"Calamidade"});say("Sugestão: ND "+av+" para "+n+" jogador(es).")};
 const sorteio=()=>{const ori=MR(MORI),sub=MR(MSUBS);F({ori,sub,arq:MR(Object.keys(MARQ)),di:Math.floor(Math.random()*3),nome:ori==="Espírito Amaldiçoado"?MNOM[sub]+" — "+MR(MTEMAS):MR(MPRIM)+" "+MR(MSOBR)})};
 return <section className="space-y-4">
  <section className={CARD+" space-y-4"}>
   <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className={H2}>Grimório das Maldições</h2><p className="text-xs text-[#9b968e]">Seu bestiário pessoal: encontre, consulte e leve criaturas direto para o combate.</p></div><span className="text-xs text-[#f2efe9] font-semibold tabular-nums">{st.lib.length} criatura(s)</span></div>
   {st.lib.length>0?<>
    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_auto] gap-3">
     <label className={LB}>Buscar<input className="w-full min-h-[44px]" placeholder="Nome, grau ou patamar..." value={ui.bibBusca||""} onChange={e=>U("bibBusca",e.target.value)}/></label>
     <label className={LB}>Patamar<select className="min-h-[44px]" value={ui.bibPat||"Todos"} onChange={e=>U("bibPat",e.target.value)}><option>Todos</option>{MPAT.map(p=><option key={p}>{p}</option>)}</select></label>
     <label className={LB}>Ordem<select className="min-h-[44px]" value={ui.bibOrdem||"recentes"} onChange={e=>U("bibOrdem",e.target.value)}><option value="recentes">Mais recentes</option><option value="nome">Nome (A–Z)</option><option value="nd">ND crescente</option><option value="nddesc">ND decrescente</option></select></label>
    </div>
    {(()=>{const q=(ui.bibBusca||"").trim().toLowerCase(),pat=ui.bibPat||"Todos";let itens=st.lib.filter(l=>(pat==="Todos"||l.s.pat===pat)&&(!q||[l.nome,l.s.pat,String(l.s.nd),String(l.s.grau||"")].join(" ").toLowerCase().includes(q)));itens=[...itens].sort((a,b)=>ui.bibOrdem==="nome"?a.nome.localeCompare(b.nome,"pt-BR"):ui.bibOrdem==="nd"?a.s.nd-b.s.nd:ui.bibOrdem==="nddesc"?b.s.nd-a.s.nd:0);return <><p className="text-xs text-[#9b968e] tabular-nums">{itens.length} resultado(s)</p>{itens.length?<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{itens.map(l=><article key={l.id} className="overflow-hidden rounded-[2px] border border-[#27272a] bg-[#0b0b0c]">
      <div className="flex gap-3 p-3">
       {l.img?<img src={l.img} alt={"Retrato de "+l.nome} className="w-24 h-28 shrink-0 rounded-[2px] object-cover"/>:<div className="w-24 h-28 shrink-0 rounded-[2px] bg-[#121214] flex items-center justify-center text-3xl text-[#f2efe9]">{(l.nome||"?")[0]}</div>}
       <div className="min-w-0 flex-1 flex flex-col">
        <b className="leading-tight break-words">{l.nome}</b><span className="text-xs text-[#f2efe9] mt-1 tabular-nums">{l.s.pat} · ND {l.s.nd}</span>
        <div className="text-[11px] text-[#9b968e] mt-2 space-y-0.5 tabular-nums"><div>PV <b className="text-[#f2efe9]">{l.s.pvMax}</b> · Defesa <b className="text-[#f2efe9]">{l.s.def}</b></div><div>{l.s.restrito?"Estamina":"PE"} <b className="text-[#f2efe9]">{l.s.restrito?l.s.est:l.s.pe}</b> · RD <b className="text-[#f2efe9]">{l.s.rd}</b></div><div>{(l.acoes||[]).length} ação(ões) · {(l.habs||[]).length} habilidade(s)</div></div>
        <div className="flex flex-wrap gap-1 mt-auto pt-2"><button className={PRI+" min-h-[44px]"} onClick={()=>daLib(l,1)}>+ Combate</button><button className={BTN+" min-h-[44px]"} onClick={()=>daLib(l,4)}>×4</button><button className={BTN+" min-h-[44px] text-[#b91c1c]"} onClick={async()=>await UI.confirm("Remover \""+l.nome+"\" do Grimório?")&&up({lib:st.lib.filter(x=>x.id!==l.id)})}>Remover</button></div>
       </div>
      </div>
      <details className="border-t border-[#27272a] group"><summary className="cursor-pointer list-none flex items-center justify-between gap-2 px-3 min-h-[44px] text-xs font-bold text-[#f2efe9] hover:bg-[#27272a]"><span className="flex items-center gap-2">Abrir ficha completa da criatura</span><span className="text-[#9b968e] group-open:rotate-180 transition-transform">⌄</span></summary>
       <div className="border-t border-[#27272a] p-3 space-y-3 text-xs text-[#9b968e] bg-[#121214]">
        <div className="grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)] gap-3 rounded-[2px] bg-[#0b0b0c] p-3">
         <div className="w-full">{l.img?<img src={l.img} alt={"Retrato de "+l.nome} className="w-full h-48 sm:h-52 object-cover rounded-[2px]"/>:<div className="w-full h-48 sm:h-52 rounded-[2px] bg-[#121214] flex items-center justify-center text-5xl text-[#f2efe9]">{(l.nome||"?")[0]}</div>}</div>
         <div className="min-w-0 flex flex-col gap-2"><div><div className="text-[10px] tracking-widest text-[#f2efe9] font-bold">Arquivo do Grimório</div><h3 className={"!text-2xl font-extrabold leading-none break-words "+TITULO}>{l.nome}</h3><p className="text-xs text-[#9b968e] tabular-nums">{l.s.pat} · ND {l.s.nd}{l.s.grau?" · "+l.s.grau:""}{l.s.ori?" · "+l.s.ori:""}</p></div>
          <div className="grid grid-cols-2 gap-2"><div className="rounded-[2px] bg-[#121214] p-2"><span className="text-[#9b968e]">Pontos de vida</span><div className="text-base font-bold text-[#f2efe9] tabular-nums">{l.s.pvMax}</div></div><div className="rounded-[2px] bg-[#121214] p-2"><span className="text-[#9b968e]">Defesa</span><div className="text-base font-bold text-[#f2efe9] tabular-nums">{l.s.def}</div></div><div className="rounded-[2px] bg-[#121214] p-2"><span className="text-[#9b968e]">{l.s.restrito?"Estamina":"Pontos de energia"}</span><div className="text-base font-bold text-[#f2efe9] tabular-nums">{l.s.restrito?(l.s.est||0):(l.s.pe||0)}</div></div><div className="rounded-[2px] bg-[#121214] p-2"><span className="text-[#9b968e]">Redução de dano</span><div className="text-base font-bold text-[#f2efe9] tabular-nums">{l.s.rd||0}</div></div></div>
          <label className={BTN+" min-h-[44px] inline-flex items-center w-fit cursor-pointer"}>Trocar retrato<input type="file" accept="image/*" className="hidden" onChange={e=>{const file=e.target.files&&e.target.files[0];e.target.value="";if(!file)return;if(!file.type.startsWith("image/")||file.size>8*1024*1024){UI.toast("Escolha uma imagem de até 8 MB.","erro");return;}const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const z=Math.min(1,720/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*z));c.height=Math.max(1,Math.round(im.height*z));c.getContext("2d").drawImage(im,0,0,c.width,c.height);const img=c.toDataURL("image/jpeg",.78);up({lib:st.lib.map(x=>x.id===l.id?{...x,img}:x)});};im.onerror=()=>UI.toast("Não foi possível abrir a imagem.","erro");im.src=rd.result;};rd.readAsDataURL(file);}}/></label>
         </div>
        </div>
        <div className="rounded-[2px] bg-[#0b0b0c] p-3 space-y-2"><b className="text-[#f2efe9] text-xs">Combate</b><div className="grid grid-cols-2 sm:grid-cols-4 gap-2"><div className="bg-[#121214] rounded-[2px] p-2">Acerto <b className="block text-sm text-[#f2efe9] tabular-nums">{sg(l.s.ac)}</b></div><div className="bg-[#121214] rounded-[2px] p-2">CD <b className="block text-sm text-[#f2efe9] tabular-nums">{l.s.cd}</b></div><div className="bg-[#121214] rounded-[2px] p-2">Iniciativa <b className="block text-sm text-[#f2efe9] tabular-nums">{sg(l.s.ini)}</b></div><div className="bg-[#121214] rounded-[2px] p-2">Deslocamento <b className="block text-sm text-[#f2efe9] tabular-nums">{l.s.desl} m</b></div></div></div>
        <div className="rounded-[2px] bg-[#0b0b0c] p-3"><b className="text-[#f2efe9] text-xs">Atributos</b><div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 mt-2">{[["FOR","FOR"],["DES","DES"],["CON","CON"],["INT","INT"],["SAB","SAB"],["PRE","PRE"]].map(([n,k])=><div key={k} className="bg-[#121214] rounded-[2px] p-2 text-center"><div className="text-[10px] text-[#9b968e]">{n}</div><b className="tabular-nums">{(l.s.a&&(l.s.a[k]??(k==="PRE"?l.s.a.CAR:undefined)))??"—"}</b></div>)}</div></div>
        <div className="rounded-[2px] bg-[#0b0b0c] p-3"><b className="text-[#f2efe9] text-xs">Resistências e defesas</b><div className="grid grid-cols-2 gap-1.5 mt-2">{MTRS.map(([n,k])=><div key={k} className="bg-[#121214] rounded-[2px] p-2">{n} <b className="float-right tabular-nums">{l.s.tr&&l.s.tr[n]!==undefined?sg(l.s.tr[n]):"—"}</b></div>)}</div><div className="grid grid-cols-2 gap-1.5 mt-1.5"><div className="bg-[#121214] rounded-[2px] p-2">RD <b className="tabular-nums">{l.s.rd}</b></div><div className="bg-[#121214] rounded-[2px] p-2">Imunidade <b>{l.s.ig||"—"}</b></div><div className="bg-[#121214] rounded-[2px] p-2">Percepção <b className="tabular-nums">{sg(l.s.perc)}</b></div><div className="bg-[#121214] rounded-[2px] p-2">Atenção <b className="tabular-nums">{sg(l.s.aten)}</b></div></div></div>
        {(l.acoes||[]).length>0&&<div className="rounded-[2px] bg-[#0b0b0c] p-3"><b className="text-[#f2efe9] text-xs">Ações</b>{l.acoes.map((a,i)=><div key={i} className="mt-1.5 rounded-[2px] bg-[#121214] p-2"><b>{a.n}</b><div className="text-[#9b968e]">{a.d}</div></div>)}</div>}
        {(l.habs||[]).length>0&&<div className="rounded-[2px] bg-[#0b0b0c] p-3"><b className="text-[#f2efe9] text-xs">Habilidades</b>{l.habs.map((h,i)=><div key={i} className="mt-1.5 rounded-[2px] bg-[#121214] p-2"><b>{h.n}</b><div className="text-[#9b968e]">{h.d}</div></div>)}</div>}
        <label className="flex flex-col gap-1 rounded-[2px] bg-[#0b0b0c] p-3"><b className="text-[#f2efe9] text-xs">Anotações privadas do mestre</b><textarea className="w-full mt-1 bg-[#121214] border border-[#27272a] rounded-[2px] p-2" rows="3" placeholder="Fraquezas percebidas, comportamento, pistas, ganchos narrativos..." value={l.nota||""} onChange={e=>up({lib:st.lib.map(x=>x.id===l.id?{...x,nota:e.target.value}:x)})}/></label>
       </div>
      </details>
     </article>)}</div>:<p className="text-center text-sm text-[#9b968e] py-5">Nenhuma criatura encontrada. Tente outro nome ou filtro.</p>}</>})()}
   </>:<div className="rounded-[2px] border border-dashed border-[#27272a] p-6 text-center"><b className={H3}>Seu Grimório ainda está vazio</b><p className="text-xs text-[#9b968e] mt-1">Crie um inimigo abaixo e use “Salvar na biblioteca” para montar seu bestiário.</p></div>}
  </section>
  <div className={CARD+" space-y-3"}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className={H2}>Criador de inimigos</h2><div className="flex gap-1">{st.jog.length>0&&<button className={BTN+" min-h-[44px]"} onClick={sugerir}>Sugerir pelo grupo</button>}<button className={BTN+" min-h-[44px]"} onClick={sorteio}>Sortear inimigo</button></div></div>
   <details className="text-xs"><summary className="cursor-pointer min-h-[36px] flex items-center text-[#f2efe9]">Modelos prontos (<span className="tabular-nums mx-1">{MMOD.length}</span>) — começar por um deles</summary>
   <div className="flex gap-2 overflow-x-auto pb-1">{MMOD.map(p=><button key={p.t} className={MCH(false)+" whitespace-nowrap text-left"} onClick={()=>F({...p.f,nome:p.t})}><div>{p.t}</div><div className="text-[10px] font-normal opacity-70">{p.d}</div></button>)}</div></details></div>
   <nav className="grid grid-cols-5 gap-1 p-1 bg-[#121214] border border-[#27272a] rounded-[2px]">{[[1,"Tipo"],[2,"Grau e ND"],[3,"Patamar"],[4,"Perfil"],[5,"Técnicas"]].map(([k,n])=><button key={k} onClick={()=>U("pas",k)} className={"min-h-[44px] rounded-[2px] text-[11px] sm:text-sm font-semibold transition-colors "+(pas===k?"bg-[#b91c1c] text-[#f2efe9]":"text-[#9b968e] hover:text-[#f2efe9]")}>{k}·{n}</button>)}</nav>
  {pas===1&&<><div className={CARD+" space-y-3"}><b className={H3}>1 · Tipo</b>
   <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{MTIPOS.map(t=><button key={t.o} className={MCH(fl.ori===t.o)+" text-left"} onClick={()=>F({ori:t.o})}><div>{t.n}</div><div className="text-[10px] font-normal opacity-80">{t.d}</div></button>)}</div>
   {sp&&<div className="flex flex-wrap items-center gap-1 text-xs"><span className="text-[#9b968e]">Espírito:</span>{MSUBS.map(x=><button key={x} className={MCH(fl.sub===x)} onClick={()=>F({sub:x})}>{MNOM[x]}</button>)}{fl.pat!=="Lacaio"&&<label className="ml-2 flex items-center gap-2 min-h-[36px]"><input type="checkbox" checked={fl.ae} onChange={e=>F({ae:e.target.checked})}/> Aumento de Energia</label>}</div>}
   {fl.ori==="Não-Feiticeiro"&&<label className="flex items-center gap-2 min-h-[36px] text-xs text-[#f2efe9]"><input type="checkbox" checked={!!fl.restrito} onChange={e=>F({restrito:e.target.checked})}/> Restringido (usa Estamina no lugar de PE)</label>}{so&&<div className="flex flex-wrap items-center gap-1 text-xs"><span className="text-[#9b968e]">Frutos da Experiência:</span>{MFR.map(x=><button key={x} className={MCH(fl.fr===x)} onClick={()=>F({fr:x})}>{x}</button>)}</div>}</div>
  </>}{pas===2&&<><div className={CARD+" space-y-3"}><b className={H3}>2 · Grau e ND</b>
   <div className="flex flex-wrap gap-1">{MGR.map(g=><button key={g[0]} className={MCH(g[0]===gr[0])} onClick={()=>F({nd:g[1]})}>{g[0]}</button>)}</div>
   <div className="flex flex-wrap items-center gap-1 text-xs"><span className="text-[#9b968e]">ND:</span>{Array.from({length:gr[2]-gr[1]+1},(_,i)=>gr[1]+i).map(n=><button key={n} className={MCH(fl.nd===n)+" tabular-nums"} onClick={()=>F({nd:n})}>{n}</button>)}</div></div>
  </>}{pas===3&&<><div className={CARD+" space-y-3"}><b className={H3}>3 · Patamar (papel na cena)</b>
   <p className="text-xs text-[#9b968e]">O Patamar define a dificuldade e quantos jogadores devem enfrentar a criatura. Menos jogadores que o recomendado sobe a dificuldade em 1 passo; mais jogadores, desce 1 passo (Grimório).</p>
   <p className="text-xs text-[#f2efe9]">{dificPat(fl.pat)}</p>
   <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">{MPAT.map(p=><button key={p} disabled={!MBEST[p][fl.nd]} className={MCH(fl.pat===p,!MBEST[p][fl.nd])+" text-left"} onClick={()=>F({pat:p})}><div>{p}</div><div className="text-[10px] font-normal opacity-80">{MPATI[p][0]} · {MPATI[p][1]}</div></button>)}</div></div>
  </>}{pas===4&&<><div className={CARD+" space-y-3"}><b className={H3}>4 · Perfil, estilo e tamanho</b>
   <ul className="text-xs text-[#9b968e] list-disc pl-5 space-y-0.5"><li><b className="text-[#f2efe9]">Iniciante:</b> valores mais baixos; para criaturas mais fracas e uma primeira experiência mais leve no sistema.</li><li><b className="text-[#f2efe9]">Intermediário:</b> para jogadores casuais que conhecem o sistema mas não otimizam a ficha por completo.</li><li><b className="text-[#f2efe9]">Experiente:</b> a forma mais poderosa; para mesas que otimizam muito e querem combates difíceis.</li></ul>
   <div className="flex flex-wrap items-center gap-1 text-xs">{MDIFS.map((d,i)=><button key={d} className={MCH(fl.di===i)} onClick={()=>F({di:i})}>{d}</button>)}</div>
   <div className="flex flex-wrap items-end gap-2 text-xs"><span className="text-[#9b968e]" title="O estilo define quais atributos são mais fortes; o atributo entre parênteses é o atributo-chave (Acerto e CD).">Estilo:</span>{Object.keys(MARQ).map(a=><button key={a} className={MCH(fl.arq===a)} onClick={()=>F({arq:a})}>{a} ({MARQ[a][0]})</button>)}
    <label className={LB+" ml-2"} title="O tamanho multiplica o deslocamento da criatura.">Tamanho<select className="min-h-[36px]" value={fl.tam} onChange={e=>F({tam:e.target.value})}>{Object.keys(MTAMS).map(t=><option key={t}>{t}</option>)}</select></label></div></div>
  </>}{pas===5&&<div className={CARD+" space-y-3"}><b className={H3}>5 · Técnicas e feitiços (opcional)</b>
    <p className="text-xs text-[#9b968e]">As escolhas abaixo entram na ficha de cada inimigo criado. Você também pode adicionar ou trocar depois, na mesa.</p>
    <div className="grid sm:grid-cols-2 gap-2"><button className={BTN+" min-h-[44px]"} onClick={()=>setFl(f=>({...f,pre:mdefault(s).map(d=>({kind:"tec",data:d}))}))}>Usar técnicas básicas do tipo</button><button className={BTN+" min-h-[44px]"} onClick={()=>setFl(f=>({...f,pre:[]}))}>Limpar</button></div>
    {(fl.pre||[]).map((x,i)=><div key={i} className={"flex items-center gap-2 text-xs "+TILE}><b className="flex-1">{x.kind==="tec"?x.data.n:x.n}</b><span className="text-[#9b968e]">{x.kind==="tec"?MTIPO[x.data.tipo]:MKL[x.k]}</span><button aria-label="Remover" className="text-[#b91c1c] min-h-[36px] min-w-[36px]" onClick={()=>setFl(f=>({...f,pre:f.pre.filter((_,j)=>j!==i)}))}>✕</button></div>)}
    <Catalogo onPick={it=>setFl(f=>({...f,pre:[...(f.pre||[]),it]}))}/></div>}
   <div className={CARD+" space-y-3"}>
    <div className="flex flex-wrap items-center justify-between gap-2"><div><b className={H3}>Retrato da criatura</b><p className="text-xs text-[#9b968e]">Adicione uma imagem para identificar a maldição ou o inimigo na biblioteca e no combate.</p></div><label className={BTN+" min-h-[44px] inline-flex items-center cursor-pointer"}>{fl.img?"Trocar imagem":"Adicionar imagem"}<input type="file" accept="image/*" className="hidden" onChange={imagemInimigo}/></label></div>
    {fl.img?<div className="flex items-center gap-3"><img src={fl.img} alt="Prévia do inimigo" className="w-24 h-24 rounded-[2px] object-cover"/><button className={BTN+" min-h-[44px] text-[#b91c1c]"} onClick={()=>F({img:""})}>Remover imagem</button></div>:<div className="h-20 rounded-[2px] border border-dashed border-[#27272a] flex items-center justify-center text-xs text-[#9b968e]">Sem imagem — você pode adicionar uma agora ou depois</div>}
   </div>
   <div className={CARD+" space-y-3 !border-[#b91c1c]"}>
   <div className="flex flex-wrap items-end gap-3"><label className={LB+" flex-1 min-w-[10rem]"}>Nome<input className="font-bold w-full min-h-[44px]" placeholder={auto} value={fl.nome} onChange={e=>setFl({...fl,nome:e.target.value})}/></label><span className="text-xs text-[#9b968e] pb-3 tabular-nums">{gr[0]} · {fl.pat} ND {fl.nd} · BT +{s.bt}</span></div>
   <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">{ATTRS.map(([k])=><div key={k} className={TILE}><div className="text-[#9b968e]">{k}</div><b className="tabular-nums">{s.a[k]}</b> <span className="text-[#f2efe9] tabular-nums">{sg(mod(s.a[k]))}</span></div>)}</div>
   <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#9b968e] tabular-nums">{[["PV",s.pvMax],[s.restrito?"Estamina":"PE",s.restrito?s.est:s.pe],["Defesa",s.def],["RD",s.rd+(s.ig?" (ignora "+s.ig+")":"")],["Acerto",sg(s.ac)],["CD",s.cd],["Atenção",s.aten],["Iniciativa",sg(s.ini)],["Desl.",s.desl+" m"],["Guarda",s.guarda],["Ações",s.acoes],["Dotes",s.dotes]].map(([l,x])=><span key={l}>{l} <b className="text-[#f2efe9]">{x}</b></span>)}</div>
   <div className="text-xs text-[#9b968e] tabular-nums">TR: {MTRS.map(([n])=>n+" "+sg(s.tr[n])).join(" · ")}</div>
   <div className="text-xs text-[#f2efe9]">Regra de acerto: a rolagem de ataque precisa ser igual ou maior que a Defesa do alvo.</div>
   <details className="text-xs text-[#9b968e]"><summary className="cursor-pointer min-h-[36px] flex items-center text-[#f2efe9]">Habilidades de origem</summary><ul className="list-disc pl-5 space-y-0.5 mt-1">{s.traits.map((t,i)=><li key={i}>{t}</li>)}</ul></details>
   <div className="flex flex-wrap items-center gap-1 text-xs">{(()=>{const q=mquota(s);return [["Ações comuns",q.com],["Bônus",q.rap],["Características",q.car],["Dotes",q.dot],["Treinamentos",q.trn]].map(([l,t])=><span key={l} className="px-2 py-0.5 rounded-[2px] bg-[#0b0b0c] tabular-nums">{l} <b>0/{t}</b></span>)})()}<span className="text-[#9b968e]">{(fl.pre||[]).length>0?(fl.pre||[]).length+" técnica(s) escolhida(s) no passo 5.":"Sem técnicas: escolha no passo 5 ou na mesa."}</span></div>
   <div className="flex flex-wrap items-end gap-3 text-sm"><label className={LB}>Qtd<input type="number" min="1" max="12" className={"w-14 min-h-[44px] "+NI} value={fl.qtd} onChange={e=>setFl({...fl,qtd:Math.max(1,Math.min(12,num(e.target.value)||1))})}/></label>
    <button className={PRI+" min-h-[44px] flex-1 sm:flex-none"} onClick={()=>addF(criar(fl,fl.qtd,nome),"Adicionado à mesa: "+nome+(fl.qtd>1?" ×"+fl.qtd:""))}>+ Adicionar à mesa{fl.qtd>1?" ×"+fl.qtd:""}</button><button className={BTN+" min-h-[44px] flex-1 sm:flex-none"} onClick={salvarBib}>Salvar na biblioteca</button></div>
   <div className="flex flex-wrap items-center gap-1 text-xs border-t border-[#27272a] pt-3"><span className="text-[#9b968e]">Encontros rápidos neste ND:</span>
    <button className={BTN+" min-h-[44px]"} onClick={()=>enc([["Lacaio",4],["Capanga",1]],"Horda")}>Horda (4 Lacaios + 1 Capanga)</button><button className={BTN+" min-h-[44px]"} onClick={()=>enc([["Desafio",1],["Capanga",2]],"Chefe")}>Chefe + 2 Capangas</button><button className={BTN+" min-h-[44px]"} onClick={()=>enc([["Comum",2]],"Dupla")}>Dupla de Comuns</button></div>
  </div>
  <details className={CARD}><summary className="cursor-pointer min-h-[36px] flex items-center font-bold">Catálogo de técnicas e habilidades (consulta)</summary><div className="mt-2"><Catalogo onPick={null}/></div></details>
 </section>})()}

  {tab==="mesa"&&(()=>{const vez=ordem.find(o=>o.k===st.turno),ult=rolagens[0],G="text-xs font-semibold text-[#9b968e]";
   const bloco=(t,c)=><div className="border-t border-[#27272a] pt-3 space-y-2"><h3 className="text-sm font-bold">{t}</h3>{c}</div>;
   const marcar=v=>setUi(o=>({...o,...Object.fromEntries(st.mesa.map(m=>["x"+m.id,v]))}));
   const chk=(on,fn,t)=><label className="flex items-center gap-2 min-h-[36px]"><input type="checkbox" checked={on} onChange={e=>fn(e.target.checked)}/> {t}</label>;
   return <section className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
   <div className="min-w-0 space-y-3">
   <div className="sticky top-[60px] z-20 rounded-[2px] border border-[#27272a] bg-[#121214] p-3">
    <div className="flex flex-wrap items-center gap-3">
     <b className={"text-3xl leading-none tabular-nums "+TITULO}>Rodada {st.rod}</b>
     <div role="status" className="min-w-0 flex-1 border-l-[3px] border-[#b91c1c] pl-3"><span className="block text-xs text-[#9b968e]">Vez de</span><b className="block truncate">{vez?vez.n:"Combate não iniciado"}</b></div>
     <button className={BTN+" min-h-[44px]"} disabled={!st.turno} onClick={()=>passo(-1)}>Anterior</button><button className={PRI+" min-h-[44px]"} onClick={()=>passo(1)}>Próximo</button></div>
    {ult&&<p className="lg:hidden mt-2 text-xs break-words">{ult.titulo}{ult.total!=null&&<> · <b className="tabular-nums">{ult.total}</b></>}</p>}
   </div>
   <div className={CARD+" !p-0"}>
    <div className="flex flex-wrap items-center gap-2 p-3"><h2 className={H2+" mr-auto"}>Iniciativa</h2><button className={BTN} onClick={()=>iniciativa(true)}>Rolar inimigos</button><button className={BTN} disabled={!st.mesa.some(derrotada)} onClick={async()=>await UI.confirm("Remover as criaturas derrotadas?")&&tirar(st.mesa.filter(derrotada).map(m=>m.id))}>Limpar derrotadas</button></div>
    {!fila.length&&<p className="border-t border-[#27272a] p-3 text-sm text-[#9b968e]">Ninguém em cena. Adicione criaturas na Biblioteca.</p>}
    {fila.map(o=>{const fora=o.m&&derrotada(o.m),pv=o.m?o.m.pv+"/"+o.m.s.pvMax:o.j.f.pv[0]+"/"+o.j.f.pv[1],grava=e=>{if(e.target.value!==String(o.i??""))setIni(o.k,e.target.value)};
     return <div key={o.k} aria-current={st.turno===o.k?"true":undefined} className={"flex items-center gap-2 border-t border-l-4 border-t-[#27272a] px-2 py-1 text-sm "+(st.turno===o.k?"border-l-[#b91c1c] bg-[#0b0b0c] ":"border-l-transparent ")+(fora?"opacity-40":"")}>
      <input key={o.i??""} type="number" aria-label={"Iniciativa de "+o.n} placeholder="—" className={"w-12 shrink-0 min-h-[34px] "+NI} defaultValue={o.i??""} onBlur={grava} onKeyDown={e=>e.key==="Enter"&&grava(e)}/>
      <b className={"min-w-0 flex-1 truncate "+(fora?"line-through":"")}>{o.n}</b><span title={((o.j?o.j.f.cond:o.m.cond)||[]).map(c=>c+": "+resumo(c)).join("\n")||undefined} className="truncate max-w-[10rem] text-xs text-[#9b968e]">{o.j?"Jogador":(o.m.cond||[]).join(", ")}</span><span className="shrink-0 w-20 text-right text-xs tabular-nums">PV {pv}</span></div>})}
   </div>
   {dif&&<div className={CARD+" text-xs text-[#9b968e]"}><b className="text-[#f2efe9]">Dificuldade do encontro:</b> {dif}</div>}
    {Object.values(st.mesa.reduce((g,m)=>{const b=nomeBase(m.nome);(g["$"+b]=g["$"+b]||[]).push(m);return g},{})).some(g=>g.length>1)&&<label className="flex items-center gap-2 min-h-[40px] text-sm"><input type="checkbox" checked={!!st.horda} onChange={e=>up({horda:e.target.checked})}/> Agrupar horda (mesmo nome)</label>}
    {(()=>{const cartao=(m)=>{const s=m.s,q=mquota(s),uc=(m.acoes||[]).reduce((t,a)=>t+(a.rap?0:1)+(a.vs?1:0),0),ur=(m.acoes||[]).filter(a=>a.rap).length,hc=ks=>(m.habs||[]).filter(h=>ks.includes(h.k)).length;
    const fechado=st.comp&&!ui["e"+m.id];
    return <article key={m.id} className={CARD+" space-y-3 !border-l-4 "+(derrotada(m)?"opacity-50 ":"")+(st.turno===m.id?"!border-l-[#b91c1c]":"")}>
    <header className="flex items-start gap-3">
     {m.img?<img src={m.img} alt="" className="w-16 h-16 shrink-0 rounded-[2px] object-cover"/>:<div aria-hidden="true" className={"w-16 h-16 shrink-0 flex items-center justify-center rounded-[2px] border border-[#27272a] bg-[#0b0b0c] text-2xl "+TITULO}>{(m.nome||"?").charAt(0)}</div>}
     <div className="min-w-0 flex-1 space-y-1">
      <div className="flex items-center gap-2"><input type="checkbox" aria-label={"Marcar "+m.nome} checked={!!ui["x"+m.id]} onChange={e=>U("x"+m.id,e.target.checked)}/><input aria-label="Nome" className={"min-w-0 flex-1 min-h-[36px] text-lg font-bold "+(derrotada(m)?"line-through":"")} {...(st.horda?{key:m.nome,defaultValue:m.nome,onBlur:e=>e.target.value!==m.nome&&setM(m.id,()=>({nome:e.target.value}))}:{value:m.nome,onChange:e=>setM(m.id,()=>({nome:e.target.value}))})}/>
       {st.comp&&<button className={BTN} onClick={()=>U("e"+m.id,fechado)}>{fechado?"Abrir":"Recolher"}</button>}</div>
      <div className="flex flex-wrap gap-x-4 text-sm text-[#9b968e] tabular-nums">{[["Def",s.def],["RD",s.rd],["CD",s.cd],["Aten",s.aten]].map(([l,x])=><span key={l}>{l} <b className="text-[#f2efe9]">{x}</b></span>)}</div>
      <div className="text-xs text-[#9b968e]">{mgrau(s.nd)} · {s.pat} ND {s.nd} · {MDIFS[s.di]}{derrotada(m)&&<b className="ml-2 border border-[#b91c1c] px-1.5 text-[#f2efe9]">Derrotada</b>}</div>
     </div>
    </header>
    {rapido(m)}
    {!fechado&&<details><summary className="cursor-pointer min-h-[40px] flex items-center text-sm font-semibold border-t border-[#27272a]">Ficha, testes e edição</summary><div className="space-y-3 pt-2">
    {bloco("Stats",<><div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#9b968e] tabular-nums">{[["Defesa",s.def],["Atenção",s.aten],["Acerto",sg(s.ac)],["Dano",s.dado],["CD",s.cd],["RD",s.rd+(s.ig?" (ignora "+s.ig+")":"")],[s.restrito?"Estamina":"PE",s.restrito?m.est:s.pe],["Guarda",s.guarda],["Desl.",s.desl+" m"],["Ações",s.acoes],["Dotes",s.dotes]].map(([l,x])=><span key={l}>{l} <b className="text-[#f2efe9]">{x}</b></span>)}</div><div className="flex flex-wrap gap-1 text-xs">{[["Ações comuns",uc,q.com],["Bônus",ur,q.rap],["Características",hc(["car","esp"]),q.car],["Dotes",hc(["dot"]),q.dot],["Treinamentos",hc(["trn"]),q.trn]].map(([l,u,t])=><span key={l} className={"px-2 py-0.5 rounded-[2px] tabular-nums "+(u>t?"bg-[#b91c1c]/40":u===t&&t>0?"bg-[#27272a]":"bg-[#0b0b0c]")}>{l} <b>{u}/{t}</b></span>)}<span className="px-2 py-0.5 rounded-[2px] bg-[#0b0b0c] text-[#9b968e]">+ Movimento e Reação (1 cada) · Aptidões: {hc(["apt"])} (livres)</span></div>{(s.traits||[]).length>0&&<details className="text-xs text-[#9b968e]"><summary className="cursor-pointer min-h-[36px] flex items-center text-[#f2efe9]">{s.ori} — habilidades de origem</summary><ul className="list-disc pl-5 space-y-0.5 mt-1">{s.traits.map((t,i)=><li key={i}>{t}</li>)}</ul></details>}<div className="flex flex-wrap items-end gap-2 text-xs">
     <label className="flex items-center gap-2 min-h-[36px]"><input type="checkbox" checked={!!m.dm} onChange={e=>setM(m.id,()=>({dm:e.target.checked}))}/> Desafiando a Morte</label>
     {m.dmOn&&<><span className="px-3 py-1 rounded-[2px] bg-[#b91c1c]/40 text-[#f2efe9] tabular-nums">EM DESAFIANDO A MORTE · CD {25+Math.floor((m.neg||0)/50)} ({m.neg||0} de vida negativa) · metade das ações, cura pela metade</span><button className={PRI+" min-h-[44px]"} onClick={()=>testeDM(m)}>Teste de Fortitude</button>{m.final&&<span className="text-[#f2efe9]">Suscetível a finalização (ação completa)</span>}</>}
     <label className={LB}>Vida temp. por ataque<input type="number" className={"w-16 min-h-[44px] "+NI} value={m.vta||0} onChange={e=>setM(m.id,()=>({vta:num(e.target.value)}))}/></label>
     <button className={BTN+" min-h-[44px]"} onClick={()=>{setM(m.id,()=>({tmp:Math.max(m.tmp,m.vta||0)}));say(m.nome+" recebe vida temporária por ataque ("+(m.vta||0)+"; não acumula).")}}>Aplicar</button>
     <button className={BTN+" min-h-[44px]"} onClick={()=>{const f=(m.fase||1)+1;setM(m.id,()=>({fase:f}));say(m.nome+" entra na fase "+f+".")}}>{m.fase>1?"Fase "+m.fase+" · avançar":"Segunda fase"}</button></div></>)}
    {bloco("Testes e TRs",<><div className="flex flex-wrap gap-1.5 text-sm"><button className={BTN} onClick={()=>teste(m,"Iniciativa",s.ini)}>Iniciativa</button><button className={BTN} onClick={()=>teste(m,"Percepção",s.perc)}>Percepção</button>
     {MTRS.map(([n])=><button key={n} className={BTN+" tabular-nums"} onClick={()=>teste(m,"TR "+n,s.tr[n])}>{n} {sg(s.tr[n])}</button>)}</div>{(s.rp>0||s.rt>0)&&<div className="flex flex-wrap gap-4 text-xs text-[#9b968e]">{[["Resist. Parcial","rp"],["Resist. Total","rt"]].map(([l,k])=>s[k]>0&&<span key={k} className="flex items-center gap-2">{l}<button aria-label={"Diminuir "+l} className={STEP} onClick={()=>setM(m.id,()=>({[k]:Math.max(0,m[k]-1)}))}>−</button><b className="tabular-nums">{m[k]}/{s[k]}</b></span>)}</div>}</>)}
    {bloco(s.restrito?"Estamina":"PE",<div className="flex flex-wrap items-center gap-2 text-xs"><span className="text-[#9b968e] tabular-nums">{s.restrito?"Estamina":"PE"} <b className="text-[#f2efe9]">{s.restrito?(m.est??s.est)+"/"+s.est:(m.pe??s.pe)+"/"+s.pe}</b></span>
      <button aria-label="Diminuir" className={STEP} onClick={()=>setM(m.id,()=>s.restrito?{est:Math.max(0,(m.est??s.est)-1)}:{pe:Math.max(0,(m.pe??s.pe)-1)} )}>−</button><button aria-label="Aumentar" className={STEP} onClick={()=>setM(m.id,()=>s.restrito?{est:Math.min(s.est,(m.est??s.est)+1)}:{pe:Math.min(s.pe,(m.pe??s.pe)+1)} )}>+</button>
      {s.regen>0&&<button className={BTN+" min-h-[44px]"} onClick={()=>regen(m)}>Regenerar (4 PE)</button>}</div>)}
    {bloco("Golpes e habilidades",<><div className="flex flex-wrap gap-1.5"><button className={PRI+" min-h-[44px]"} onClick={()=>U("cat"+m.id,!ui["cat"+m.id])}>{ui["cat"+m.id]?"Fechar catálogo":"+ Adicionar do catálogo"}</button>
      <button className={BTN+" min-h-[44px]"} onClick={()=>{const p=mpreencher(m),n=p.acoes.length-(m.acoes||[]).length,h=p.habs.length-(m.habs||[]).length;setM(m.id,()=>p);say(m.nome+": "+(n||h?n+" ação(ões) e "+h+" habilidade(s) adicionada(s).":"nada a acrescentar."))}}>Preencher técnicas básicas</button></div>
     {ui["cat"+m.id]&&<Catalogo onPick={it=>pegar(m,it)}/>}
     {(m.acoes||[]).map((a,i)=>{const c=macao(s,a),dadoEf=dadoAcao(s,a,c),lv=MCONDLV[a.cn]||0;return <div key={i} className={"flex flex-wrap items-center gap-2 text-xs bg-[#0b0b0c] rounded-[2px] p-3"}>
      <button className={PRI+" min-h-[44px]"} onClick={()=>usar(m,a)}>Usar</button><input aria-label="Nome da ação" className="font-bold w-44 min-h-[44px]" value={a.n} onChange={e=>setA(m,i,{n:e.target.value})}/>{a.d&&<span className="w-full text-[10px] text-[#9b968e] order-last">{a.d}</span>}
      <select aria-label="Tipo" value={a.tipo} onChange={e=>setA(m,i,{tipo:e.target.value,tr:e.target.value.startsWith("tr")?(a.tr||"Fortitude"):undefined})}>{Object.entries(MTIPO).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select>
      {a.tr&&<select aria-label="Teste de resistência" value={a.tr} onChange={e=>setA(m,i,{tr:e.target.value})}>{MTRS.map(([n])=><option key={n}>{n}</option>)}</select>}
      <span className="text-[#9b968e] tabular-nums">{c.alc} · {a.tipo==="trind"||a.tipo==="trarea"?"CD "+c.cd:"Acerto "+sg(c.ac)} · <b className="text-[#f2efe9]">{dadoEf}</b>{a.dadoManual?" (manual)":""}{c.pe>0&&" · "+c.pe+" PE"}{a.max&&" · recarga 4, ignora RD"}</span>
      <label className={LB}>Dano manual<input aria-label="Dano do ataque (opcional)" className="w-28 min-h-[40px] tabular-nums" placeholder={c.dado} title="Ex.: 2d6+4. Deixe vazio para automático." value={a.dadoManual||""} onChange={e=>setA(m,i,{dadoManual:e.target.value})}/></label>
      <label className={LB}>Tipo de dano<input className="w-32 min-h-[40px]" value={a.dano||""} onChange={e=>setA(m,i,{dano:e.target.value})}/></label>
      <details className="w-full text-[#9b968e]"><summary className="cursor-pointer min-h-[36px] flex items-center text-[#f2efe9]">ajustes: condição, versatilidade, bônus</summary><div className="flex flex-wrap items-center gap-2 mt-1"><select aria-label="Condição" value={a.cn||""} onChange={e=>setA(m,i,{cn:e.target.value})}><option value="">Sem condição</option>{Object.entries(MCONDS).filter(([l])=>+l<=s.bt-1).map(([l,arr])=><optgroup key={l} label={["","Fraca","Média","Forte","Extrema"][l]}>{arr.map(x=><option key={x} value={x}>{x}</option>)}</optgroup>)}</select>
      <select aria-label="Versatilidade" value={a.vs||""} onChange={e=>setA(m,i,{vs:e.target.value})}><option value="">Sem versatilidade (+1 ação)</option>{MVS.map(x=><option key={x}>{x}</option>)}</select>
      {lv>0&&<label className="flex items-center gap-2 min-h-[36px]"><input type="checkbox" checked={!!a.pe} onChange={e=>setA(m,i,{pe:e.target.checked})}/> condição em PE</label>}
      <label className="flex items-center gap-2 min-h-[36px]"><input type="checkbox" checked={!!a.rap} onChange={e=>setA(m,i,{rap:e.target.checked})}/> bônus</label>
      {(a.tipo==="acerto"||a.tipo==="trind"||a.tipo==="trarea")&&<label className="flex items-center gap-2 min-h-[36px]"><input type="checkbox" checked={!!a.cac} onChange={e=>setA(m,i,{cac:e.target.checked})}/> corpo a corpo</label>}</div></details>
      <button aria-label="Remover ação" className="text-[#b91c1c] ml-auto min-h-[36px] min-w-[36px]" onClick={()=>setM(m.id,()=>({acoes:m.acoes.filter((_,j)=>j!==i)}))}>✕</button></div>})}
     {(m.habs||[]).map((h,i)=><div key={i} className="flex items-start gap-2 text-xs bg-[#0b0b0c] rounded-[2px] p-3"><b className="text-[#f2efe9] shrink-0">{MKL[h.k]}</b><span className="flex-1"><b>{h.n}</b>{h.d&&" — "+h.d}</span><button aria-label="Remover habilidade" className="text-[#b91c1c] min-h-[36px] min-w-[36px]" onClick={()=>setM(m.id,()=>({habs:m.habs.filter((_,j)=>j!==i)}))}>✕</button></div>)}</>)}
    {bloco("Notas",<textarea aria-label="Anotações" className={TA+" h-16 text-xs"} placeholder="Táticas, condições, lembretes…" value={m.nota||""} onChange={e=>setM(m.id,()=>({nota:e.target.value}))}/>)}
    <div className="flex flex-wrap justify-end gap-2 border-t border-[#27272a] pt-3"><button className={BTN} onClick={()=>dup(m)}>Duplicar</button><button className={BTN} onClick={()=>salvarMod(m)}>Salvar modelo</button><button className={BTN+" text-[#b91c1c]"} onClick={()=>tirar([m.id])}>Remover</button></div>
     </div></details>}
    </article>};
    if(!st.horda)return st.mesa.map(cartao);
    // Agrupa só na tela, pela ordem em que cada nome aparece; a mesa salva não muda.
    const grupos=new Map();st.mesa.forEach(m=>{const b=nomeBase(m.nome);grupos.set(b,[...(grupos.get(b)||[]),m])});
    return [...grupos].map(([b,g])=>{if(g.length<2)return cartao(g[0]);const v=ui["hv"+b]??"",MINI=BTN+" min-h-[40px] !px-2 tabular-nums";
     return <article key={"horda:"+b} className={CARD+" !p-3 space-y-2"}>
      <div className="flex flex-wrap items-center gap-2"><b className="mr-auto min-w-0 break-words">{b} ×{g.length}<span className="ml-2 text-xs font-normal text-[#9b968e]">{g.filter(m=>!derrotada(m)).length} de pé</span></b>
       <input type="number" inputMode="numeric" min="0" aria-label={"Dano para "+b} placeholder="dano" className={"w-20 min-h-[40px] "+NI} value={v} onChange={e=>U("hv"+b,e.target.value)}/></div>
      {g.map(m=>{const aberto=!!ui["h"+m.id],status=[derrotada(m)&&"Derrotada",m.dmOn&&"Desafiando a Morte",m.tmp>0&&"+"+m.tmp+" temp.",m.cont>0&&"contador "+m.cont].filter(Boolean);
       return <div key={m.id} className={"border-t border-[#27272a] pt-2 space-y-2 border-l-4 pl-2 "+(st.turno===m.id?"border-l-[#b91c1c]":"border-l-transparent")}>
        <div className="flex flex-wrap items-center gap-1.5 text-sm">
         <input type="checkbox" aria-label={"Marcar "+m.nome} checked={!!ui["x"+m.id]} onChange={e=>U("x"+m.id,e.target.checked)}/>
         <span className={"min-w-[6rem] flex-1 truncate "+(derrotada(m)?"line-through opacity-50":"")}><b>{m.nome}</b>{(status.length>0||(m.cond||[]).length>0)&&<span className="ml-2 text-xs text-[#9b968e]" title={(m.cond||[]).map(c=>c+": "+resumo(c)).join("\n")||undefined}>{[...status,...(m.cond||[])].join(" · ")}</span>}</span>
         <b className="tabular-nums">{m.pv}/{m.s.pvMax}</b>
         <button className={MINI} disabled={!v} onClick={()=>dano(m,num(v),st.rdOn!==false)}>Dano</button>
         <button className={MINI} onClick={()=>dano(m,5,false)}>−5</button>
         <button className={MINI} onClick={()=>dano(m,10,false)}>−10</button>
         <button className={MINI} aria-expanded={aberto} onClick={()=>U("h"+m.id,!aberto)}>{aberto?"Fechar":"Abrir"}</button>
         <button aria-label={"Remover "+m.nome} className={MINI+" min-w-[40px] text-[#b91c1c]"} onClick={async()=>await UI.confirm("Remover "+m.nome+"?")&&tirar([m.id])}>✕</button>
        </div>
        {aberto&&cartao(m)}
       </div>})}
     </article>})})()}
    </div>
   <aside className="min-w-0 space-y-3 lg:sticky lg:top-[72px] lg:max-h-[calc(100vh-84px)] lg:overflow-y-auto">
    <div className={CARD+" !p-3"}><div className="flex items-center justify-between gap-2"><h2 className="text-sm font-bold">Suas rolagens (privado)</h2>{rolagens.length>0&&<button className={BTN} onClick={()=>setRolagens([])}>Limpar</button>}</div>{lista(rolagens,"Só você vê. Use um golpe ou teste para rolar.")}</div>
    {campFeed&&blocoJogadores()}
    <div className={CARD+" space-y-3 !p-3 text-xs"}>
     <h2 className="text-sm font-bold">Controles de combate</h2>
     <label className={LB}>Alvo dos ataques<select className="min-h-[40px]" value={alvo} onChange={e=>setAlvo(e.target.value)}><option value="">— sem alvo —</option>{st.jog.map(j=><option key={j.id} value={j.id}>{j.f.nome||"Jogador"}</option>)}</select></label>
     <label className={LB}>d20 dos inimigos<select className="min-h-[40px]" value={st.modo} onChange={e=>up({modo:e.target.value})}><option value="n">Normal</option><option value="v">Vantagem</option><option value="d">Desvantagem</option></select></label>
     <div className="border-t border-[#27272a] pt-2">
      {chk(st.auto,v=>up({auto:v}),"Aplicar dano no PV do alvo")}
      {chk(st.comp,v=>up({comp:v}),"Modo compacto")}
      {chk(st.pular!==false,v=>up({pular:v}),"Pular criaturas com 0 PV")}
      {chk(st.rdOn!==false,v=>up({rdOn:v}),"Descontar RD no valor digitado")}
      {campFeed&&chk(!!st.revelar,v=>up({revelar:v}),"Mostrar nomes dos inimigos aos jogadores")}
     </div>
     <div className="border-t border-[#27272a] pt-2 space-y-2"><div className={G}>Dano em vários ({sel.length} marcados)</div>
      <input type="number" aria-label="Dano em vários" className={"w-full min-h-[40px] "+NI} placeholder="valor" value={ui.vl??""} onChange={e=>U("vl",e.target.value)}/>
      <div className="grid grid-cols-2 gap-1.5"><button className={BTN} onClick={()=>{danoLote(sel,num(ui.vl),true);U("vl","")}}>Com RD</button><button className={BTN} onClick={()=>{danoLote(sel,num(ui.vl),false);U("vl","")}}>Direto</button><button className={BTN} onClick={()=>marcar(true)}>Marcar todos</button><button className={BTN} onClick={()=>marcar(false)}>Desmarcar</button></div></div>
     <div className="border-t border-[#27272a] pt-2 space-y-2"><div className={G}>Rodada</div>
      <div className="grid grid-cols-2 gap-1.5"><button className={BTN} onClick={proxRod}>Próxima rodada</button><button className={BTN} onClick={()=>iniciativa(false)}>Rolar (todos)</button><button className={BTN} onClick={()=>{up({turno:null});say("Turno zerado.")}}>Zerar turno</button><button className={BTN+" text-[#b91c1c]"} onClick={async()=>await UI.confirm("Limpar a mesa?")&&up({mesa:[],rod:1,turno:null})}>Limpar mesa</button></div></div>
    </div>
   </aside>
  </section>})()}
  </>}
 </div></div>}