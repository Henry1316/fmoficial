import React from 'react';
import {ATTRS,VIDA} from '../data/regras.js';
import {calcularBonus} from '../utils/bonus.js';

// Núcleos do Corpo Amaldiçoado Mutante (Livro v2.5.2, p.39-41).
// O núcleo ATIVO vive nos campos normais da ficha (attrs, esp, pv, pe, spells, habs),
// então bonus.js e o salvamento não mudam. f.nucleos guarda os inativos.
export const ehMutante=f=>f.origem==="Corpo Amaldiçoado Mutante";
const ordemDe=a=>ATTRS.map(x=>x[0]).sort((x,y)=>a[y]-a[x]);
const daEsp=(habs,esp)=>(habs||[]).filter(h=>(h.k||"hab")!=="hab"||!h.e||h.e===esp);
const ativoDe=f=>f.nucleoAtivo||0,primDe=f=>f.nucleoPrimario||0;

function ver(f,i){
 const g=(f.nucleos||[])[i]||{},vivo={esp:f.esp,chave:f.chave||"INT",ordem:ordemDe(f.attrs),pv:f.pv[1],pe:f.pe[1]};
 const base={nome:"Núcleo "+(i+1),foco:"",notas:"",destruido:false};
 if(i===ativoDe(f))return{...base,...g,...vivo,spells:f.spells||[],habs:f.habs||[]};
 return{...base,...vivo,spells:[],habs:daEsp(f.habs,g.esp||f.esp),...g};
}
const todos=f=>[0,1,2].map(i=>ver(f,i));

// Integridade compartilhada: soma dos PV máximos dos núcleos dividida por 2 (arredondada para baixo).
export const integridade=f=>{const l=todos(f),teto=l[primDe(f)].pv;return Math.floor(l.reduce((t,n)=>t+(n.destruido?0:Math.min(n.pv,teto)),0)/2)};

// Ficha resultante da troca: PV e PE atuais se ajustam pela diferença dos máximos.
export function trocarNucleo(f,i,nivel){
 const l=todos(f),n=l[i],teto=l[primDe(f)],vals=Object.values(f.attrs).sort((a,b)=>b-a),attrs={};
 n.ordem.forEach((k,j)=>attrs[k]=vals[j]);
 const novo={...f,esp:n.esp,chave:n.chave,attrs,spells:n.spells,habs:n.habs,niveis:null,nucleos:l,nucleoAtivo:i,
  pv:[0,Math.min(n.pv,teto.pv)],pe:[0,Math.min(n.pe,teto.pe)]};
 const a=calcularBonus(f,nivel),b=calcularBonus(novo,nivel);
 novo.pv[0]=b.pvMax-(a.pvMax-Math.min(f.pv[0],a.pvMax));
 novo.pe[0]=Math.max(0,b.peMax-(a.peMax-Math.min(f.pe[0],a.peMax)));
 return novo;
}

export default function Nucleos({f,setF,nivel}){
 const l=todos(f),ativo=ativoDe(f),prim=primDe(f),teto=l[prim];
 const vals=Object.values(f.attrs).sort((a,b)=>b-a);
 const upd=(i,p)=>setF(s=>({...s,nucleos:todos(s).map((n,j)=>j===i?{...n,...p}:n)}));
 const CAMPO="w-full min-h-[44px] bg-fm-sf2 border border-fm-lin rounded-lg px-2 text-sm",LB="block text-xs text-gray-400";
 return <div className="space-y-3">
  <p className="bg-amber-900/40 border border-amber-500 rounded-xl p-3 text-xs text-amber-100">Trocar em combate custa uma <b>Ação Bônus</b>. Ao chegar a 0 PV, use sua <b>Reação</b>; não dá para trocar já morrendo. PV e PE atuais se ajustam pela diferença entre os máximos.</p>
  {l.map((n,i)=>{const on=i===ativo,prev=on?null:trocarNucleo(f,i,nivel),bloq=!on&&(n.destruido?"Destruído":prev.pv[0]<=0?"Danificado: sem PV para assumir":"");
   return <section key={i} aria-current={on?"true":undefined} className="bg-fm-sf border border-fm-lin rounded-xl p-3 space-y-3" style={on?{borderColor:"var(--acc)",borderWidth:2}:undefined}>
    <div className="flex flex-wrap items-center gap-2">
     {on&&<span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{background:"var(--acc)"}}>ATIVO</span>}
     {i===prim?<span className="text-xs text-fm-acc2 font-semibold">Primário</span>:<button className="min-h-[44px] text-xs underline text-gray-400" onClick={()=>setF(s=>({...s,nucleos:todos(s),nucleoPrimario:i}))}>Definir como primário</button>}
     {!on&&<button disabled={!!bloq} onClick={()=>setF(s=>trocarNucleo(s,i,nivel))} className="ml-auto min-h-[44px] px-4 rounded-lg bg-fm-acc text-white text-sm font-semibold disabled:opacity-40">Trocar para este núcleo</button>}
    </div>
    {!on&&<p className="text-xs text-gray-400 tabular-nums">{bloq||"Ao trocar: PV "+prev.pv[0]+" · PE "+prev.pe[0]}</p>}
    <label className={LB}>Nome<input className={CAMPO} value={n.nome} onChange={e=>upd(i,{nome:e.target.value})}/></label>
    <label className={LB}>Foco / descrição<input className={CAMPO} value={n.foco} onChange={e=>upd(i,{foco:e.target.value})}/></label>
    <label className={LB}>Notas<textarea className={CAMPO+" py-2"} rows="2" value={n.notas} onChange={e=>upd(i,{notas:e.target.value})}/></label>
    <div className="grid grid-cols-3 gap-2">
     <label className={LB}>Especialização<select disabled={on} className={CAMPO} value={n.esp} onChange={e=>upd(i,{esp:e.target.value,habs:daEsp(n.habs,e.target.value)})}>{Object.keys(VIDA).filter(x=>x!=="Restringido").map(x=><option key={x}>{x}</option>)}</select></label>
     {[["pv","PV máx. base"],["pe","PE máx. base"]].map(([k,t])=><label key={k} className={LB}>{t}<input type="number" min="0" disabled={on} className={CAMPO} value={n[k]} onChange={e=>upd(i,{[k]:Math.max(0,+e.target.value||0)})}/></label>)}
    </div>
    {!on&&(n.pv>teto.pv||n.pe>teto.pe)&&<p className="text-xs text-amber-300">Acima do Primário: vale o limite de {teto.pv} PV e {teto.pe} PE.</p>}
    <div className={LB}>Distribuição dos atributos<div className="grid grid-cols-3 sm:grid-cols-6 gap-1">{n.ordem.map((k,j)=><label key={j} className="text-center tabular-nums">{vals[j]}<select aria-label={"Atributo com valor "+vals[j]} disabled={on} className={CAMPO} value={k} onChange={e=>{const o=[...n.ordem],m=o.indexOf(e.target.value);o[m]=k;o[j]=e.target.value;upd(i,{ordem:o})}}>{ATTRS.map(([a])=><option key={a}>{a}</option>)}</select></label>)}</div></div>
    {on?<p className="text-xs text-gray-500">Especialização, PV, PE e atributos do núcleo ativo são editados na aba Resumo.</p>
    :<label className="flex items-center gap-2 min-h-[44px] text-xs text-gray-400"><input type="checkbox" style={{minWidth:"auto"}} checked={n.destruido} disabled={i===prim} onChange={e=>upd(i,{destruido:e.target.checked})}/>Núcleo destruído</label>}
   </section>})}
 </div>;
}
