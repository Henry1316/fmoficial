import React,{useState,useEffect} from 'react';

const CHAVE_NUNCA='fm_notif_gojo_v1'; // localStorage: nunca mais
const CHAVE_SESSAO='fm_notif_gojo_sessao'; // sessionStorage: só nesta sessão
const LINKS=[
 ['Discord','https://discord.gg/xmCAsSNXS5'],
 ['Instagram','https://www.instagram.com/feiticeiros.maldicoes/'],
 ['TikTok','https://www.tiktok.com/@feiticeiros.maldeicoes']
];
const FOCO='focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]';

// O storage pode estar bloqueado (modo privado etc.), por isso os try/catch.
const dispensada=()=>{try{return localStorage.getItem(CHAVE_NUNCA)==='1'||sessionStorage.getItem(CHAVE_SESSAO)==='1'}catch(e){return false}};

export default function NotifGojo({user}){
 const uid=user&&!user.isAnonymous?user.uid:null;
 const nome=user?.displayName?.trim().split(/\s+/)[0]||'feiticeiro';
 const [visivel,setVisivel]=useState(false);
 const [aberta,setAberta]=useState(false);
 const [semFoto,setSemFoto]=useState(false);

 useEffect(()=>{
  if(!uid||dispensada())return;
  const t=setTimeout(()=>setVisivel(true),2000);
  return ()=>{clearTimeout(t);setVisivel(false);setAberta(false)};
 },[uid]);

 const fechar=(nunca)=>{
  try{(nunca?localStorage:sessionStorage).setItem(nunca?CHAVE_NUNCA:CHAVE_SESSAO,'1')}catch(e){}
  setVisivel(false);
 };

 if(!uid||!visivel)return null;

 return <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center px-3 sm:justify-end sm:px-4" style={{paddingTop:'calc(env(safe-area-inset-top, 0px) + 68px)'}}>
  <style>{'@keyframes notifGojo{from{transform:translateY(calc(-100% - 80px));opacity:0}to{transform:none;opacity:1}}.notif-gojo{animation:notifGojo .55s cubic-bezier(.22,1,.36,1) both}@media (prefers-reduced-motion:reduce){.notif-gojo{animation:none}}'}</style>
  <aside role="status" aria-label="Notificação de Satoru Gojo" className="notif-gojo pointer-events-auto relative w-full max-w-sm max-h-[calc(100dvh-84px)] overflow-y-auto rounded-2xl border border-[#262b36] bg-[#171a21]/90 backdrop-blur-md text-left text-gray-100 shadow-2xl shadow-black/50">
   <button type="button" onClick={()=>setAberta(a=>!a)} aria-expanded={aberta} className={'flex w-full items-start gap-3 rounded-2xl p-3 pr-12 text-left '+FOCO}>
    {semFoto
     ?<span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#6366f1] text-sm font-semibold text-white">SG</span>
     :<img src="/gojo.jpg" alt="" onError={()=>setSemFoto(true)} className="h-11 w-11 shrink-0 rounded-full object-cover object-top"/>}
    <span className="min-w-0 flex-1">
     <span className="flex items-baseline gap-2"><span className="truncate text-sm font-semibold">Satoru Gojo</span><span className="text-xs text-gray-400">agora</span></span>
     <span className={'mt-0.5 block text-sm text-gray-300 '+(aberta?'':'line-clamp-2')}>Ei, {nome}! Já passou na nossa comunidade?</span>
    </span>
   </button>
   <button type="button" onClick={()=>fechar(false)} aria-label="Fechar notificação" className={'absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-gray-400 hover:text-white '+FOCO}>✕</button>
   {aberta&&<div className="px-3 pb-2">
    <p className="text-sm text-gray-200">Relaxa, {nome}, não é missão de grau especial. A galera se reúne lá pra trocar ideia, mostrar ficha e combinar mesa. Aparece! Eu sou o mais forte, mas até eu curto companhia. 😎</p>
    <div className="mt-3 grid grid-cols-3 gap-2">
     {LINKS.map(([rede,url])=><a key={rede} href={url} target="_blank" rel="noopener noreferrer" className={'flex min-h-[44px] items-center justify-center rounded-xl border border-[#262b36] bg-white/5 text-sm font-semibold text-white hover:bg-[#6366f1] '+FOCO}>{rede}</a>)}
    </div>
    <button type="button" onClick={()=>fechar(true)} className={'mt-1 min-h-[44px] w-full rounded-xl text-xs text-gray-400 underline underline-offset-4 hover:text-white '+FOCO}>Não mostrar mais</button>
   </div>}
  </aside>
 </div>;
}
