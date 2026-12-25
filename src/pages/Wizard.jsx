import React from 'react';
import {ACC,ATTRS,ORI_RULE,VIDA,PEN,INIT,TEC,ORIGENS,CLAS,ESPS,ESPI,ANATOMIA,anatSlots} from '../data/regras.js';
import {CP,num,mod,sg} from '../utils/calc.js';
import {Emblema,lerImagem,GaleriaRetrato,pImg} from '../components/Visual.jsx';
import {CORPO,TITULO} from '../components/estilo.js';

// Arte de cada card: troque só a chave (nomes em PERS, Visual.jsx). Só visual, não afeta regras.
const IMG_ORIGEM={"inato":"nobara","herdado":"megumi","derivado":"yuji","restringido":"maki","feto amaldicoado hibrido":"choso","sem tecnica":"kusakabe","corpo amaldicoado mutante":"panda"};
const IMG_ESP={"lutador":"yuji","especialista em combate":"naoya","especialista em tecnica":"gojo","controlador":"geto","suporte":"inumaki","restringido":"maki"};
// Cores da especialização (as mesmas da ficha) como variáveis CSS do elemento.
const coresDe=e=>ACC[e]?{'--acc':ACC[e][0],'--acc2':ACC[e][1],'--accl':ACC[e][2]}:undefined;
const semAcento=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

// Faixa à direita do card: em repouso mostra o traço da pasta tinta; com mouse/foco ou selecionado, a imagem original.
// Sem arquivo tinta, usa a original em cinza; sem nenhuma das duas, a faixa some.
const Arte=({k,ativo,off})=>{
 const [semTinta,setSemTinta]=React.useState(false),[tent,setTent]=React.useState(0);
 const ext=["jpg","png","webp","jpeg"][tent],temOrig=!!k&&!!ext;
 if(!k||(!temOrig&&semTinta))return null;
 const img="absolute inset-0 w-full h-full object-cover object-top transition ";
 const orig=semTinta
  ?(off?"grayscale opacity-20":ativo?"":"grayscale opacity-70 group-hover:opacity-100 group-hover:grayscale-0")
  :(off?"opacity-0":ativo?"opacity-100":"opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100");
 return <span aria-hidden="true" className="relative block w-24 shrink-0 self-stretch min-h-[7rem] border-l border-[#27272a] bg-[#0b0b0c] overflow-hidden">
  {!semTinta&&<img src={"assets/personagens/tinta/"+k+".webp"} alt="" loading="lazy" onError={()=>setSemTinta(true)} className={img+(off?"opacity-20":ativo?"opacity-0":"opacity-80 group-hover:opacity-0 group-focus-visible:opacity-0")}/>}
  {temOrig&&<img src={pImg(k).replace(/jpg$/,ext)} alt="" loading="lazy" onError={()=>setTent(tent+1)} className={img+"bg-[#f2efe9] "+orig}/>}
 </span>};

// Vale só enquanto o assistente está aberto; também ajusta a galeria de retratos e os emblemas compartilhados.
const TEMA=`body{background:#0b0b0c}
.wz{--bg:#0b0b0c;--sf:#121214;--sf2:#121214;--lin:#27272a;--lin2:#27272a;--acc:#b91c1c;--acc2:#991b1b;--accl:#f2efe9;accent-color:var(--acc);color:#f2efe9}
.wz *{box-shadow:none!important;text-shadow:none!important}
.wz [class*="rounded"],.wz input,.wz select,.wz button{border-radius:2px!important}
.wz input,.wz select{background-color:#121214!important;border:1px solid #27272a!important;color:#f2efe9}
.wz input:focus,.wz select:focus{border-color:var(--acc)!important}
.wz :focus-visible{outline:2px solid var(--acc)!important;outline-offset:2px}`;

export default function renderWizard(ctx,...args){
 const {wz,setWz,setF,setTab,Aviso,setMestre,setConta,user,set}=ctx;
 const CARD="bg-[#121214] border border-[#27272a] rounded-[2px]",BTN="rounded-[2px] border border-[#27272a] bg-[#121214] text-[#f2efe9] hover:border-[#f2efe9] transition-colors",PRI="rounded-[2px] border border-[color:var(--acc)] bg-[color:var(--acc)] text-[#f2efe9] hover:bg-[color:color-mix(in_srgb,var(--acc)_82%,#000)] hover:border-[color:color-mix(in_srgb,var(--acc)_82%,#000)] transition-colors disabled:opacity-40";
 const H2="!block !text-2xl font-bold leading-none "+TITULO,STEP="bg-[#121214] border border-[#27272a] hover:border-[color:var(--acc)] transition-colors";
 const Wizard=()=>{
  const ATT=ATTRS.map(a=>a[0]),w=wz,setW=(pt)=>setWz({...wz,...pt});
  const base={};ATT.forEach(a=>{base[a]=w.metodo==="pontos"?w.pts[a]:(w.asg[a]!=null?w.pool[w.asg[a]]:null)});
  const gasto=ATT.reduce((t,a)=>t+(CP[w.pts[a]]||0),0);
  const baseOk=w.metodo==="pontos"?gasto<=17:(w.pool.length===6&&ATT.every(a=>base[a]!=null));
  const regra=ORI_RULE[w.origem==="Herdado"?w.cla:w.origem];
  const bonus={};ATT.forEach(a=>bonus[a]=0);let bonOk=false,resta=0;
  if(regra){if(regra.fixed)Object.entries(regra.fixed).forEach(([a,v])=>bonus[a]+=v);
   if(regra.t==="21"){const A=w.b21.a,Bq=w.b21.b;if(A)bonus[A]+=2;if(Bq)bonus[Bq]+=1;bonOk=!!A&&!!Bq&&A!==Bq&&(!regra.p||(regra.p.includes(A)&&regra.p.includes(Bq)))}
   else{let u=0;ATT.forEach(a=>{const v=w.bf[a]||0;bonus[a]+=v;u+=v});resta=regra.pts-u;bonOk=resta===0}}
  const fin={};ATT.forEach(a=>fin[a]=(base[a]??10)+bonus[a]);
  const espOk=(e)=>w.origem==="Restringido"?e==="Restringido":e!=="Restringido"&&!(w.origem==="Sem Técnica"&&e==="Especialista em Técnica");
  const hib=w.origem==="Feto Amaldiçoado Híbrido",slots=anatSlots(Math.max(1,Math.min(20,num(w.nivel)||1))),anat=(w.anat||[]).slice(0,slots),anatOk=!hib||anat.length===slots;
  const escolherAnat=k=>setW({anat:anat.includes(k)?anat.filter(x=>x!==k):slots===1?[k]:[...anat,k].slice(0,slots)});
  const valido=[baseOk,!!w.origem&&bonOk&&anatOk,!!w.esp&&espOk(w.esp),true][w.passo];
  const rolar4d6=()=>{const pool=[];for(let i=0;i<6;i++){const d=[0,0,0,0].map(()=>1+Math.floor(Math.random()*6)).sort((a,b)=>a-b);pool.push(d[1]+d[2]+d[3])}setW({pool,asg:{}})};
  const criar=()=>{const n=Math.max(1,Math.min(20,num(w.nivel)||1)),c=mod(fin.CON),[v1,,fx]=VIDA[w.esp],m=mod(fin[w.chave]),pv=v1+c+(n-1)*(fx+c),pe=w.esp==="Restringido"?0:PEN[w.esp]*n+(["Especialista em Técnica","Controlador","Suporte"].includes(w.esp)?m:0),es=w.esp==="Restringido"?4*n:0;
   const pp=w.esp==="Especialista em Combate"?Math.max(0,n+mod(fin.SAB)):0;setF({...INIT,nome:w.nome,nivel:n,origem:w.origem,cla:w.origem==="Herdado"?w.cla:"",esp:w.esp,chave:w.chave,tecnica:w.origem==="Herdado"?(TEC[w.cla]||""):"",attrs:fin,pv:[pv,pv],pe:[pe,pe],est:[es,es],pp:[pp,pp],per:[0,0],retrato:w.retrato||"",anat:hib?anat:[],pronto:true});setTab("ficha")};
  const PASSOS=["Atributos","Origem","Especialização","Identidade"];
  const Sel=(val,fn,opts)=><select className="w-full" value={val||""} onChange={e=>fn(e.target.value)}><option value="">—</option>{opts.map(a=><option key={a}>{a}</option>)}</select>;
  const OPC_ON="border-[color:var(--acc)] border-l-[3px] bg-[#121214]",OPC_OFF="border-[#27272a] border-l-[3px] bg-[#121214] hover:border-[#9b968e]";
  const SelAnat=()=><fieldset className="space-y-2 min-w-0">
   <legend className={"text-xl font-bold mb-1 "+TITULO}>Características de Anatomia</legend>
   <p className="text-xs text-[#9b968e]" aria-live="polite">Escolha {slots} (1 no nível 1 e outra nos níveis 5, 10, 15 e 20). Selecionadas: <b className="tabular-nums text-[#f2efe9]">{anat.length}/{slots}</b></p>
   <div className="grid sm:grid-cols-2 gap-2">{Object.entries(ANATOMIA).map(([k,d])=>{const on=anat.includes(k);return <button type="button" key={k} aria-pressed={on} disabled={!on&&slots>1&&anat.length>=slots} onClick={()=>escolherAnat(k)} className={"min-w-0 p-3 text-left border rounded-[2px] transition-colors disabled:opacity-40 "+(on?OPC_ON:OPC_OFF)}><b className="block text-sm break-words">{k}</b><span className="block text-xs text-[#9b968e] mt-1">{d}</span></button>})}</div>
  </fieldset>;
  return <div style={espOk(w.esp)?coresDe(w.esp):undefined} className={"wz min-h-screen overflow-x-clip bg-[#0b0b0c] "+CORPO}><style>{TEMA}</style>{Aviso()}<div className="max-w-2xl mx-auto p-4 space-y-4 pb-28">
   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
    <button onClick={()=>setMestre(true)} className={BTN+" w-full min-h-[44px] font-semibold"}>Mestres, cliquem aqui</button>
    <button onClick={()=>setConta(true)} className={BTN+" w-full min-w-0 min-h-[44px] font-semibold px-3 truncate"}>{user?"Conta: "+user.email:"Entrar ou criar conta (salvar na nuvem)"}</button>
   </div>
   <header className="border-b border-[#27272a] pt-6 pb-5"><h1 className={"text-[clamp(2.4rem,9vw,3.6rem)] font-extrabold leading-[0.95] break-words "+TITULO}>F&amp;M: Feiticeiros</h1><p className="text-[#9b968e] text-sm mt-1.5">Crie seu personagem em 4 passos</p></header>
   <div className="space-y-2" aria-label="Progresso da criação">
    <div className={"flex items-baseline justify-between text-lg font-bold "+TITULO}><span>Passo <span className="tabular-nums">{w.passo+1}</span> de 4</span><span className="text-[#9b968e]">{PASSOS[w.passo]}</span></div>
    <ol className="grid grid-cols-4 border border-[#27272a] rounded-[2px]">{PASSOS.map((n,i)=><li key={n} aria-current={i===w.passo?"step":undefined} className={"min-w-0 py-2 text-center font-bold border-r last:border-r-0 border-[#27272a] "+TITULO+" "+(i===w.passo?"bg-[color:var(--acc)] text-[#f2efe9]":i<w.passo?"bg-[#121214] text-[#f2efe9]":"text-[#9b968e]")}><span className="sm:hidden tabular-nums">{i+1}</span><span className="hidden sm:block truncate px-1">{n}</span></li>)}</ol>
   </div>
   {w.passo===0&&<section className={CARD+" space-y-4 p-4"}>
    <h2 className={H2}>Distribua seus atributos</h2>
    <div className="grid grid-cols-3 gap-1.5">{[["fixos","Valores fixos"],["pontos","Por pontos"],["rolagem","Rolagem 4d6"]].map(([k,n])=><button key={k} onClick={()=>setW({metodo:k,asg:{},pool:k==="fixos"?[15,14,13,12,10,8]:[]})} className={"min-h-[44px] min-w-0 px-2 border border-b-[3px] text-xs sm:text-sm font-semibold transition-colors "+(w.metodo===k?"border-[color:var(--acc)] text-[#f2efe9]":"border-[#27272a] text-[#9b968e] hover:text-[#f2efe9]")}>{n}</button>)}</div>
    <p className="text-xs text-[#9b968e]">{w.metodo==="fixos"?"Distribua os valores 15, 14, 13, 12, 10 e 8 entre os seis atributos.":w.metodo==="pontos"?"Todos começam em 10 e você tem 17 pontos. Máximo 15 por atributo; reduzir para 8 ou 9 devolve pontos (9 = +1, 8 = +2). Custos: 11 = 2, 12 = 3, 13 = 4, 14 = 5, 15 = 7.":"Role 4d6 por atributo, descartando o menor dado. Depois distribua os seis resultados."}</p>
    {w.metodo==="rolagem"&&<button className={PRI+" min-h-[44px] w-full sm:w-auto"} onClick={rolar4d6}>{w.pool.length?"Rolar de novo":"Rolar atributos"}</button>}
    {w.metodo==="pontos"&&<div className="text-sm">Pontos restantes: <b className={"tabular-nums "+(17-gasto<0?"text-[#ef4444]":"text-[#f2efe9]")}>{17-gasto}</b></div>}
    {w.metodo!=="pontos"&&w.pool.length>0&&<div className="flex gap-1.5 flex-wrap items-center text-sm text-[#9b968e]">Valores: {w.pool.map((v,i)=><span key={i} className={"px-2.5 py-0.5 border rounded-[2px] tabular-nums "+(Object.values(w.asg).includes(i)?"border-[#27272a] text-[#9b968e] line-through":"border-[color:var(--acc)] text-[#f2efe9] font-semibold")}>{v}</span>)}</div>}
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{ATTRS.map(([k,n])=><div key={k} className="min-w-0 bg-[#0b0b0c] border border-[#27272a] rounded-[2px] p-2 sm:p-3 flex flex-col items-center gap-1">
     <div className="text-xs text-[#9b968e]">{n}</div>
     {w.metodo==="pontos"?<div className="flex items-center justify-center gap-1"><button aria-label={"Diminuir "+n} className={"w-10 h-10 "+STEP} onClick={()=>setW({pts:{...w.pts,[k]:Math.max(8,w.pts[k]-1)}})}>−</button><b className="w-9 text-xl tabular-nums">{w.pts[k]}</b><button aria-label={"Aumentar "+n} className={"w-10 h-10 "+STEP} onClick={()=>setW({pts:{...w.pts,[k]:Math.min(15,w.pts[k]+1)}})}>+</button></div>
     :<select className="w-full min-h-[44px] tabular-nums" value={w.asg[k]??""} onChange={e=>{const a={...w.asg};if(e.target.value==="")delete a[k];else a[k]=+e.target.value;setW({asg:a})}}><option value="">—</option>{w.pool.map((v,i)=>(!Object.entries(w.asg).some(([kk,ii])=>ii===i&&kk!==k))&&<option key={i} value={i}>{v}</option>)}</select>}
     <div className="text-xs text-[#9b968e] tabular-nums min-h-[1rem]">{base[k]!=null?"Mod. "+sg(mod(base[k])):" "}</div></div>)}</div>
   </section>}
   {w.passo===1&&<section className={CARD+" space-y-4 p-4"}>
    <h2 className={H2}>Escolha sua origem</h2>
    <div className="grid sm:grid-cols-2 gap-2">{Object.keys(ORIGENS).map(k=><button key={k} onClick={()=>setW({origem:k,cla:"",b21:{},bf:{},anat:[],esp:k==="Restringido"?"Restringido":(w.esp==="Restringido"?"":w.esp)})} aria-pressed={w.origem===k} className={"group min-w-0 flex items-stretch overflow-hidden text-left rounded-[2px] border transition-colors "+(w.origem===k?OPC_ON:OPC_OFF)}><span className="flex-1 min-w-0 p-3"><b className={"block text-xl leading-tight break-words "+TITULO}>{k}</b><span className="block text-xs text-[#9b968e] mt-1">Atributos: {ORIGENS[k][0]}</span></span><Arte k={IMG_ORIGEM[semAcento(k)]} ativo={w.origem===k}/></button>)}</div>
    {w.origem&&<p className="text-sm text-[#f2efe9]">{ORIGENS[w.origem][1]}</p>}
    {w.origem==="Herdado"&&<div className="flex flex-wrap gap-2">{Object.keys(CLAS).map(c=><button key={c} onClick={()=>setW({cla:c,b21:{},bf:{}})} className={"min-h-[44px] px-3 rounded-[2px] text-sm flex items-center gap-2 border transition-colors "+(w.cla===c?OPC_ON:OPC_OFF)}><Emblema k={c} s={18}/>{c}</button>)}{CLAS[w.cla]&&<p className="w-full text-sm text-[#f2efe9]">{CLAS[w.cla][1]}</p>}</div>}
    {regra&&regra.t==="21"&&<div className="grid sm:grid-cols-2 gap-3 text-sm">
     <label className="flex flex-col gap-1 text-xs text-[#9b968e]">Atributo com +2{Sel(w.b21.a,v=>setW({b21:{...w.b21,a:v}}),regra.p||ATT)}</label>
     <label className="flex flex-col gap-1 text-xs text-[#9b968e]">Atributo com +1{Sel(w.b21.b,v=>setW({b21:{...w.b21,b:v}}),regra.p||ATT)}</label>
     {w.b21.a&&w.b21.a===w.b21.b&&<span className="text-[#ef4444] text-xs sm:col-span-2">Escolha atributos diferentes.</span>}</div>}
    {regra&&regra.t==="free"&&<div className="space-y-2"><div className="text-sm">{regra.fixed&&"Bônus fixo: +1 em FOR, DES e CON. "}Pontos para distribuir: <b className={"tabular-nums "+(resta<0?"text-[#ef4444]":"text-[#f2efe9]")}>{resta}</b> (máx. {regra.max} por atributo{regra.ok?"; apenas FOR, DES e CON":""})</div>
     <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{ATT.filter(a=>!regra.ok||regra.ok.includes(a)).map(a=><span key={a} className="flex items-center justify-between gap-1 bg-[#0b0b0c] border border-[#27272a] rounded-[2px] px-3 py-2"><b className="text-sm">{a}</b><span className="flex items-center gap-1"><button aria-label={"Diminuir "+a} className={"w-9 h-9 "+STEP} onClick={()=>setW({bf:{...w.bf,[a]:Math.max(0,(w.bf[a]||0)-1)}})}>−</button><b className="w-6 text-center tabular-nums">{w.bf[a]||0}</b><button aria-label={"Aumentar "+a} disabled={resta<=0||(w.bf[a]||0)>=regra.max} className={"w-9 h-9 disabled:opacity-40 "+STEP} onClick={()=>setW({bf:{...w.bf,[a]:(w.bf[a]||0)+1}})}>+</button></span></span>)}</div></div>}
    {hib&&SelAnat()}
   </section>}
   {w.passo===2&&<section className={CARD+" space-y-4 p-4"}>
    <h2 className={H2}>Escolha sua especialização</h2>
    <div className="grid sm:grid-cols-2 gap-2">{Object.keys(ESPS).map(e=>{const ok=espOk(e),on=w.esp===e&&ok;return <button key={e} style={coresDe(e)} disabled={!ok} aria-pressed={on} onClick={()=>setW({esp:e})} className={"group min-w-0 flex items-stretch overflow-hidden text-left rounded-[2px] border transition-colors disabled:cursor-not-allowed "+(on?"border-[color:var(--acc)] border-l-[3px] bg-[color:color-mix(in_srgb,var(--acc)_12%,#121214)]":ok?"border-[#27272a] border-l-[3px] border-l-[color:var(--acc)] bg-[#121214] hover:border-[color:var(--acc)]":"border-[#27272a] border-l-[3px] border-l-[color:color-mix(in_srgb,var(--acc)_40%,#27272a)] bg-[#0b0b0c]")}><span className="flex-1 min-w-0 p-3"><span className="flex items-center gap-2"><span className="shrink-0 text-[color:var(--accl)]"><Emblema k={e} s={32} className={ok?"":"opacity-40 grayscale"}/></span><b className={"min-w-0 text-lg leading-tight break-words text-[color:var(--accl)] "+(ok?"":"opacity-60 ")+TITULO}>{e}</b></span><span className={"block text-xs text-[#9b968e] mt-2 tabular-nums "+(ok?"":"opacity-60")}>PV inicial {VIDA[e][0]} · {e==="Restringido"?"Estamina 4/nível":PEN[e]+" PE/nível"}</span><span className={"block text-xs text-[#9b968e] mt-1 "+(ok?"":"opacity-60")}>{ESPI[e]}{!ok?" (indisponível para a sua origem)":""}</span></span><Arte k={IMG_ESP[semAcento(e)]} ativo={on} off={!ok}/></button>})}</div>
    <label className="flex flex-col gap-1 text-sm text-[#f2efe9]">Atributo-chave (CD das habilidades e Feitiços)<select className="w-full min-h-[44px]" value={w.chave} onChange={e=>setW({chave:e.target.value})}>{ATTRS.map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label>
   </section>}
   {w.passo===3&&<section className={CARD+" space-y-4 p-4"}>
    <h2 className={H2}>Identidade e resumo</h2>
    <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-3"><label className="flex flex-col gap-1 text-xs text-[#9b968e]">Nome do personagem<input className="w-full min-h-[44px] text-base" value={w.nome} onChange={e=>setW({nome:e.target.value})}/></label><label className="flex flex-col gap-1 text-xs text-[#9b968e]">Nível inicial<input type="number" min="1" max="20" className="w-full min-h-[44px] text-base tabular-nums" value={w.nivel} onChange={e=>setW({nivel:e.target.value})}/></label></div>
    <div className="flex items-center gap-3"><span style={{width:64,height:64}} className="rounded-[2px] border border-[#27272a] text-[#f2efe9] flex items-center justify-center overflow-hidden shrink-0">{w.retrato?<img src={w.retrato} alt="" className="w-full h-full object-cover object-top bg-white"/>:<Emblema k={w.esp} s={32}/>}</span><div className="min-w-0 space-y-2"><label className="inline-flex items-center min-h-[44px] cursor-pointer px-4 rounded-[2px] border border-[#27272a] bg-[#121214] hover:border-[#f2efe9] text-sm transition-colors">Enviar retrato (opcional)<input type="file" accept="image/*" className="hidden" onChange={e=>lerImagem(e.target.files[0],d=>setW({retrato:d}))}/></label><GaleriaRetrato atual={w.retrato} onPick={v=>setW({retrato:v})}/></div></div>
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">{ATTRS.map(([k])=><div key={k} className="bg-[#0b0b0c] border border-[#27272a] rounded-[2px] p-2"><div className="text-xs text-[#9b968e]">{k}</div><div className="text-xl font-bold tabular-nums">{fin[k]}</div><div className="text-xs text-[#9b968e] tabular-nums">{sg(mod(fin[k]))}</div></div>)}</div>
    <p className="text-sm text-[#f2efe9]">{w.origem}{w.cla?" ("+w.cla+")":""} · {w.esp} · atributo-chave {w.chave}. PV, PE e Estamina serão calculados automaticamente e podem ser editados depois.</p>
    {hib&&(slots>1||!anatOk)&&SelAnat()}
    {hib&&anat.length>0&&<p className="text-sm text-[#f2efe9]">Anatomia: {anat.join(", ")}.</p>}
   </section>}
   <p className="text-center"><button className="text-xs text-[#9b968e] underline min-h-[44px]" onClick={()=>set("pronto",true)}>Já tenho ficha pronta: pular criação</button></p>
  </div>
  <div className="fixed bottom-0 inset-x-0 z-40 bg-[#0b0b0c] border-t border-[#27272a] pb-[env(safe-area-inset-bottom,0px)]"><div className="max-w-2xl mx-auto px-4 py-3 grid grid-cols-[1fr_2fr] sm:flex sm:justify-between gap-2">
   <button className={BTN+" min-h-[44px] sm:min-w-[8rem] font-semibold disabled:opacity-40"} disabled={w.passo===0} onClick={()=>setW({passo:w.passo-1})}>Voltar</button>
   {w.passo<3?<button className={PRI+" min-h-[44px] sm:min-w-[14rem] font-semibold"} disabled={!valido} onClick={()=>setW({passo:w.passo+1})}>Avançar</button>:<button className={PRI+" min-h-[44px] sm:min-w-[14rem] font-semibold"} disabled={!anatOk} onClick={criar}>Criar personagem</button>}
  </div></div></div>};
 return Wizard(...args);
}
