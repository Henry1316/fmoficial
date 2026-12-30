import React from 'react';
import {VIDA,ATTRS,TRS} from '../data/regras.js';
import {num,sg} from '../utils/calc.js';
import {dicaSigla} from '../data/dicas.js';
import {novoId} from '../utils/id.js';
import {DB} from '../data/index.js';
import {calcularBonus,attrRestr,estilosAtivos,slotsEstilo,valoresEstilo} from '../utils/bonus.js';
import {danoDesarmado,curaSuporte,controleInvocacoes,lerPP} from '../utils/especializacoes.js';

const POSTURAS=[
 {k:"sol",n:"Sol",nv:1,res:"+2 acerto · +1 dado de dano · −4 Defesa.",det:"Todos os ataques recebem +2 para acertar e causam 1 dado de dano a mais. Sua Defesa diminui em 4."},
 {k:"lua",n:"Lua",nv:1,res:"+3 Defesa · −4 acerto · sem mod. no dano.",det:"Recebe +3 Defesa, Andar/Desengajar como ação livre e pode usar Reação para reduzir dano recebido em seu nível. Ataques sofrem −4 para acertar e não somam mod. de atributo no dano."},
 {k:"terra",n:"Terra",nv:1,res:"+BT em Fortitude · +nível PV temp./turno.",det:"Não pode ser movido à força, soma seu BT em Fortitude e recebe PV temporários iguais ao nível no começo do seu turno."},
 {k:"dragao",n:"Dragão",nv:1,res:"Inimigos a 1,5 m do alvo: TR Fort. ou ½ dano.",det:"Sempre que realizar um ataque, todo inimigo dentro de 1,5 m do alvo faz TR de Fortitude ou sofre metade do dano que o alvo recebeu."},
 {k:"fortuna",n:"Fortuna",nv:1,res:"d20 ≤ BT: rerrola (½ BT vezes/rodada).",det:"Ao rodar um d20 e tirar resultado menor ou igual ao seu BT, pode rerrolar (ficando com o maior). Limite: metade do BT por rodada, 1x por dado."},
 {k:"devastacao",n:"Devastação",nv:6,res:"+1 acerto / −2 RD por golpe no mesmo alvo.",det:"A cada golpe acertado no mesmo alvo, recebe +1 acerto e ignora 2 de RD (máx. BT no acerto e 2×BT na RD). Zera ao trocar de alvo."},
 {k:"tempestade",n:"Tempestade",nv:10,res:"Acertar força TR Fortitude ou derruba.",det:"Ao acertar, o alvo faz TR de Fortitude ou cai. Em alvo já caído, repete o teste ou fica imóvel até o começo do seu próximo turno."},
 {k:"ceu",n:"Céu",nv:12,res:"Alcance ×2 · +2 PP temp./turno · +2 perícias.",det:"Dobra o alcance dos ataques, concede 2 Pontos de Preparo temporários no início de todo turno e +2 em todas as rolagens de perícia."}
];

const ARTES_BASE=[
 {k:"arremesso",n:"Arremesso Ágil",c:1,d:"Ao atacar corpo a corpo, ação livre para atacar outro alvo com arma de arremesso."},
 {k:"distracao",n:"Distração Letal",c:1,d:(m)=>"Se acertar, reduz a Defesa do alvo em "+m+" (½ SAB) por 1 rodada."},
 {k:"execucao",n:"Execução Silenciosa",c:1,d:(m,d6)=>"Contra alvo desprevenido: +"+d6+"d6 de dano.",roll:(_,d6)=>d6+"d6"},
 {k:"descendente",n:"Golpe Descendente",c:1,d:(m)=>"Se acertar ataque corpo a corpo, +"+m+" Defesa (½ SAB) até seu próximo turno."},
 {k:"investida",n:"Investida Imediata",c:2,d:(_,__,sab)=>"Aproxima-se até "+(Math.round(Math.max(1,sab)*1.5*10)/10)+" m (sem ataque de oportunidade) e ataca."}
];

const ARTES_GRUPOS=[
 {k:"avanco",n:"Técnicas de Avanço",itens:[
  {k:"bumerangue",n:"Avanço Bumerangue",c:3,d:"Ao Atacar: salta até 6 m no alvo e volta sem ataque de oportunidade (+1 PP no retorno para arremesso/distância)."},
  {k:"sombra",n:"Sombra Descendente",c:3,d:"Ação Comum: avança até 6 m, ataca, salta e pode atacar outro inimigo a até 6 m."}
 ]},
 {k:"forca",n:"Técnicas da Força",itens:[
  {k:"nuvens",n:"Nuvens Espirais (1 ataque)",c:2,d:"Ação Completa (até 3x): empurra 3 m, acompanha e +2d6 dano Energético.",roll:()=>"2d6"},
  {k:"onda",n:"Onda do Dragão",c:5,d:"Ao Atacar: vantagem; se acertar, empurra 6 m, +3d12 Energético e ignora ½ RD.",roll:()=>"3d12"}
 ]},
 {k:"saque",n:"Técnicas de Saque",itens:[
  {k:"saque_prep",n:"Saque Devastador (Preparar)",c:2,d:"No fim do turno, prepara o saque até o início do próximo turno."},
  {k:"saque_reac",n:"Saque Devastador (Reagir)",c:4,d:"Reação ao ser atacado: disputa de ataque; se vencer, anula o golpe e +4d10 ignorando RD.",roll:()=>"4d10"},
  {k:"trovao",n:"Saque Trovão",c:6,d:"Ação Completa: move seu deslocamento sem oportunidade e ataca todo inimigo a até 3 m."}
 ]}
];

const ESTILOS=[
 {k:"defensivo",n:"Defensivo",res:v=>"+"+v.defensivo.defesa+" na Defesa (automático)."},
 {k:"arremessador",n:"Arremessador",res:v=>"Saca a arma no próprio ataque · +"+v.arremessador.dano+" dano com arremesso."},
 {k:"duelista",n:"Duelista",res:v=>"+"+v.duelista.acerto+" acerto · +"+v.duelista.dano+" dano (1 arma, outra mão livre)."},
 {k:"interceptador",n:"Interceptador",res:v=>"Reação: reduz dano em aliado em "+v.interceptador.dados+"d10 + FOR/DES/SAB."},
 {k:"protetor",n:"Protetor",res:()=>"Reação: desvantagem no ataque ou vantagem na TR de aliado a 1,5 m."},
 {k:"distante",n:"Distante",res:v=>"+"+v.distante.acerto+" acerto · +"+v.distante.dano+" dano à distância."},
 {k:"duplo",n:"Duplo",res:v=>"Duas armas: mod. no dano da 2ª · +"+v.duplo.dano+" dano."},
 {k:"massivo",n:"Massivo",res:v=>"2 mãos/pesada: rerrola 1 e 2 · +"+v.massivo.dano+" dano."}
];
// Toggle de cada estilo situacional (chave salva em raw.estSit).
const SITUACOES=[["duelista","duel","Outra mão livre"],["duplo","duas","Duas armas"],["arremessador","arr","Arremesso"],["distante","dis","À distância"],["massivo","pes","2 mãos / pesada"]];

const addDado=expr=>String(expr||"").replace(/(\d+)d(\d+)/,(_,q,fc)=>(+q+1)+"d"+fc);

export default function renderCombate(ctx,...args){
 const {f,nivel,M,meio,B,atacar,rd,mostrar,fm,set,CARD,DiceBtn,setFm,hist,PRI,setF,BTN,rolar,setNa,na,setTab,bonusGrau,partesBase}=ctx;
 const Combate=()=>{
  const ac=f.acoes||{},dvTam=(VIDA[f.esp]||[0,10])[1],dvRest=Math.max(0,nivel-f.dv);
  const BONG={Quarto:1,Terceiro:2,Segundo:3,Primeiro:4,Especial:5};
  const ehEC=f.esp==="Especialista em Combate";
  const sab=Math.max(0,M("SAB")),meioSab=Math.floor(sab/2),d6Exec=1+Math.floor(sab/2);
  const ppMax=Math.max(1,nivel+M("SAB"));
  const ppAtual=lerPP(f.pp,ppMax);
  const ppTemp=Math.max(0,num(f.ppTemp||0));
  const pAtivas=ehEC&&Array.isArray(f.posturaAtiva)?f.posturaAtiva:[];
  const pLim=nivel>=16?2:1;
  const pGastos=Math.max(0,num(f.posturaGastos||0));
  const pUsosRest=Math.max(0,B-pGastos);
  const artesExt=Array.isArray(f.artesExtras)?f.artesExtras:[];
  const solOn=pAtivas.includes("sol"),luaOn=pAtivas.includes("lua"),terraOn=pAtivas.includes("terra"),ceuOn=pAtivas.includes("ceu");
  const temManual=(v)=>v!==""&&v!==undefined&&v!==null;
  const estAtivos=estilosAtivos(f,nivel),estV=valoresEstilo(nivel);
  // Situação do ataque: o que o jogador marcou (raw.estSit) ou, sem marcação, o detectado pela arma.
  const estilosNoAtaque=(raw,auto,arma=true)=>{
   const s={duel:false,duas:false,arr:false,dis:false,pes:false,...auto,...(raw.estSit||{})};
   const usados=arma?SITUACOES.filter(([e,k])=>estAtivos.includes(e)&&s[k]&&!(k==="duel"&&s.duas)):[];
   const soma=campo=>usados.reduce((t,[e])=>t+(estV[e][campo]||0),0);
   return{s,arma,acerto:soma("acerto"),dano:soma("dano"),duplo:usados.some(u=>u[0]==="duplo"),massivo:usados.some(u=>u[0]==="massivo"),
    pb:usados.filter(([e])=>estV[e].acerto).map(([e])=>["Estilo "+ESTILOS.find(x=>x.k===e).n,estV[e].acerto]),
    txt:usados.map(([e])=>ESTILOS.find(x=>x.k===e).n+": "+(estV[e].acerto?"+"+estV[e].acerto+" acerto, ":"")+"+"+estV[e].dano+" dano"+(e==="massivo"?", rerrola 1 e 2 no botão de Dano":e==="arremessador"?", saque no próprio ataque":""))};
  };
  const infoCustom=(a)=>{const attr=a.attr||({mel:"FOR",dist:"DES",amal:f.chave}[a.tipo]||"FOR"),tr=a.tr!==false,o=num(a.out),hm=temManual(a.acertoManual);
   const es=estilosNoAtaque(a,{dis:a.tipo==="dist"},a.tipo!=="amal");
   const pb=hm?[["Acerto manual",num(a.acertoManual)]]:[["Mod. "+attr,M(attr)],["½ Nível",meio],...(tr?[["Treinamento",B]]:[]),...(o?[["Bônus de acerto",o]]:[]),...(solOn?[["Postura do Sol",2]]:[]),...(luaOn?[["Postura da Lua",-4]]:[]),...es.pb];
   const dm=(luaOn?0:((a.somar!==false||es.duplo)&&a.tipo!=="amal"?M(attr):0))+es.dano,dd0=(a.dano||"").trim(),dd=solOn&&dd0?addDado(dd0):dd0;
   const ex=[...(solOn?["Postura do Sol (+1 dado, −4 Defesa)"]:[]),...(luaOn?["Postura da Lua (sem mod. no dano, +3 Defesa)"]:[]),...es.txt];
   return{es,id:a.id,src:"custom",nome:a.n,attr,pb,bonus:pb.reduce((t,x)=>t+x[1],0),dano:dd?dd+(dm?(dm>0?"+":"")+dm:""):"",margem:num(a.margem)||f.margem||20,sub:({mel:"Corpo a corpo",dist:"À distância",amal:"Amaldiçoado"}[a.tipo]||"")+" · "+attr+(hm?" · manual":""),extra:ex,raw:a}};
  const infoArma=(it)=>{const dist=/dist|arremesso/i.test((it.s||"")+(it.c||"")),attr=dist?"DES":(/fineza/i.test(it.p||"")&&M("DES")>M("FOR")?"DES":"FOR"),bn=BONG[it.grau]||0,tr=it.tr!==false,ob=num(it.bonusAcerto),hm=temManual(it.acertoManual);
   const desc=[it.s,it.c,it.p].join(" ");
   const es=estilosNoAtaque(it,{dis:dist,arr:/arremess/i.test(desc),pes:/duas m[ãa]os|pesad/i.test(desc)});
   const pb=hm?[["Acerto manual",num(it.acertoManual)]]:[["Mod. "+attr,M(attr)],["½ Nível",meio],...(tr?[["Treinamento",B]]:[]),...(ob?[["Bônus de acerto",ob]]:[]),...(solOn?[["Postura do Sol",2]]:[]),...(luaOn?[["Postura da Lua",-4]]:[]),...es.pb];
   const dn0=(it.dano||"").split("/")[0].replace(/\s*(Ct|Im|Pf)\s*$/,""),dn=solOn&&/\d+d\d+/.test(dn0)?addDado(dn0):dn0,mod=(luaOn?0:M(attr))+bn+es.dano;
   const ex=[...(bn?["Bônus de arma: +"+bn+" de dano"]:[]),...(solOn?["Postura do Sol (+1 dado, −4 Defesa)"]:[]),...(luaOn?["Postura da Lua (sem mod. no dano, +3 Defesa)"]:[]),...es.txt];
   return{es,id:it.id,src:"arma",nome:it.n,attr,pb,bonus:pb.reduce((t,x)=>t+x[1],0),dano:/\d+d\d+/.test(dn)?dn+(mod>=0?"+":"")+mod:"",margem:(it.crit&&it.crit!=="-"?num(it.crit):(f.margem||20))-((it.encs||[]).includes("Certeira")?1:0),sub:(it.s||"Arma")+(it.grau?" · "+it.grau+" grau":"")+" · "+attr+(hm?" · manual":""),extra:ex,raw:it}};
  const lista=[...f.itens.filter(i=>i.t==="arma"&&i.eq).map(infoArma),...f.ataques.map(infoCustom)];
  const marcar=(...ks)=>setF(p=>({...p,acoes:{...(p.acoes||{}),...Object.fromEntries(ks.map(k=>[k,true]))}}));
  const acoesDe=d=>/^Ação Completa/i.test(d)?["comum","bonus"]:/^Ação Comum/i.test(d)?["comum"]:/^Reação/i.test(d)?["reacao"]:[];
  const testar=(x,acao="comum")=>{marcar(acao);atacar(x.nome,x.pb,x.dano,x.margem,x.extra)};
  const favs=l=>[...l].sort((a,b)=>!!b.raw.fav-!!a.raw.fav);
  const favoritar=x=>x.src==="arma"?upI(x.id,{fav:!x.raw.fav}):upA(x.id,{fav:!x.raw.fav});
  // Estilo Massivo: cada dado que sair 1 ou 2 é rolado de novo (uma vez) e vale o novo resultado.
  const rdMassivo=(expr,cr)=>{let tot=0;const txt=[];
   for(const [,sinal,q,faces,fixo] of String(expr).matchAll(/([+-]?)\s*(?:(\d*)d(\d+)|(\d+))/g)){
    const sn=sinal==="-"?-1:1;
    if(!faces){tot+=sn*+fixo;txt.push((sn<0?"−":"+")+fixo);continue}
    const n=(+q||1)*(cr?2:1),res=[];
    for(let i=0;i<n;i++){let v=rd("1d"+faces,false).tot;if(v<=2){const nv=rd("1d"+faces,false).tot;res.push(v+"→"+nv);v=nv}else res.push(v);tot+=sn*v}
    txt.push((sn<0?"−":"")+n+"d"+faces+" ["+res.join(", ")+"]");
   }
   return{tot,txt:txt.join(" ")};
  };
  const soDano=(x,cr)=>{const r=x.es?.massivo?rdMassivo(x.dano,cr):rd(x.dano,cr);mostrar({nome:"Dano — "+x.nome+(cr?" (crítico)":""),semD20:true,total:r.tot,partes:[],linhas:[r.txt]})};
  const livre=()=>{let ex=(fm.rl||"").trim().toLowerCase().replace(/(^|[^\d])d(\d+)/g,"$11d$2");if(!ex)return;const r=rd(ex,false);mostrar({nome:"Rolagem livre: "+ex,semD20:true,total:r.tot,partes:[],linhas:[r.txt]})};
  const upA=(id,pt)=>set("ataques",f.ataques.map(a=>a.id===id?{...a,...pt}:a));
  const upI=(id,pt)=>set("itens",f.itens.map(i=>i.id===id?{...i,...pt}:i));
  const gastarPP=(c,nome,desc,rollExpr)=>{
   if(ppAtual+ppTemp<c){mostrar({nome,semD20:true,semTotal:true,total:0,partes:[],tag:"PP INSUFICIENTE",linhas:["Você tem "+ppAtual+(ppTemp?" (+"+ppTemp+" temp.)":"")+" PP e o custo é "+c+". Nada foi gasto."]});return}
   const usaTemp=Math.min(ppTemp,c),usaNorm=c-usaTemp;
   marcar(...acoesDe(desc));
   setF(p=>{const mx=Math.max(1,nivel+M("SAB")),at=lerPP(p.pp,mx),tp=num(p.ppTemp||0);const ut=Math.min(tp,c);return {...p,ppTemp:tp-ut,pp:Math.max(0,at-(c-ut))}});
   const r=rollExpr?rd(rollExpr,false):null;
   mostrar({nome,semD20:true,semTotal:!r,total:r?r.tot:0,partes:[],linhas:["Custo: "+c+" PP"+(usaTemp?" ("+usaTemp+" temp. + "+usaNorm+")":""),desc,...(r?[r.txt]:[])]});
  };
  const togglePostura=(k)=>{
   if(pAtivas.includes(k)){setF(p=>({...p,posturaAtiva:(p.posturaAtiva||[]).filter(x=>x!==k)}));return}
   if(pUsosRest<=0){mostrar({nome:"Assumir Postura",semD20:true,semTotal:true,total:0,partes:[],tag:"SEM USOS",linhas:["Você já gastou todos os "+B+" usos (BT). Recupere no descanso longo."]});return}
   setF(p=>{const at=Array.isArray(p.posturaAtiva)?p.posturaAtiva:[];const nx=pLim===1?[k]:(at.length>=pLim?[...at.slice(1),k]:[...at,k]);return {...p,posturaAtiva:nx,posturaGastos:num(p.posturaGastos||0)+1}});
  };
  const estSalvos=Array.isArray(f.estilos)?f.estilos:[];
  const estSlots=slotsEstilo(nivel);
  const toggleEstilo=k=>setF(p=>{const at=Array.isArray(p.estilos)?p.estilos:[];
   if(at.includes(k))return {...p,estilos:at.filter(x=>x!==k)};
   return at.length<slotsEstilo(nivel)?{...p,estilos:[...at,k]}:p});
  const toggleSit=(x,k)=>{const v=!x.es.s[k],pt={...(x.raw.estSit||{}),[k]:v};
   if(v&&k==="duel"){pt.duas=false;pt.pes=false}
   if(v&&(k==="duas"||k==="pes"))pt.duel=false;
   (x.src==="arma"?upI:upA)(x.id,{estSit:pt})};
  const Situacoes=x=>{const ops=x.es.arma?SITUACOES.filter(([e])=>estAtivos.includes(e)):[];
   return ops.length>0&&<div className="space-y-1">
    <div className="flex flex-wrap gap-1.5">{ops.map(([,k,n])=><button key={k} aria-pressed={!!x.es.s[k]} onClick={()=>toggleSit(x,k)} className={"min-h-[36px] px-3 rounded-full text-xs transition-colors "+(x.es.s[k]?"bg-fm-acc text-white":"bg-fm-sf2 text-gray-300")}>{n}</button>)}</div>
    {x.es.txt.length>0&&<div className="text-[11px] text-fm-acc2">{x.es.txt.join(" · ")}</div>}
   </div>};
  const interMod=Math.max(M("FOR"),M("DES"),M("SAB"));
  const interExpr=estV.interceptador.dados+"d10";
  const interceptar=()=>{const r=rd(interExpr,false);marcar("reacao");
   mostrar({nome:"Interceptador (redução de dano)",semD20:true,total:Math.max(0,r.tot+interMod),partes:[],linhas:[r.txt,sg(interMod)+" (maior mod. entre FOR, DES e SAB)","Reação: aliado no seu alcance"]})};
  const proteger=()=>{marcar("reacao");
   mostrar({nome:"Protetor",semD20:true,semTotal:true,total:0,partes:[],linhas:["Reação: aliado a até 1,5 m","Imponha desvantagem no ataque contra ele ou dê vantagem na TR dele."]})};
  const Campo=(a,set2)=><div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-gray-400">
   <label className="flex flex-col gap-1">Tipo<select className="w-full" value={a.tipo} onChange={e=>set2({tipo:e.target.value,attr:""})}><option value="mel">Corpo a corpo</option><option value="dist">À distância</option><option value="amal">Amaldiçoado</option></select></label>
   <label className="flex flex-col gap-1">Atributo<select className="w-full" value={a.attr||({mel:"FOR",dist:"DES",amal:f.chave}[a.tipo])} onChange={e=>set2({attr:e.target.value})}>{ATTRS.map(([k])=><option key={k}>{k}</option>)}</select></label>
   <label className="flex flex-col gap-1">Dano<input className="w-full tabular-nums" placeholder="1d8" value={a.dano||""} onChange={e=>set2({dano:e.target.value})}/></label>
   <label className="flex flex-col gap-1">Bônus de acerto<input type="number" className="w-full tabular-nums" value={a.out||0} onChange={e=>set2({out:e.target.value})}/></label>
   <label className="flex flex-col gap-1">Acerto manual (opcional)<input type="number" className="w-full tabular-nums" placeholder="Automático" value={a.acertoManual??""} onChange={e=>set2({acertoManual:e.target.value})}/></label>
   <label className="flex flex-col gap-1">Crítico a partir de<input type="number" className="w-full tabular-nums" value={a.margem||20} onChange={e=>set2({margem:e.target.value})}/></label>
   <div className="flex flex-wrap items-center gap-x-4 gap-y-2 col-span-2 sm:col-span-3">
    <label className="flex items-center gap-2 min-h-[28px]"><input type="checkbox" style={{minWidth:"auto"}} checked={a.tr!==false} onChange={e=>set2({tr:e.target.checked})}/>Treinado</label>
    <label className="flex items-center gap-2 min-h-[28px]"><input type="checkbox" style={{minWidth:"auto"}} checked={a.somar!==false} onChange={e=>set2({somar:e.target.checked})}/>+ mod. no dano</label>
   </div></div>;
  const Card=(x)=><div key={x.src+x.id} className={CARD+" space-y-3 p-4"}>
   <div className="flex items-start justify-between gap-2"><div className="min-w-0"><b className="text-base">{x.nome}</b><div className="text-[11px] text-gray-500">{x.sub}</div></div><div className="flex items-center gap-1 shrink-0"><span className="text-[11px] px-2 py-0.5 rounded-full bg-fm-sf2 text-gray-300">{x.src==="arma"?"Arma equipada":"Ataque"}</span><button className={"min-h-[44px] min-w-[44px] text-xl "+(x.raw.fav?"text-fm-acc2":"text-gray-500")} aria-pressed={!!x.raw.fav} aria-label={"Favoritar "+x.nome} title={x.raw.fav?"Desafixar do topo":"Fixar no topo"} onClick={()=>favoritar(x)}>{x.raw.fav?"★":"☆"}</button></div></div>
   <div className="grid grid-cols-3 gap-2 text-center">
    <div className="bg-fm-sf2 rounded-xl py-2 flex flex-col items-center gap-1"><div className="text-[11px] text-gray-400">TESTE</div><div className="font-bold text-xl tabular-nums">{sg(x.bonus)}</div><DiceBtn onClick={()=>testar(x)}/></div>
    <div className="bg-fm-sf2 rounded-xl py-2 flex flex-col items-center gap-1"><div className="text-[11px] text-gray-400">DANO</div><div className="font-bold text-sm min-h-[1.75rem] leading-7 tabular-nums">{x.dano||"—"}</div>{x.dano&&<DiceBtn onClick={()=>soDano(x,false)}/>}</div>
    <div className="bg-fm-sf2 rounded-xl py-2 flex flex-col items-center gap-1"><div className="text-[11px] text-gray-400">CRÍTICO <span className="tabular-nums">{x.margem<20?x.margem+"+":"20"}</span></div><div className="font-bold text-sm min-h-[1.75rem] leading-7">{x.dano?"dados ×2":"—"}</div>{x.dano&&<DiceBtn onClick={()=>soDano(x,true)}/>}</div>
   </div>
   {Situacoes(x)}
   {x.src==="custom"?<details><summary className="cursor-pointer min-h-[44px] flex items-center text-xs text-gray-400">Editar ataque</summary><div className="mt-1 space-y-3"><label className="flex flex-col gap-1 text-xs text-gray-400">Nome<input className="w-full" value={x.raw.n} onChange={e=>upA(x.id,{n:e.target.value})}/></label>{Campo(x.raw,pt=>upA(x.id,pt))}<button className="min-h-[44px] text-red-300 text-xs" onClick={()=>set("ataques",f.ataques.filter(a=>a.id!==x.id))}>Remover ataque</button></div></details>
    :<details><summary className="cursor-pointer min-h-[44px] flex items-center text-xs text-gray-400">Ajustar acerto</summary><div className="mt-1 space-y-2"><div className="grid grid-cols-2 gap-3 text-xs text-gray-400"><label className="flex flex-col gap-1">Bônus de acerto<input type="number" className="w-full tabular-nums" value={x.raw.bonusAcerto||0} onChange={e=>upI(x.id,{bonusAcerto:e.target.value})}/></label><label className="flex flex-col gap-1">Acerto manual (opcional)<input type="number" className="w-full tabular-nums" placeholder="Automático" value={x.raw.acertoManual??""} onChange={e=>upI(x.id,{acertoManual:e.target.value})}/></label></div><p className="text-[11px] text-gray-500">Se preencher Acerto manual, ele substitui o cálculo automático. Grau, encantamentos e equipar ficam no Inventário.</p></div></details>}
  </div>;
  const bn=calcularBonus(f,nivel,B);
  const maior=(a,b)=>M(b)>M(a)?b:a;
  const Escolha=(ops,atual,onSel)=><span className="flex gap-1">{ops.map(o=><button key={o} aria-pressed={atual===o} onClick={()=>onSel(o)} className={"min-h-[36px] px-3 rounded-full text-xs "+(atual===o?"bg-fm-acc text-white":"bg-fm-sf2 text-gray-300")}>{o}</button>)}</span>;
  // Lutador
  const desAttr=["FOR","DES"].includes(f.desAttr)?f.desAttr:maior("FOR","DES");
  const desPb=[["Mod. "+desAttr,M(desAttr)],["½ Nível",meio],["Treinamento",B]];
  const desarmado={nome:"Ataque Desarmado",pb:desPb,bonus:desPb.reduce((t,x)=>t+x[1],0),dano:danoDesarmado(nivel)+(M(desAttr)?sg(M(desAttr)):""),margem:f.margem||20,extra:["Corpo Treinado · Ação Bônus"]};
  const inv=controleInvocacoes(nivel);
  // Suporte
  const supAttr=["PRE","SAB"].includes(f.supAttr)?f.supAttr:maior("PRE","SAB");
  const curaDado=curaSuporte(nivel),curaMax=Math.max(1,M(supAttr)),curaRest=Math.max(0,curaMax-num(f.curaGastos||0));
  const piMax=Math.floor(Math.max(0,M("PRE"))/2),piExtra=Math.min(piMax,num(fm.piExtra||0));
  const curar=()=>{
   if(curaRest<=0)return;
   const r=rd(curaDado,false),total=Math.max(0,r.tot+M(supAttr));
   setF(p=>({...p,curaGastos:num(p.curaGastos||0)+1,acoes:{...(p.acoes||{}),bonus:true}}));
   mostrar({nome:"Suporte em Combate (cura)",semD20:true,total,partes:[],linhas:[r.txt,sg(M(supAttr))+" (mod. "+supAttr+")","Alcance: toque"]});
  };
  const inspirar=()=>{
   const custo=2+piExtra,atual=Math.min(f.pe[0],bn.peMax);
   if(atual<custo){mostrar({nome:"Presença Inspiradora",semD20:true,semTotal:true,total:0,partes:[],tag:"PE INSUFICIENTE",linhas:["Você tem "+atual+" PE e o custo é "+custo+". Nada foi gasto."]});return}
   set("pe",[atual-custo,f.pe[1]]);
   mostrar({nome:"Presença Inspiradora",semD20:true,semTotal:true,total:0,partes:[],linhas:["+"+(1+piExtra)+" em perícias para aliados em 9 m","Custo: "+custo+" PE"]});
  };
  return <div className="space-y-4">
   <section className="flex items-center gap-2">
    <input className="flex-1 min-h-[44px] text-base tabular-nums" placeholder="Rolar dados (ex.: d20+5, 2d6+3)" value={fm.rl||""} onChange={e=>setFm({...fm,rl:e.target.value})} onKeyDown={e=>{if(e.key==="Enter")livre()}}/>
    <button title="Rolar" aria-label="Rolar dados" onClick={livre} className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-fm-acc hover:bg-fm-acc2 text-white transition-colors"><svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 2l-4 9h8zM3 7l5 4M21 7l-5 4M8 11l4 11 4-11M3 17l5-6M21 17l-5-6"/></svg></button>
   </section>
   {ctx.controles}
   {hist.length>0&&<div className="flex gap-1.5 overflow-x-auto text-xs pb-1">{hist.slice(0,5).map((h,i)=><span key={i} className="shrink-0 px-3 py-1 rounded-full bg-fm-sf2 text-gray-300">{h.nome.replace(/^(Ataque|Dano —|Feitiço:|Técnica:)\s*/,"").slice(0,18)}: <b className={"tabular-nums "+(h.dado===20?"text-emerald-400":h.dado===1?"text-red-400":"text-white")}>{h.total}</b></span>)}</div>}
   <section className={CARD+" space-y-3 p-4"}>
    <div className="flex items-center justify-between gap-2"><b>Rodada <span className="tabular-nums">{f.rodada}</span></b>
     <span className="flex items-center gap-2 text-xs text-gray-400">Iniciativa <b className="text-white text-base tabular-nums">{sg(bn.iniciativa)}</b><DiceBtn onClick={()=>rolar("Iniciativa",[["Mod. DES",M("DES")],...(num(f.iniOutros)?[["Outros",num(f.iniOutros)]]:[]),...(bn.bonus.iniciativa?[["Bônus automáticos",bn.bonus.iniciativa]]:[])])}/></span></div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{[["comum","Comum"],["bonus","Bônus"],["mov","Movimento"],["reacao","Reação"]].map(([k,n])=><button key={k} aria-pressed={!!ac[k]} onClick={()=>set("acoes",{...ac,[k]:!ac[k]})} className={"min-h-[44px] px-2 rounded-xl text-sm font-semibold transition-colors "+(ac[k]?"bg-fm-sf2 text-gray-500 line-through":"bg-emerald-700 hover:bg-emerald-600 text-white")}>{n}</button>)}</div>
    <div className="grid grid-cols-2 gap-2">
     <button className={PRI+" min-h-[44px] font-semibold"} onClick={()=>setF(p=>({...p,rodada:p.rodada+1,acoes:{},...(ehEC&&(p.posturaAtiva||[]).includes("ceu")?{ppTemp:num(p.ppTemp||0)+2}:{})}))}>Novo turno</button>
     <button className={BTN+" min-h-[44px]"} title="Volta para a rodada 1 e libera todas as ações" onClick={()=>setF(p=>({...p,rodada:1,acoes:{}}))}>Zerar rodadas</button>
    </div>
   </section>
   {f.esp==="Lutador"&&<section className={CARD+" space-y-3 p-4"}>
    <div className="flex items-center justify-between gap-2"><b className="text-sm">Corpo Treinado</b>{Escolha(["FOR","DES"],desAttr,v=>set("desAttr",v))}</div>
    <div className="text-xs text-gray-400 tabular-nums">Acerto {sg(desarmado.bonus)} · Dano {desarmado.dano}</div>
    <div className="grid grid-cols-3 gap-2">
     <button className={PRI+" min-h-[44px] font-semibold"} onClick={()=>testar(desarmado,"bonus")}>Atacar (Ação Bônus)</button>
     <button className={BTN+" min-h-[44px]"} onClick={()=>soDano(desarmado,false)}>Dano</button>
     <button className={BTN+" min-h-[44px]"} onClick={()=>soDano(desarmado,true)}>Crítico</button>
    </div>
   </section>}
   {f.esp==="Controlador"&&<section className={CARD+" space-y-2 p-4"}>
    <b className="text-sm">Treinamento em Controle</b>
    <div className="grid grid-cols-3 gap-2 text-center">{[["Cota de invocações",inv.cota],["Ativas em campo","+"+inv.ativasExtra],["Comandos por Ação Comum/Bônus",inv.comandos]].map(([t,v])=><div key={t} className="bg-fm-sf2 rounded-xl p-2"><div className="text-[11px] text-gray-400">{t}</div><div className="font-bold text-lg tabular-nums">{v}</div></div>)}</div>
   </section>}
   {f.esp==="Suporte"&&<section className={CARD+" space-y-3 p-4"}>
    <div className="flex items-center justify-between gap-2"><b className="text-sm">Suporte em Combate</b>{Escolha(["PRE","SAB"],supAttr,v=>set("supAttr",v))}</div>
    <div className="text-xs text-gray-400 tabular-nums">Toque · {curaDado}{sg(M(supAttr))} · {curaRest}/{curaMax} usos (voltam no descanso curto ou longo)</div>
    <button className={PRI+" min-h-[44px] w-full font-semibold"} disabled={curaRest<=0} onClick={curar}>Curar (Ação Bônus)</button>
    {nivel>=3&&<div className="space-y-2 pt-2 border-t border-fm-lin">
     <b className="text-sm">Presença Inspiradora</b>
     <div className="text-xs text-gray-400">Aliados em 9 m: <b className="text-white">+{1+piExtra}</b> em perícias.</div>
     <div className="flex flex-wrap items-center gap-2">
      {piMax>0&&<label className="flex items-center gap-2 text-xs text-gray-400">PE extra<select value={piExtra} onChange={e=>setFm({...fm,piExtra:+e.target.value})}>{Array.from({length:piMax+1},(_,i)=><option key={i} value={i}>{i}</option>)}</select></label>}
      <button className={BTN+" min-h-[44px] flex-1"} onClick={inspirar}>Inspirar ({2+piExtra} PE)</button>
     </div>
    </div>}
   </section>}
   {f.esp==="Restringido"&&<section className={CARD+" space-y-2 p-4"}>
    <div className="flex items-center justify-between gap-2"><b className="text-sm">Restrito pelos Céus</b>{Escolha(["FOR","CON"],attrRestr(f),v=>set("defAttrRestr",v))}</div>
    <div title={dicaSigla("DEF")} className="text-xs text-gray-400 tabular-nums">Defesa +{Math.min(nivel,Math.max(0,M(attrRestr(f))))} (mod. {attrRestr(f)}, máx. igual ao nível)</div>
   </section>}
   {ehEC&&<section className={CARD+" space-y-3 p-4"}>
    <div className="flex flex-wrap items-center justify-between gap-2">
     <div><b className="text-sm" title={dicaSigla("PP")}>Pontos de Preparo (PP)</b><div className="text-[11px] text-gray-400 tabular-nums">Máx. {ppMax} (Nível + SAB) · temp. são gastos primeiro</div></div>
     <div className="flex items-center gap-1.5">
      <button className={BTN+" min-h-[36px] min-w-[36px] !px-2"} onClick={()=>set("pp",Math.max(0,ppAtual-1))}>−</button>
      <span className="px-3 py-1 rounded-lg bg-fm-sf2 font-bold text-base tabular-nums">{ppAtual}/{ppMax}{ppTemp>0&&<span className="text-fm-acc2 text-xs ml-1">+{ppTemp}t</span>}</span>
      <button className={BTN+" min-h-[36px] min-w-[36px] !px-2"} onClick={()=>set("pp",Math.min(ppMax,ppAtual+1))}>+</button>
     </div>
    </div>
    <div className="flex flex-wrap gap-1.5 text-xs">
     <button className={BTN+" min-h-[36px]"} onClick={()=>set("pp",Math.min(ppMax,ppAtual+1))}>+1 PP (abate)</button>
     <button className={BTN+" min-h-[36px]"} onClick={()=>set("pp",Math.min(ppMax,ppAtual+2))}>+2 PP (Analisar)</button>
     {ppTemp>0&&<button className={BTN+" min-h-[36px]"} onClick={()=>set("ppTemp",0)}>Zerar temp.</button>}
    </div>
    {(estAtivos.includes("interceptador")||estAtivos.includes("protetor"))&&<div className="grid sm:grid-cols-2 gap-2">
     {estAtivos.includes("interceptador")&&<button className={BTN+" min-h-[44px]"} onClick={interceptar}>Interceptar ({interExpr}{sg(interMod)})</button>}
     {estAtivos.includes("protetor")&&<button className={BTN+" min-h-[44px]"} onClick={proteger}>Proteger (Reação)</button>}
    </div>}
    <details open={estAtivos.length<estSlots?true:undefined}>
     <summary className="cursor-pointer min-h-[36px] flex items-center justify-between gap-2 font-semibold text-sm"><span>Repertório do Especialista</span><span className="text-xs font-normal text-gray-400 tabular-nums">{estAtivos.length}/{estSlots} estilos</span></summary>
     <div className="mt-2 space-y-2">
      <div className="grid sm:grid-cols-2 gap-1.5">
       {ESTILOS.map(e=>{const on=estSalvos.includes(e.k),inativo=on&&!estAtivos.includes(e.k),bloq=!on&&estSalvos.length>=estSlots;return <button key={e.k} aria-pressed={on} disabled={bloq} onClick={()=>toggleEstilo(e.k)} className={"p-2 rounded-xl text-left text-xs transition-colors "+(on&&!inativo?"bg-fm-acc text-white":bloq?"bg-fm-sf2 text-gray-500 opacity-50":"bg-fm-sf2 text-gray-200 hover:bg-fm-lin")}>
        <b>{e.n}</b>{inativo&&<span className="text-[10px] text-red-300"> (sem slot neste nível)</span>}
        <div className="text-[10px] opacity-80 leading-tight mt-0.5">{e.res(estV)}</div>
       </button>})}
      </div>
      <p className="text-[11px] text-gray-500">Slots: nível 1, 6 e 12. Toque em um estilo escolhido para removê-lo.</p>
     </div>
    </details>
    <details className="pt-2 border-t border-fm-lin">
     <summary className="cursor-pointer min-h-[36px] flex items-center justify-between font-semibold text-sm"><span>Artes do Combate</span><span className="text-xs font-normal text-gray-400">toque para gastar PP</span></summary>
     <div className="mt-2 space-y-2">
      <div className="grid sm:grid-cols-2 gap-2">
       {ARTES_BASE.map(a=>{const ds=typeof a.d==="function"?a.d(meioSab,d6Exec,sab):a.d;return <button key={a.k} onClick={()=>gastarPP(a.c,a.n,ds,a.roll?a.roll(meioSab,d6Exec,sab):null)} className="text-left p-2.5 rounded-xl bg-fm-sf2 hover:bg-fm-lin transition-colors">
        <div className="flex items-center justify-between gap-2"><b className="text-xs text-white">{a.n}</b><span className="text-[11px] font-bold text-fm-acc2 tabular-nums shrink-0">{a.c} PP</span></div>
        <div className="text-[11px] text-gray-400 mt-0.5 leading-snug">{ds}</div>
       </button>})}
      </div>
      {ARTES_GRUPOS.filter(g=>artesExt.includes(g.k)).map(g=><div key={g.k} className="space-y-1.5 pt-2 border-t border-fm-lin">
       <div className="text-[11px] font-semibold text-gray-400">{g.n}</div>
       <div className="grid sm:grid-cols-2 gap-2">
        {g.itens.map(a=><button key={a.k} onClick={()=>gastarPP(a.c,a.n,a.d,a.roll?a.roll():null)} className="text-left p-2.5 rounded-xl bg-fm-sf2 hover:bg-fm-lin transition-colors">
         <div className="flex items-center justify-between gap-2"><b className="text-xs text-white">{a.n}</b><span className="text-[11px] font-bold text-fm-acc2 tabular-nums shrink-0">{a.c} PP</span></div>
         <div className="text-[11px] text-gray-400 mt-0.5 leading-snug">{a.d}</div>
        </button>)}
       </div>
      </div>)}
      <div className="flex flex-wrap gap-3 pt-2 border-t border-fm-lin text-[11px] text-gray-400">
       {ARTES_GRUPOS.map(g=><label key={g.k} className="flex items-center gap-1.5"><input type="checkbox" style={{minWidth:"auto"}} checked={artesExt.includes(g.k)} onChange={()=>{const on=artesExt.includes(g.k);set("artesExtras",on?artesExt.filter(x=>x!==g.k):[...artesExt,g.k])}}/>{g.n}</label>)}
      </div>
     </div>
    </details>
    <details open={pAtivas.length>0?true:undefined} className="pt-2 border-t border-fm-lin">
     <summary className="cursor-pointer min-h-[36px] flex items-center justify-between gap-2 font-semibold text-sm">
      <span title={dicaSigla("BT")}>Posturas <span className="text-xs font-normal text-gray-400 tabular-nums">({pUsosRest}/{B} usos{pLim>1?" · até 2":""})</span></span>
      {pAtivas.length>0&&<span className="px-2 py-0.5 rounded-full bg-fm-acc text-white text-[11px]">{pAtivas.map(k=>POSTURAS.find(x=>x.k===k)?.n).filter(Boolean).join(" + ")}</span>}
     </summary>
     <div className="mt-2 space-y-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
       {POSTURAS.map(pt=>{const on=pAtivas.includes(pt.k),bloq=nivel<pt.nv&&!on;return <button key={pt.k} title={pt.det} disabled={bloq} onClick={()=>togglePostura(pt.k)} className={"p-2 rounded-xl text-left text-xs transition-colors "+(on?"bg-fm-acc text-white":bloq?"bg-fm-sf2 text-gray-500 opacity-50":"bg-fm-sf2 text-gray-200 hover:bg-fm-lin")}>
        <div className="flex items-center justify-between gap-1"><b className="truncate">{pt.n}</b>{pt.nv>1&&<span className="text-[10px] opacity-75 shrink-0">nv {pt.nv}</span>}</div>
        <div className="text-[10px] opacity-80 leading-tight mt-0.5">{pt.res}</div>
       </button>})}
      </div>
      {pAtivas.length>0&&<div className="bg-fm-sf2 rounded-lg p-2.5 text-[11px] text-gray-300 space-y-1">
       {pAtivas.map(k=>{const pt=POSTURAS.find(x=>x.k===k);return pt&&<p key={k}><b>Postura do {pt.n}:</b> {pt.det}</p>})}
       <div className="flex flex-wrap gap-2 pt-1">
        {terraOn&&<span className="text-fm-acc2">+{nivel} PV temp. no início do turno</span>}
        {ceuOn&&<span className="text-fm-acc2">+2 PP temp. automático no "Novo turno"</span>}
        <button className="text-red-300 ml-auto" onClick={()=>set("posturaAtiva",[])}>Encerrar postura</button>
       </div>
      </div>}
      <p className="text-[11px] text-gray-500">Entrar: Ação Bônus (dura 1 min ou até cair/incapacitar/trocar). Sol e Lua já ajustam seus ataques; Terra soma +BT no TR de Fortitude.</p>
     </div>
    </details>
   </section>}
   <div className="flex items-center justify-between gap-2"><h2 className="font-bold">Ataques</h2><button className={BTN+" min-h-[44px]"} onClick={()=>setNa(na?null:{n:"",tipo:"mel",dano:"1d8",somar:true,tr:true,out:0,margem:20})}>{na?"Cancelar":"Novo Ataque"}</button></div>
   {na&&<section className={CARD+" space-y-3 p-4"}>
    <label className="flex flex-col gap-1 text-xs text-gray-400">Nome do ataque<input className="w-full min-h-[44px] text-base" placeholder="Ex.: Soco, Disparo..." value={na.n} onChange={e=>setNa({...na,n:e.target.value})}/></label>
    {Campo(na,pt=>setNa({...na,...pt}))}
    <button className={PRI+" min-h-[44px] w-full sm:w-auto font-semibold"} onClick={()=>{if(!na.n.trim())return;set("ataques",[...f.ataques,{...na,id:novoId()}]);setNa(null)}}>Criar ataque</button>
   </section>}
   {lista.length===0&&<div className="text-center py-8 text-gray-400"><p className="font-semibold text-white">Você ainda não possui ataques</p><p className="text-sm mt-1">Equipe uma arma no Inventário (ela aparece aqui sozinha) ou crie um Novo Ataque.</p><button className={BTN+" mt-3 min-h-[44px]"} onClick={()=>setTab("inv")}>Ir ao Inventário</button></div>}
   <div className="grid md:grid-cols-2 gap-3 items-start">{favs(lista).map(x=>Card(x))}</div>
   <section className={CARD+" p-4"}>
    <b className="text-sm" title={dicaSigla("TR")}>Testes de Resistência</b>
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-3">{TRS.map(([n,a])=>{const g=f.graus["TR:"+n]||0,o=num(f.outros["TR:"+n]),btTerra=terraOn&&n==="Fortitude"?B:0,auto=bn.trs[n]||0;return <div key={n} className="bg-fm-sf2 rounded-xl py-2 flex flex-col items-center gap-1"><div className="text-[11px] text-gray-400">{n.toUpperCase()}{btTerra>0&&<span className="text-fm-acc2"> *</span>}</div><div className="font-bold text-lg tabular-nums">{sg(M(a)+meio+bonusGrau(g)+o+btTerra+auto)}</div><DiceBtn onClick={()=>rolar("TR "+n,[...partesBase(a,g,o),...(btTerra?[["Postura da Terra",btTerra]]:[]),...(auto?[["Bônus automáticos",auto]]:[])])}/></div>})}</div>
   </section>
   <details className={CARD+" p-4"}><summary className="cursor-pointer min-h-[28px] font-semibold text-sm">Condições {f.cond.length>0&&<span className="text-red-300 tabular-nums">({f.cond.length} ativa{f.cond.length>1?"s":""})</span>}</summary>
    <div className="flex flex-wrap gap-1.5 my-3">{DB.CON.map(c=>{const on=f.cond.includes(c.n);return <button key={c.n} title={c.d} aria-pressed={on} onClick={()=>set("cond",on?f.cond.filter(x=>x!==c.n):[...f.cond,c.n])} className={"min-h-[36px] px-3 rounded-full text-xs transition-colors "+(on?"bg-red-700 text-white":"bg-fm-sf2 text-gray-300 hover:bg-fm-lin")}>{c.n} <span className="opacity-60">({c.g})</span></button>})}</div>
    {DB.CON.filter(c=>f.cond.includes(c.n)).map(c=><p key={c.n} className="text-xs text-gray-300 mb-1"><b>{c.n}.</b> {c.d}</p>)}
   </details>
   <details className={CARD+" p-4"}><summary className="cursor-pointer min-h-[28px] font-semibold text-sm">Descansos e dados de vida</summary>
    <div className="space-y-3 mt-3">
     <div className="grid sm:grid-cols-2 gap-2">
      <button className={BTN+" min-h-[44px]"} onClick={()=>setF(p=>{const mx=calcularBonus(p,nivel,B),mxPP=Math.max(1,nivel+M("SAB")),atPP=lerPP(p.pp,mxPP),meia=(a,m)=>[Math.min(m,Math.min(a[0],m)+Math.ceil(m/2)),a[1]];return {...p,pe:meia(p.pe,mx.peMax),est:meia(p.est,mx.estMax),curaGastos:0,acoes:{},...(ehEC?{pp:Math.min(mxPP,atPP+Math.ceil(mxPP/2))}:{})}})}>Descanso curto (½ PE, Estamina{ehEC?" e PP":""})</button>
      <button className={BTN+" min-h-[44px]"} onClick={()=>setF(p=>{const rec=Math.floor((p.perdaAlma||0)/2),mx=p.pv[1]+rec,m=calcularBonus(p,nivel,B),mxPP=Math.max(1,nivel+M("SAB"));return {...p,pv:[m.pvMax+rec,mx],curaGastos:0,alma:Math.min(mx,(p.alma??p.pv[1])+rec),perdaAlma:(p.perdaAlma||0)-rec,pe:[m.peMax,p.pe[1]],est:[m.estMax,p.est[1]],dv:0,acoes:{},rodada:1,morte:{s:0,f:0},pvt:0,pet:0,exaust:Math.max(0,(p.exaust||0)-1),...(ehEC?{pp:mxPP,ppTemp:0,posturaGastos:0,posturaAtiva:[]}:{})}})}>Descanso longo (recupera tudo)</button>
     </div>
     <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm text-gray-400 tabular-nums">Dados de vida: {dvRest}/{nivel} (d{dvTam})</span>
      <button className={PRI+" min-h-[44px] w-full sm:w-auto"} disabled={dvRest<=0} onClick={()=>{const r=1+Math.floor(Math.random()*dvTam),c=M("CON"),h=Math.max(0,r+c);setF(p=>({...p,dv:p.dv+1,pv:[Math.min(calcularBonus(p,nivel,B).pvMax,p.pv[0]+h),p.pv[1]]}));mostrar({nome:"Dado de vida (cura)",semD20:true,total:h,partes:[],linhas:["d"+dvTam+" ["+r+"] "+sg(c)+" (mod. CON)"]})}}>Gastar dado de vida</button>
     </div>
    </div>
   </details>
   <p className="text-[11px] text-gray-500">Crítico: 20 natural sempre acerta e rola os dados de dano duas vezes. 1 natural é desastre: sempre erra.</p>
  </div>};
 return Combate(...args);
}