import React,{useState,useEffect} from 'react';
import {lerJogadorCampanha,atualizarFichaPeloMestre} from '../services/fichasService.js';
import {fbMsg} from '../lib/firebase.js';
import {ATTRS,PERICIAS,GRAUS} from '../data/regras.js';
import {DB} from '../data/index.js';
import {novoId} from '../utils/id.js';
import {CORPO,TITULO} from './estilo.js';

const INPUT="w-full min-h-[40px] rounded-[2px] border border-[#27272a] bg-[#0b0b0c] px-2 text-[#f2efe9]";
const BT="min-h-[40px] rounded-[2px] border border-[#27272a] px-3 text-sm font-semibold hover:border-[#f2efe9] disabled:opacity-40";
const NOMES={nome:"Nome",nivel:"Nível",origem:"Origem",cla:"Clã",esp:"Especialização",chave:"Atributo-chave",pv:"PV",pe:"PE",est:"Estamina",per:"Energia Reversa",pp:"Preparo",pvt:"PV temporário",alma:"Alma",exaust:"Exaustão",attrs:"Atributos",graus:"Treinamento",outros:"Outros bônus",cond:"Condições",itens:"Inventário",habs:"Habilidades",spells:"Técnicas",shiki:"Shikigami",n:"Nome",d:"Descrição",q:"Quantidade",e:"Espaços",desloc:"Deslocamento",ataques:"Ataques",dv:"Dados de vida",rodada:"Rodada",acoes:"Ações",tecnica:"Técnica",tecDesc:"Descrição da técnica",aptN:"Aptidões",notas:"Anotações",aparencia:"Aparência",habEsp:"Habilidade de especialização",habNiv:"Habilidades por nível",custom:"Personalizado",iniOutros:"Bônus de iniciativa",defOutros:"Bônus de defesa",k:"Tipo",t:"Categoria",eq:"Equipado",def:"Defesa"};
const rotulo=k=>NOMES[k]||k;
const OCULTOS=["retrato","pronto","campanha"];
const SECOES=[["Identidade",["nome","nivel","origem","cla","esp","chave"]],["Vida e energia",["pv","pvt","pe","est","per","pp","alma","exaust"]],["Atributos",["attrs"]],["Perícias",["graus","outros"]],["Condições",["cond"]],["Inventário",["itens"]],["Habilidades e técnicas",["habs","spells","shiki"]]];
const PARES=["pv","pe","est","per","pp"];
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const nomeDe=x=>typeof x==="string"?x:(x&&(x.n||x.nome))||"sem nome";

export function resumirMudancas(a,b){
 const r=[];
 Object.keys(b).forEach(k=>{
  const x=a[k],y=b[k];if(igual(x,y))return;
  if(PARES.includes(k))r.push(rotulo(k)+" "+(x?.[0]??0)+"->"+y[0]+(x?.[1]!==y[1]?" (máx. "+y[1]+")":""));
  else if(k==="cond"){(y||[]).filter(c=>!(x||[]).includes(c)).forEach(c=>r.push("condição "+c+" adicionada"));(x||[]).filter(c=>!(y||[]).includes(c)).forEach(c=>r.push("condição "+c+" removida"))}
  else if(Array.isArray(y)){
   const ant=(x||[]).map(nomeDe),nov=y.map(nomeDe),mais=nov.filter(n=>!ant.includes(n)),menos=ant.filter(n=>!nov.includes(n));
   r.push(rotulo(k)+(mais.length||menos.length?": "+[...mais.map(n=>"+"+n),...menos.map(n=>"-"+n)].join(", "):" editado"));
  }else if(y&&typeof y==="object")Object.keys(y).filter(s=>!igual(x?.[s],y[s])).forEach(s=>r.push(s+" "+(k==="graus"?GRAUS[y[s]]:(x?.[s]??0)+"->"+y[s])));
  else r.push(rotulo(k)+(String(y).length>30?" editado":" "+(x??"—")+"->"+y));
 });
 return r.join("; ");
}

// Editor genérico: respeita o tipo de cada valor, inclusive em campos que o modal não conhece.
function Campo({nome,v,onChange}){
 if(Array.isArray(v))return <div className="col-span-full space-y-2">{v.map((x,i)=><div key={x?.id||i} className="flex items-start gap-2 border-l-2 border-[#27272a] pl-3"><div className="flex-1"><Campo nome={nomeDe(x)} v={x} onChange={n=>onChange(v.map((o,j)=>j===i?n:o))}/></div><button aria-label={"Remover "+nomeDe(x)} className={BT} onClick={()=>onChange(v.filter((_,j)=>j!==i))}>✕</button></div>)}{!v.length&&<p className="text-sm text-[#9b968e]">Vazio.</p>}</div>;
 if(v&&typeof v==="object")return <fieldset className="col-span-full"><legend className="mb-1 text-sm font-semibold">{rotulo(nome)}</legend><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{Object.entries(v).filter(([k])=>k!=="id").map(([k,x])=><Campo key={k} nome={k} v={x} onChange={n=>onChange({...v,[k]:n})}/>)}{!Object.keys(v).length&&<p className="col-span-full text-sm text-[#9b968e]">Vazio.</p>}</div></fieldset>;
 if(typeof v==="boolean")return <label className="flex min-h-[40px] items-center gap-2 text-sm"><input type="checkbox" checked={v} onChange={e=>onChange(e.target.checked)}/>{rotulo(nome)}</label>;
 const longo=typeof v==="string"&&(v.length>60||/^(d|desc|notas?|anota.*|hist.*)$/i.test(nome));
 return <label className={"block text-xs text-[#9b968e] "+(longo?"col-span-full":"")}>{rotulo(nome)}{longo?<textarea rows="4" className={INPUT+" py-2"} value={v} onChange={e=>onChange(e.target.value)}/>:<input type={typeof v==="number"?"number":"text"} className={INPUT} value={v??""} onChange={e=>onChange(typeof v==="number"?Number(e.target.value)||0:e.target.value)}/>}</label>;
}

export function FichaMestreModal({codigo,jogadorUid,nomeMestre,onFechar}){
 const [orig,setOrig]=useState(null),[f,setF]=useState(null),[msg,setMsg]=useState(null),[salvando,setSalvando]=useState(false);
 useEffect(()=>{let vivo=true;lerJogadorCampanha(codigo,jogadorUid).then(x=>{if(vivo){setOrig(x);setF(x)}}).catch(e=>{if(vivo)setMsg({erro:true,t:fbMsg(e)})});return()=>{vivo=false}},[codigo,jogadorUid]);
 const set=(k,v)=>{setF(p=>({...p,[k]:v}));setMsg(null)};
 const mudou=f?Object.keys(f).filter(k=>!igual(f[k],orig[k])):[];
 const fechar=()=>onFechar();
 const salvar=async()=>{
  setSalvando(true);setMsg(null);
  try{
   const resumo=resumirMudancas(orig,f);
   await atualizarFichaPeloMestre(codigo,jogadorUid,f,resumo,nomeMestre,mudou);
   setOrig(f);setMsg({t:"Salvo. O jogador foi avisado: "+resumo});
  }catch(e){setMsg({erro:true,t:"Não foi possível salvar. "+(e?.code==="permission-denied"?"As regras do Firestore não permitem que o Mestre edite esta ficha.":fbMsg(e))})}
  setSalvando(false);
 };
 const usados=SECOES.flatMap(s=>s[1]);
 const bloco=(titulo,filhos)=><section key={titulo} className="border-t border-[#27272a] pt-4"><h3 className={"!mb-3 !text-xl font-bold "+TITULO}>{titulo}</h3><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{filhos}</div></section>;
 const conteudo=(titulo,ks)=>{
  if(titulo==="Atributos")return ATTRS.map(([k])=><Campo key={k} nome={k} v={f.attrs?.[k]??10} onChange={n=>set("attrs",{...f.attrs,[k]:n})}/>);
  if(titulo==="Perícias")return [...new Set([...PERICIAS.map(p=>p[0]),...Object.keys(f.graus||{})])].map(n=><div key={n} className="col-span-full grid grid-cols-[minmax(0,1fr)_8rem_4.5rem] items-center gap-2 text-sm"><span>{n}</span><select aria-label={"Grau de "+n} className={INPUT} value={f.graus?.[n]||0} onChange={e=>set("graus",{...f.graus,[n]:+e.target.value})}>{[0,1,2].map(g=><option key={g} value={g}>{GRAUS[g]}</option>)}</select><input type="number" aria-label={"Outros bônus de "+n} className={INPUT} value={f.outros?.[n]??0} onChange={e=>set("outros",{...f.outros,[n]:e.target.value})}/></div>);
  if(titulo==="Condições")return <div className="col-span-full flex flex-wrap gap-1.5">{DB.CON.map(c=>{const on=(f.cond||[]).includes(c.n);return <button key={c.n} title={c.d} aria-pressed={on} className={BT+(on?" !border-[#b91c1c] bg-[#b91c1c]":" text-[#9b968e]")} onClick={()=>set("cond",on?f.cond.filter(x=>x!==c.n):[...(f.cond||[]),c.n])}>{c.n}</button>})}</div>;
  const novo=titulo==="Inventário"?["itens","Adicionar item",{n:"Novo item",q:1,e:0}]:titulo==="Habilidades e técnicas"?["habs","Adicionar habilidade",{k:"hab",n:"Nova habilidade",d:""}]:null;
  return <>{ks.filter(k=>f[k]!==undefined).map(k=>PARES.includes(k)?["Atual","Máximo"].map((l,i)=><Campo key={k+i} nome={rotulo(k)+" "+l.toLowerCase()} v={Number(f[k]?.[i])||0} onChange={n=>set(k,i?[f[k]?.[0]||0,n]:[n,f[k]?.[1]||0])}/>):<React.Fragment key={k}>{Array.isArray(f[k])&&ks.length>1&&<p className="col-span-full text-sm font-semibold">{rotulo(k)}</p>}<Campo nome={k} v={f[k]} onChange={n=>set(k,n)}/></React.Fragment>)}{novo&&<button className={BT+" col-span-full justify-self-start"} onClick={()=>set(novo[0],[...(f[novo[0]]||[]),{id:novoId(),...novo[2]}])}>{novo[1]}</button>}</>;
 };
 return <div role="dialog" aria-modal="true" aria-label="Ficha do jogador" onKeyDown={e=>e.key==="Escape"&&fechar()} className={"fixed inset-0 z-[70] flex items-stretch justify-center bg-black/80 sm:p-6 "+CORPO}>
  <div className="flex w-full max-w-3xl flex-col rounded-[2px] border border-[#27272a] bg-[#121214] text-[#f2efe9]">
   <header className="flex items-center justify-between gap-3 border-b border-[#27272a] p-4"><h2 className={"!text-3xl font-extrabold leading-none break-words "+TITULO}>{f?f.nome||"Sem nome":"Ficha do jogador"}</h2><button autoFocus className={BT} onClick={fechar}>Fechar</button></header>
   <div className="flex-1 space-y-4 overflow-y-auto p-4">
    {!f&&!msg&&<p className="text-sm text-[#9b968e]">Carregando ficha…</p>}
    {f&&SECOES.map(([t,ks])=>bloco(t,conteudo(t,ks)))}
    {f&&bloco("Anotações e outros campos",Object.keys(f).filter(k=>!usados.includes(k)&&!OCULTOS.includes(k)&&f[k]!=null).map(k=><React.Fragment key={k}>{Array.isArray(f[k])&&<p className="col-span-full text-sm font-semibold">{rotulo(k)}</p>}<Campo nome={k} v={f[k]} onChange={n=>set(k,n)}/></React.Fragment>))}
   </div>
   <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#27272a] p-4">
    <p role="status" className={"min-w-0 flex-1 text-sm break-words "+(msg?.erro?"text-[#f87171]":"text-[#9b968e]")}>{msg?msg.t:mudou.length?"Alterações não salvas. Fechar descarta.":"Nenhuma alteração."}</p>
    <button disabled={!mudou.length||salvando} onClick={salvar} className="min-h-[44px] rounded-[2px] bg-[#b91c1c] px-4 font-semibold hover:bg-[#991b1b] disabled:opacity-40">{salvando?"Salvando…":"Salvar alterações"}</button>
   </footer>
  </div>
 </div>;
}
