import React from 'react';
import {EXC} from '../data/regras.js';
import {num} from '../utils/calc.js';

export const EMB={"Lutador":'<rect x="6" y="9" width="12" height="9" rx="3"/><path d="M8 9V6.5M11 9V5M14 9V5.5M17 9V7M9 18v3h6v-3"/>',"Especialista em Combate":'<path d="M5 4l14 14M19 4L5 18M3 6l3-3M21 6l-3-3M7 20l-3-3M17 20l3-3"/>',"Especialista em Técnica":'<circle cx="12" cy="12" r="2"/><path d="M12 7a5 5 0 1 1-5 5M12 2.5a9.5 9.5 0 1 1-9.5 9.5"/>',"Controlador":'<ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="5.5" cy="10.5" r="2"/><circle cx="9.5" cy="6.5" r="2"/><circle cx="14.5" cy="6.5" r="2"/><circle cx="18.5" cy="10.5" r="2"/>',"Suporte":'<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6z"/><path d="M12 8v8M8 12h8"/>',"Restringido":'<circle cx="12" cy="12" r="8"/><path d="M6 18L18 6"/>',"Clã Gojo":'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',"Clã Inumaki":'<path d="M4 9h16M6 9v4l2-2 2 2 2-2 2 2 2-2 2 2V9"/>',"Clã Kamo":'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',"Clã Zenin":'<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="12" cy="12" r="4"/>'};
// Ícones PNG das especializações (public/assets/especializacoes). Clãs e reserva continuam em SVG.
const ICONE_ESP={"Lutador":"lutador","Especialista em Combate":"combate","Especialista em Técnica":"tecnica","Controlador":"controlador","Suporte":"suporte","Restringido":"restringido"};
export const Emblema=({k,s=28,className=""})=>{
 const [falhou,setFalhou]=React.useState(null),arq=ICONE_ESP[k];
 // Se o PNG não carregar, volta para o SVG em vez de mostrar imagem quebrada.
 if(arq&&falhou!==arq)return <img src={"assets/especializacoes/"+arq+".png"} alt="" aria-hidden="true" width={s} height={s} style={{width:s,height:s}} onError={()=>setFalhou(arq)} className={"object-contain shrink-0 "+className}/>;
 return <svg className={"shrink-0 "+className} viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{__html:EMB[k]||'<circle cx="12" cy="12" r="8"/>'}}/>;
};
// Personagens decorativos (assets/personagens). "t" = versão em traço transparente para tingir.
export const PERS={yuji:"Yuji Itadori",gojo:"Satoru Gojo",megumi:"Megumi Fushiguro",nobara:"Nobara Kugisaki",maki:"Maki Zen'in",inumaki:"Toge Inumaki",yuta:"Yuta Okkotsu",geto:"Suguru Geto",sukuna:"Ryomen Sukuna",naoya:"Naoya Zen'in",higuruma:"Hiromi Higuruma",yuki:"Yuki Tsukumo",uro:"Uro Takako",ishigori:"Ryu Ishigori"};
export const pImg=k=>"assets/personagens/"+k+".jpg";
export const Tinta=({k,className="",style})=><div aria-hidden="true" className={"tinta "+className} style={{"--img":`url(${new URL(`assets/personagens/tinta/${k}.webp`,document.baseURI).href})`,...style}}/>;
export const Decoracao=({par})=><>{par.map((k,i)=><Tinta key={k} k={k} className={"deco base "+(i?"dir":"esq")}/>)}</>;
export const Heroi=({children,img="familia"})=><div className="heroi p-4 sm:p-5">
 <Tinta k={img} className="absolute -right-6 sm:right-10 top-0 bottom-0 w-56 sm:w-72 opacity-[.06] sm:opacity-10 base"/>
 <div className="relative z-[1]">{children}</div></div>;
export const GaleriaRetrato=({onPick,atual})=><div className="flex gap-2 overflow-x-auto pb-1">{Object.entries(PERS).map(([k,n])=><button key={k} type="button" title={n} onClick={()=>onPick(pImg(k))} className={"retr shrink-0 w-12 h-12 rounded-full overflow-hidden bg-fm-sf2 border-2 "+(atual===pImg(k)?"border-fm-acc":"border-transparent")}><img src={pImg(k)} alt={n} loading="lazy" onError={e=>{e.currentTarget.style.visibility="hidden"}} className="w-full h-full object-cover object-top grayscale hover:grayscale-0"/></button>)}</div>;
export const lerImagem=(file,cb)=>{if(!file)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const S=256,c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d"),m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);cb(c.toDataURL("image/jpeg",0.85))};im.src=r.result};r.readAsDataURL(file)};
export const ExecChip=({v})=>v?<span className={"px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap "+(EXC[v]||EXC.Passiva)}>{v}</span>:null;

export function Bar({label,color,val,onChange}){
 const [cur,max]=val,pct=max>0?Math.max(0,Math.min(100,cur/max*100)):0;
 const passo="w-11 h-11 sm:w-8 sm:h-8 rounded-lg bg-fm-sf2 hover:bg-fm-lin text-lg leading-none text-gray-300 flex items-center justify-center";
 return <div className="rounded-2xl border border-fm-lin bg-fm-sf p-4">
  <div className="flex items-center justify-between gap-2">
   <b className="text-[13px] font-medium text-gray-400">{label}</b>
   <div className="flex items-center gap-1">
    <button type="button" aria-label={"Diminuir "+label} className={passo} onClick={()=>onChange([Math.max(0,cur-1),max])}>−</button>
    <button type="button" aria-label={"Aumentar "+label} className={passo} onClick={()=>onChange([Math.min(max,cur+1),max])}>+</button>
   </div>
  </div>
  <div className="mt-1 flex items-baseline gap-1">
   <input type="number" aria-label={label+": atual"} className="no-spin w-20 px-1 py-0.5 text-3xl font-semibold text-center bg-transparent border-transparent rounded-lg hover:border-fm-lin" value={cur} onChange={e=>onChange([num(e.target.value),max])}/>
   <span className="text-xl text-gray-500">/</span>
   <input type="number" aria-label={label+": máximo"} className="no-spin w-16 px-1 py-0.5 text-lg text-center text-gray-400 bg-transparent border-transparent rounded-lg hover:border-fm-lin" value={max} onChange={e=>onChange([cur,num(e.target.value)])}/>
  </div>
  <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={cur} className="mt-3 h-2 rounded-full bg-fm-lin overflow-hidden"><div className="h-full rounded-full transition-[width] duration-300" style={{width:pct+"%",background:color}}/></div>
 </div>;
}
