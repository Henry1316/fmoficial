import React from 'react';
import {DB} from '../data/index.js';
import {novoId} from '../utils/id.js';
import {UI} from '../components/UI.jsx';
import {num} from '../utils/calc.js';
import {PERICIAS,TRS} from '../data/regras.js';
import {APTS} from '../utils/bonus.js';

export default function renderInventario(ctx,...args){
 const {fm,nivel,set,f,M,meio,B,atacar,ocup,limite,CARD,imposs,sobre,bonUni,setFm,PRI,upd,DiceBtn}=ctx;
 const Inventario=()=>{
  const EQ=DB.EQ,isub=fm.is||"meu",cc=fm.ic||"armas",q=(fm.iq||"").toLowerCase();
  const LB="flex flex-col gap-1 text-xs text-gray-400";
  const grau=nivel>=14?"Primeiro Grau":nivel>=8?"Segundo Grau":nivel>=5?"Terceiro Grau":"Quarto Grau";
  const kit={"Quarto Grau":"2 itens de custo 1","Terceiro Grau":"3 de custo 1 e 1 de custo 2","Segundo Grau":"3 de custo 1, 2 de custo 2 e 1 de custo 3","Primeiro Grau":"3 de custo 1, 3 de custo 2, 2 de custo 3 e 1 de custo 4"}[grau];
  const add=(it)=>{set("itens",[...f.itens,{id:novoId(),q:1,e:1,...it}]);UI.toast('"'+it.n+'" adicionado ao inventário.')};
  const BON={Quarto:1,Terceiro:2,Segundo:3,Primeiro:4,Especial:5};
  const encMax=(t,g)=>({arma:{Quarto:0,Terceiro:1,Segundo:2,Primeiro:4,Especial:4},escudo:{Quarto:0,Terceiro:1,Segundo:2,Primeiro:3,Especial:3},uniforme:{Quarto:1,Terceiro:2,Segundo:3,Primeiro:4,Especial:4}}[t]||{})[g]??0;
  const propsDe=(p)=>(p||"").split(",").map(x=>x.trim().replace(/\s*\[.*?\]/,"").replace(/\s+(?:d\d+|Ct|Pf|Im)$/i,"").toLowerCase()).filter(x=>EQ.PROP[x]);
  const atk=(it)=>{const dist=/dist|arremesso/i.test((it.s||"")+(it.c||"")),a=dist?"DES":(/fineza/i.test(it.p||"")&&M("DES")>M("FOR")?"DES":"FOR"),bn=BON[it.grau]||0;const pb=[["Mod. "+a,M(a)],["½ Nível",meio],...(it.tr!==false?[["Treinamento",B]]:[])];const dn=(it.dano||"").split("/")[0].replace(/\s*(Ct|Im|Pf)\s*$/,""),mod=M(a)+bn;const m=(it.crit&&it.crit!=="-"?num(it.crit):(f.margem||20))-((it.encs||[]).includes("Certeira")?1:0);atacar(it.n+(it.grau?" ("+it.grau+" grau)":""),pb,/\d+d\d+/.test(dn)?dn+(mod>=0?"+":"")+mod:"",m,bn?["Bônus de arma: +"+bn+" de dano"]:[])};
  const pct=Math.min(100,ocup/limite*100);
  const ALVOS=["PV","PE","Estamina","Defesa","Deslocamento","Iniciativa","Atenção","Perícia","TR","Aptidão"],NOMES={"Perícia":PERICIAS.map(p=>p[0]),"TR":TRS.map(t=>t[0]),"Aptidão":APTS},SEL="w-full min-h-[44px] bg-fm-sf2 border border-fm-lin rounded-lg px-2 text-sm";
  const BonPanel=(it)=>{const l=Array.isArray(it.bon)?it.bon:[],ed=(k,p)=>upd(it.id,{bon:l.map((x,j)=>j===k?{...x,...p}:x)});
   return <details className="bg-fm-sf2 rounded-lg p-3 text-xs">
    <summary className="cursor-pointer min-h-[36px] flex items-center gap-2 text-gray-300"><b className="text-fm-acc2">Bônus</b><span className="tabular-nums text-gray-400">({l.length})</span>{l.length>0&&!it.eq&&<span className="text-amber-300">só vale com o item equipado</span>}</summary>
    <div className="space-y-2 mt-2">
     <p className="text-gray-400">Bônus numéricos opcionais somados à ficha enquanto o item estiver equipado. Perícia, TR e Aptidão pedem o nome.</p>
     {l.map((x,k)=><div key={k} className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_5rem_auto] gap-2 items-end">
      <label className={LB}>Alvo<select className={SEL} value={x.a||"Defesa"} onChange={e=>ed(k,{a:e.target.value,n:""})}>{ALVOS.map(a=><option key={a}>{a}</option>)}</select></label>
      {NOMES[x.a]?<label className={LB}>Nome<select className={SEL} value={x.n||""} onChange={e=>ed(k,{n:e.target.value})}><option value="">Escolha</option>{NOMES[x.a].map(n=><option key={n}>{n}</option>)}</select></label>:<span className="hidden sm:block"/>}
      <label className={LB}>Valor<input type="number" step="0.5" className="w-full min-h-[44px] no-spin text-center tabular-nums" value={x.v??""} onChange={e=>ed(k,{v:e.target.value})}/></label>
      <button aria-label="Remover bônus" className="min-h-[44px] min-w-[44px] text-red-300" onClick={()=>upd(it.id,{bon:l.filter((_,j)=>j!==k)})}>✕</button>
     </div>)}
     <button className="px-3 min-h-[44px] rounded-lg bg-fm-sf hover:bg-fm-lin text-sm transition-colors" onClick={()=>upd(it.id,{bon:[...l,{a:"Defesa",n:"",v:"1"}]})}>+ Bônus</button>
    </div></details>};
  const Chip=(on,t,fn)=><button key={t} onClick={fn} className={"px-3 min-h-[36px] rounded-full text-xs transition-colors "+(on?"bg-fm-acc text-white":"bg-fm-sf2 text-gray-300 hover:bg-fm-lin")}>{t}</button>;
  const Cat=(key,nome,res,desc,onAdd,badges)=><details key={key} className="group bg-fm-sf border border-fm-lin rounded-xl">
   <summary className="cursor-pointer list-none flex items-center justify-between gap-2 p-3 min-h-[44px]"><span className="flex items-center gap-2 min-w-0 flex-wrap"><span className="text-fm-acc2 group-open:rotate-180 transition-transform">▾</span><b className="text-white">{nome}</b>{res&&<span className="text-xs text-fm-acc2 tabular-nums">{res}</span>}</span>
    {onAdd&&<button className="w-11 h-11 rounded-xl bg-fm-acc hover:bg-fm-acc2 text-white text-xl leading-none shrink-0 transition-colors" title="Adicionar ao inventário" aria-label="Adicionar ao inventário" onClick={ev=>{ev.preventDefault();onAdd()}}>+</button>}</summary>
   <div className="px-3 pb-4 space-y-2 text-sm text-gray-300">{badges&&<div className="flex flex-wrap gap-1">{badges.filter(Boolean).map((b,i)=><span key={i} className="px-2 py-0.5 rounded-full bg-fm-sf2 text-[11px]">{b}</span>)}</div>}{desc}</div></details>;
  const hit=(...t)=>!q||t.join(" ").toLowerCase().includes(q);
  let cat=[];
  if(cc==="armas"){const g=fm.ig||"",sb=fm.isb||"";cat=EQ.ARM.filter(a=>(!g||a.g===g)&&(!sb||a.s===sb)&&hit(a.n,a.p,a.grp)).map((a,i)=>Cat("a"+i,a.n,a.dano+" · crít. "+a.crit,<>
    <div className="text-xs text-gray-400 tabular-nums">Espaços {a.e} · Custo {a.k} · Grupo {a.grp}</div>
    {a.p&&<p className="text-xs">Propriedades: {a.p}</p>}
    {propsDe(a.p).map(k=><p key={k} className="text-xs bg-fm-sf2 rounded-lg p-3"><b className="text-fm-acc2 capitalize">{k}.</b> {EQ.PROP[k]}</p>)}
    {EQ.PROP[a.n.toLowerCase()]&&<p className="text-xs bg-fm-sf2 rounded-lg p-3"><b className="text-fm-acc2">{a.n}.</b> {EQ.PROP[a.n.toLowerCase()]}</p>}</>,
    ()=>add({t:"arma",n:a.n,dano:a.dano,crit:a.crit,p:a.p,s:a.s,e:a.e,k:a.k,eq:true}),[a.g,a.s]));}
  else if(cc==="uni"){cat=[{n:"Uniforme Comum",def:0,pen:0,k:0,d:"Todo personagem inicia com um uniforme comum, que define a Defesa padrão do sistema. Não ocupa espaço."},...EQ.UNI].filter(u=>hit(u.n,u.d)).map((u,i)=>Cat("u"+i,u.n,u.def?"Defesa +"+u.def:"",<><p>{u.d}</p><div className="text-xs text-gray-400 tabular-nums">Penalidade em perícias de Destreza: {u.pen||"—"} · Custo {u.k}. Um uniforme só pode ter uma modificação.</div></>,()=>add({t:"uniforme",n:"Uniforme: "+u.n,def:u.def,pen:u.pen,k:u.k,e:/Médio/.test(u.n)?2:/Robusto/.test(u.n)?4:0,notas:u.d}),["Uniforme"]));}
  else if(cc==="esc"){cat=EQ.ESC.filter(u=>hit(u.n,u.d)).map((u,i)=>Cat("s"+i,u.n,"RD "+u.rd+" · dano "+u.dano,<><p>{u.d}</p><div className="text-xs text-gray-400 tabular-nums">Penalidade em Destreza: {u.pen||"—"} · Custo {u.k} · Ocupa 2 espaços. Ao atacar com o escudo, ele deixa de dar RD até o início do seu próximo turno. Penalidades de escudo e uniforme são cumulativas.</div></>,()=>add({t:"escudo",n:u.n,dano:u.dano,rd:u.rd,pen:u.pen,k:u.k,e:2,notas:u.d}),["Escudo"]));}
  else if(cc==="itens"){const ck=fm.ik||0,tp=fm.it||"";cat=EQ.ITE.filter(x=>(!ck||x.custo===ck)&&(!tp||x.tipo===tp)&&hit(x.n,x.d)).map((x,i)=>Cat("i"+i,x.n,"custo "+x.custo,<p>{x.d}</p>,()=>add({t:"item",n:x.n,tipo:x.tipo,k:x.custo,notas:x.d,e:/Talismã|Mistura|Fármaco|Espiritual/.test(x.tipo)?0.5:1}),[x.tipo,"Custo "+x.custo]));}
  else if(cc==="kits"){cat=EQ.KIT.filter(x=>hit(x.n,x.d)).map((x,i)=>Cat("k"+i,x.n,"",<p>{x.d}</p>,()=>add({t:"kit",n:x.n,notas:x.d,e:1}),["Kit de ferramentas"]));}
  else{const sb=fm.ia||"enc",ec=fm.ie||"";
   if(sb==="enc")cat=EQ.ENC.filter(x=>(!ec||x.cat===ec)&&hit(x.n,x.d)).map((x,i)=>Cat("e"+i,x.n,x.cat,<><p>{x.d}</p>{x.pre&&<p className="text-xs text-amber-300">Pré-requisito: {x.pre}</p>}<p className="text-xs text-gray-500">Para usar, abra o seu equipamento no inventário e escolha o grau e os encantamentos.</p></>,null,["Encantamento",x.cat]));
   else if(sb==="esp")cat=EQ.ESP.filter(x=>hit(x.n,x.d,x.hab)).map((x,i)=>Cat("g"+i,x.n,x.tipo,<><p className="italic text-gray-400">{x.flav}</p><p><b className="text-fm-acc2">Propriedades:</b> {x.props}</p><p><b className="text-fm-acc2">Habilidade especial — {x.hab}.</b> {x.d}</p></>,()=>{const base=EQ.ARM.find(a=>a.n.toLowerCase()===x.tipo.toLowerCase())||null,esc=EQ.ESC.find(a=>a.n.toLowerCase()===x.tipo.toLowerCase());add(base?{t:"arma",n:x.n,dano:base.dano,crit:base.crit,p:base.p,s:base.s,e:base.e,grau:"Especial",encs:[],notas:"Propriedades: "+x.props+". Habilidade — "+x.hab+": "+x.d}:esc?{t:"escudo",n:x.n,dano:esc.dano,rd:esc.rd,pen:esc.pen,e:2,grau:"Especial",encs:[],notas:"Propriedades: "+x.props+". Habilidade — "+x.hab+": "+x.d}:{t:"item",n:x.n,e:/armadura/i.test(x.tipo)?4:1,grau:"Especial",notas:"("+x.tipo+") Propriedades: "+x.props+". Habilidade — "+x.hab+": "+x.d})},["Grau Especial",x.fonte]));
   else cat=Object.entries(EQ.GRAU).map(([t,r])=>Cat("r"+t,"Graus de "+t+"s Amaldiçoados","",<table className="w-full text-xs tabular-nums"><thead className="text-gray-400"><tr><th className="text-left">Grau</th><th className="text-left">Bônus</th><th className="text-left">Benefício</th></tr></thead><tbody>{r.map(x=><tr key={x[0]}><td>{x[0]}</td><td>{x[1]}</td><td>{x[2]}</td></tr>)}</tbody></table>,null,["Referência"]));}
  const encPara=(t)=>EQ.ENC.filter(e=>e.cat===(t==="arma"?"Arma":t==="escudo"?"Escudo":"Uniforme"));
  return <div className="space-y-4">
   <section className={CARD+" p-4"}>
    <div className="flex justify-between gap-2 text-sm mb-2"><b>Carga</b><span className={"tabular-nums text-right "+(imposs?"text-red-400":sobre?"text-amber-400":"text-gray-300")}>{ocup} / {limite} espaços{imposs?" — impossível carregar":sobre?" — sobrecarregado: −5 Defesa e −4,5 m":""}</span></div>
    <div className="h-3 rounded-full bg-fm-sf2 overflow-hidden"><div className="h-full" style={{width:pct+"%",background:sobre?"#f59e0b":"#6366f1"}}/></div>
    <p className="text-xs text-gray-400 mt-3">Limite = 8 + 2 × mod. de Força. Consumíveis: ½ espaço. Armas de duas mãos, escudos e uniforme médio: 2. Armas massivas e uniforme robusto: 4. Uniforme equipado soma Defesa: +{bonUni}. Equipamento por missão ({grau}): {kit}.</p>
   </section>
   <div className="grid grid-cols-2 gap-1 p-1 bg-fm-sf border border-fm-lin rounded-full">{[["meu","Meu Inventário ("+f.itens.length+")"],["cat","Catálogo"]].map(([k,n])=><button key={k} onClick={()=>setFm({...fm,is:k})} className={"min-h-[44px] rounded-full text-sm font-semibold transition-colors "+(isub===k?"bg-fm-acc text-white":"text-gray-300 hover:bg-fm-sf2")}>{n}</button>)}</div>
   {isub==="cat"&&<div className="space-y-3">
    <div className="flex flex-wrap gap-1.5">{[["armas","Armas"],["uni","Uniformes"],["esc","Escudos"],["itens","Itens Especiais"],["kits","Kits de Ferramentas"],["ama","Amaldiçoados"]].map(([k,n])=>Chip(cc===k,n,()=>setFm({...fm,ic:k})))}</div>
    {cc==="armas"&&<div className="flex flex-wrap gap-1.5">{[["","Todas"],["Simples","Simples"],["Complexas","Complexas"]].map(([k,n])=>Chip((fm.ig||"")===k,n,()=>setFm({...fm,ig:k})))}{[["","Qualquer alcance"],["Corpo a Corpo","Corpo a corpo"],["À Distância","À distância"],["Arremesso","Arremesso"]].map(([k,n])=>Chip((fm.isb||"")===k,n,()=>setFm({...fm,isb:k})))}</div>}
    {cc==="itens"&&<div className="flex flex-wrap gap-1.5">{[0,1,2,3,4].map(n=>Chip((fm.ik||0)===n,n?"Custo "+n:"Todos",()=>setFm({...fm,ik:n})))}{["","Acessório","Fármaco","Mistura","Talismã","Espiritual"].map(t=>Chip((fm.it||"")===t,t||"Qualquer tipo",()=>setFm({...fm,it:t})))}</div>}
    {cc==="ama"&&<div className="flex flex-wrap gap-1.5">{[["enc","Encantamentos"],["esp","Grau Especial"],["gr","Graus"]].map(([k,n])=>Chip((fm.ia||"enc")===k,n,()=>setFm({...fm,ia:k})))}{(fm.ia||"enc")==="enc"&&["","Arma","Escudo","Uniforme"].map(t=>Chip((fm.ie||"")===t,t||"Todos",()=>setFm({...fm,ie:t})))}</div>}
    <input className="w-full min-h-[44px] text-base" aria-label="Buscar" placeholder="Buscar..." value={fm.iq||""} onChange={e=>setFm({...fm,iq:e.target.value})}/>
    <p className="text-xs text-gray-500"><span className="tabular-nums">{cat.length}</span> resultado(s). Toque para ver os detalhes e use "+" para levar ao seu inventário.</p>
    <div className="grid md:grid-cols-2 gap-2 items-start">{cat}</div>
   </div>}
   {isub==="meu"&&<div className="space-y-3">
    <section className={CARD+" p-4 space-y-3"}>
     <div className="grid grid-cols-2 sm:grid-cols-[2fr_1fr_3fr] gap-3">
      <label className={LB+" col-span-2 sm:col-span-1"}>Item próprio<input className="w-full min-h-[44px]" placeholder="Nome do item" value={fm.in||""} onChange={e=>setFm({...fm,in:e.target.value})}/></label>
      <label className={LB}>Espaços<select className="w-full min-h-[44px] tabular-nums" value={fm.ie2||1} onChange={e=>setFm({...fm,ie2:e.target.value})}>{[0,0.5,1,2,4].map(n=><option key={n} value={n}>{n} espaço(s)</option>)}</select></label>
      <label className={LB+" col-span-2 sm:col-span-1"}>Descrição<input className="w-full min-h-[44px]" placeholder="Descrição" value={fm.id||""} onChange={e=>setFm({...fm,id:e.target.value})}/></label>
     </div>
     <button className={PRI+" min-h-[44px] w-full sm:w-auto"} onClick={()=>{if((fm.in||"").trim()){set("itens",[...f.itens,{id:novoId(),q:1,t:"item",n:fm.in,e:+(fm.ie2||1),notas:fm.id||""}]);setFm({...fm,in:"",id:""})}}}>Adicionar item</button>
    </section>
    {f.itens.length===0&&<p className="text-gray-500 text-sm">Inventário vazio. Abra o Catálogo para adicionar equipamentos do livro.</p>}
    {f.itens.map(it=>{const gr=it.t==="arma"||it.t==="escudo"||it.t==="uniforme",encs=it.encs||[],mx=encMax(it.t,it.grau);
     return <div key={it.id} className={CARD+" space-y-3 p-4"}>
     <div className="flex items-center gap-2">
      <input aria-label="Nome do item" className="flex-1 min-w-0 min-h-[44px] font-semibold" value={it.n} onChange={e=>upd(it.id,{n:e.target.value})}/>
      {it.t&&it.t!=="item"&&<span className="text-[11px] px-2 py-0.5 rounded-full bg-fm-sf2 capitalize shrink-0">{it.t}</span>}
      <button className="text-red-300 text-xs min-h-[44px] px-2 shrink-0" onClick={()=>set("itens",f.itens.filter(x=>x.id!==it.id))}>Remover</button>
     </div>
     <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
      <label className={LB}>Qtd<input type="number" className="w-full no-spin text-center tabular-nums" value={it.q} onChange={e=>upd(it.id,{q:e.target.value})}/></label>
      <label className={LB}>Espaços<input type="number" step="0.5" className="w-full no-spin text-center tabular-nums" value={it.e} onChange={e=>upd(it.id,{e:e.target.value})}/></label>
      <label className="flex items-center gap-2 text-sm text-gray-300 min-h-[44px] col-span-2 sm:col-span-1"><input type="checkbox" style={{minWidth:"auto"}} checked={!!it.eq} onChange={e=>upd(it.id,{eq:e.target.checked})}/>Equipado</label>
     </div>
     {it.t==="arma"&&<div className="space-y-2"><div className="grid grid-cols-[1fr_1fr_auto] gap-3 items-end text-xs text-gray-400">
      <label className={LB}>Dano<input className="w-full tabular-nums" value={it.dano} onChange={e=>upd(it.id,{dano:e.target.value})}/></label>
      <label className={LB}>Crítico<input className="w-full no-spin text-center tabular-nums" value={it.crit} onChange={e=>upd(it.id,{crit:e.target.value})}/></label>
      <DiceBtn onClick={()=>atk(it)}/></div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400"><label className="flex items-center gap-2 min-h-[36px]"><input type="checkbox" style={{minWidth:"auto"}} checked={it.tr!==false} onChange={e=>upd(it.id,{tr:e.target.checked})}/>Treinado</label><span className="text-gray-500">{it.p}</span></div></div>}
     {it.t==="escudo"&&<div className="text-xs text-gray-400 tabular-nums">RD {num(it.rd)+(BON[it.grau]||0)} (base {it.rd}{it.grau?" + grau":""}) · Dano {it.dano} · Penalidade em Destreza {it.pen||"—"}</div>}
     {it.t==="uniforme"&&<div className="grid grid-cols-[6rem_1fr] gap-3 items-end text-xs text-gray-400"><label className={LB}>Defesa +<input type="number" className="w-full no-spin text-center tabular-nums" value={it.def||0} onChange={e=>upd(it.id,{def:e.target.value})}/></label><span className="tabular-nums pb-2">soma na Defesa quando equipado · Penalidade em Destreza {it.pen||"—"}</span></div>}
     {gr&&<div className="grid sm:grid-cols-2 gap-3 items-end text-xs text-gray-400 border-t border-fm-lin pt-3"><label className={LB}>Grau amaldiçoado<select className="w-full" value={it.grau||""} onChange={e=>upd(it.id,{grau:e.target.value})}><option value="">Comum</option>{["Quarto","Terceiro","Segundo","Primeiro","Especial"].map(g=><option key={g}>{g}</option>)}</select></label>
      {it.grau&&<label className={LB}>Encantamento<select className="w-full" value="" onChange={e=>{if(e.target.value)upd(it.id,{encs:[...encs,e.target.value]})}}><option value="">+ Encantamento</option>{encPara(it.t).filter(e=>!encs.includes(e.n)).map(e=><option key={e.n}>{e.n}</option>)}</select></label>}
      {it.grau&&<span className="sm:col-span-2 tabular-nums">{it.t==="arma"?"+"+BON[it.grau]+" de dano":it.t==="escudo"?"RD físico "+BON[it.grau]:""} · Encantamentos {encs.length}/{mx}{it.grau==="Especial"?" + habilidade única":""}</span>}
     </div>}
     {encs.map(n=>{const e=EQ.ENC.find(x=>x.n===n);return <details key={n} className="bg-fm-sf2 rounded-lg p-3 text-xs"><summary className="cursor-pointer flex justify-between items-center min-h-[28px]"><b className="text-fm-acc2">{n}</b><button className="text-red-300 min-h-[28px] px-2" onClick={ev=>{ev.preventDefault();upd(it.id,{encs:encs.filter(x=>x!==n)})}}>remover</button></summary><p className="mt-1 text-gray-300">{e?e.d:""}</p></details>})}
     {it.t==="arma"&&propsDe(it.p).length>0&&<details className="text-xs"><summary className="cursor-pointer min-h-[36px] flex items-center text-gray-400">Propriedades da arma</summary>{propsDe(it.p).map(k=><p key={k} className="mt-1"><b className="text-fm-acc2 capitalize">{k}.</b> {EQ.PROP[k]}</p>)}</details>}
     {BonPanel(it)}
     <label className={LB}>Notas<input className="w-full text-xs" placeholder="Notas" value={it.notas||""} onChange={e=>upd(it.id,{notas:e.target.value})}/></label>
    </div>})}
   </div>}
  </div>};
 return Inventario(...args);
}
