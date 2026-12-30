import React,{useState,useEffect} from 'react';

export const CHAVE_TOUR='fm_kogane_tour_v1';
const CHAVE_PASSO='fm_kogane_tour_step';
const ler=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
export const tourPendente=()=>ler(CHAVE_TOUR)!=='done';
export const reiniciarTour=()=>{try{localStorage.removeItem(CHAVE_PASSO)}catch(e){}};

// alvos: valores de data-tour, em ordem de preferência. Vale o primeiro visível.
const PASSOS=[
 {id:'ola',alvos:[],titulo:'Boas-vindas, jogador',texto:'Sou Kogane. Vou guiar você até uma ficha de nível 1 completa e ensinar a criar e entrar em campanhas. Use “Minimizar” para preencher com calma.'},
 {id:'fichas',alvos:['fichas','fichas-botao'],titulo:'Criar, trocar e excluir',texto:'Em Personagens, “Novo personagem” cria e o botão do cartão abre a ficha. Com login, exclua em “Conta, nuvem e campanha” pelo 🗑. Atenção: apaga a ficha e não dá para desfazer. Sem login há uma ficha só, e “Limpar”, dentro dela, apaga tudo.'},
 {id:'base',alvos:['wizard','base'],titulo:'Base do nível 1',texto:'A criação tem 4 passos: Atributos, Origem, Especialização e Identidade (nome, nível 1). Finalize em “Criar personagem”. Depois, ajuste em Ficha > Resumo.'},
 {id:'tecnica',alvos:['tecnica','abas'],titulo:'Técnica e feitiços',texto:'Na aba Feitiços, preencha “Nome da técnica”. Na Biblioteca, toque em + para adicionar um feitiço a Meus Feitiços, ou use “Criar Feitiço”.'},
 {id:'itens',alvos:['inventario','recursos','abas'],titulo:'Itens e combate',texto:'Em Personagem > Inventário, abra o Catálogo e toque em +, ou use “Adicionar item”. Ataques ficam em Combate. PV e PE (ou Estamina) ficam na barra de recursos.'},
 {id:'nivel',alvos:['subir','abas'],titulo:'Subindo de nível',texto:'Toque em “▲ Subir de nível”, faça as escolhas e “Confirmar nível”. PV e PE (ou Estamina) máximos sobem sozinhos. Feitiços novos você adiciona na aba Feitiços.'},
 {id:'entrar',alvos:['conta','fichas-botao'],titulo:'Entrar em uma campanha',texto:'Faça login. Abra o link do Mestre (?camp=CÓDIGO) e confirme, ou toque em “Conta, nuvem e campanha”, digite em “Código do mestre” e toque em “Entrar”.'},
 {id:'criar',alvos:['nova-campanha'],titulo:'Criar campanha (Mestre)',texto:'No menu ☰, abra Campanhas. Toque em “+ Nova campanha”, dê um nome e “Criar”. Na mesa da campanha, use “Copiar link” ou “Copiar código” e envie aos jogadores.'},
 {id:'referencias',alvos:['referencias'],titulo:'Referências e livros',texto:'No menu ☰, abra Referências. O Livro de Regras (v2.5.2) traz criação de personagem, técnicas e combate. A Enciclopédia Amaldiçoada (v0.9) traz técnicas extras, ferramentas e invocações. “Abrir no Drive” abre o livro. Lá também estão os Discords da comunidade e do Projeto Onigiri.'},
 {id:'fim',alvos:['tutorial'],titulo:'Checklist final',texto:'✓ Ficha nv 1 com técnica, feitiços e itens.\n✓ Criar e entrar em campanhas.\nPara rever este guia, toque em “Kogane, vem aqui de novo”, no canto inferior esquerdo.'}
];
const FOCO='focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]';
const acharAlvo=alvos=>{
 for(const a of alvos)for(const el of document.querySelectorAll('[data-tour="'+a+'"]')){
  const r=el.getBoundingClientRect();
  if(r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden')return el;
 }
 return null;
};

export default function KoganeTour({onPasso,onFechar}){
 const [i,setI]=useState(()=>{const n=Number(ler(CHAVE_PASSO));return Number.isInteger(n)&&n>=0&&n<PASSOS.length?n:0});
 const [mini,setMini]=useState(false);
 const [caixa,setCaixa]=useState(null);
 const [semFoto,setSemFoto]=useState(false);
 const passo=PASSOS[i],ultimo=i===PASSOS.length-1,conta=(i+1)+'/'+PASSOS.length;

 const fechar=()=>{try{localStorage.setItem(CHAVE_TOUR,'done');localStorage.removeItem(CHAVE_PASSO)}catch(e){}onFechar()};

 useEffect(()=>{try{localStorage.setItem(CHAVE_PASSO,String(i))}catch(e){}onPasso?.(passo.id)},[i]);

 // Acompanha o alvo (troca de tela, rolagem, giro). Só rola a página uma vez por passo.
 useEffect(()=>{
  setCaixa(null);
  if(mini)return;
  let rolou=0;
  const medir=()=>{
   const el=acharAlvo(passo.alvos);
   if(!el){setCaixa(null);return}
   let r=el.getBoundingClientRect();
   if(rolou<3){rolou++;// Desconta a barra fixa da ficha (recursos e abas), que cobre o alto da tela.
    const fixa=document.querySelector('[data-tour="abas"]')?.closest('.sticky');
    const folga=fixa&&!fixa.contains(el)?fixa.offsetHeight+68:76;
    if(!fixa?.contains(el)&&(r.top<folga||r.top>window.innerHeight*.45)){window.scrollBy(0,r.top-folga);r=el.getBoundingClientRect()}}
   if(r.bottom<0||r.top>window.innerHeight){setCaixa(null);return}
   const n={top:r.top-4,left:r.left-4,width:r.width+8,height:r.height+8};
   setCaixa(c=>c&&c.top===n.top&&c.left===n.left&&c.width===n.width&&c.height===n.height?c:n);
  };
  const t=setTimeout(medir,80),iv=setInterval(medir,300);
  window.addEventListener('resize',medir);window.addEventListener('scroll',medir,true);
  return ()=>{clearTimeout(t);clearInterval(iv);window.removeEventListener('resize',medir);window.removeEventListener('scroll',medir,true)};
 },[i,mini]);

 const avatar=tam=>semFoto
  ?<span aria-hidden="true" className={tam+' flex shrink-0 items-center justify-center rounded-full bg-[#d4a72c] text-lg font-bold text-[#171a21]'}>K</span>
  :<img src="/kogane.png" alt="" onError={()=>setSemFoto(true)} className={tam+' shrink-0 rounded-full object-cover'}/>;

 if(mini)return <button type="button" onClick={()=>setMini(false)} aria-label={'Reabrir tutorial, passo '+conta} className={'fixed right-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] z-[45] flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#6366f1] bg-[#171a21] shadow-xl shadow-black/60 '+FOCO}>
  {avatar('h-11 w-11')}<span className="absolute -top-1 -right-1 rounded-full bg-[#6366f1] px-1.5 text-[11px] font-semibold tabular-nums text-white">{conta}</span></button>;

 // O card fica no rodapé; sobe para o topo quando taparia um alvo que está embaixo.
 const noTopo=!!caixa&&caixa.top>window.innerHeight*.5;
 const sec='min-h-[40px] rounded-xl px-2 text-xs text-gray-400 hover:text-white '+FOCO;
 // Sem camada de bloqueio e abaixo dos modais do site (z-50): tudo continua clicável.
 return <>
  {caixa&&<div aria-hidden="true" className="pointer-events-none fixed z-[44] rounded-xl" style={{...caixa,boxShadow:'0 0 0 2px #6366f1,0 0 18px 4px rgba(99,102,241,.45),0 0 0 9999px rgba(0,0,0,.3)'}}/>}
  <div role="dialog" aria-labelledby="kogane-titulo" onKeyDown={e=>{if(e.key==='Escape')setMini(true)}}
   className={'fixed inset-x-0 z-[45] max-h-[48dvh] overflow-y-auto border border-[#262b36] bg-[#171a21] p-3 text-left text-gray-100 shadow-2xl shadow-black/60 sm:left-auto sm:right-4 sm:w-[360px] sm:max-h-[calc(100dvh-90px)] sm:rounded-2xl '+(noTopo?'top-[60px] rounded-b-2xl sm:top-[72px]':'bottom-0 rounded-t-2xl pb-[calc(.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-4')}>
   <div className="flex items-center gap-2">
    {avatar('h-10 w-10')}
    <div className="min-w-0 flex-1"><p className="text-xs text-gray-400">Kogane</p><h2 id="kogane-titulo" className="text-sm font-semibold">{passo.titulo}</h2></div>
    <span className="text-xs tabular-nums text-gray-400">{conta}</span>
   </div>
   <p aria-live="polite" className="mt-2 whitespace-pre-line text-sm leading-snug text-gray-300">{passo.texto}</p>
   <div className="mt-2 flex items-center gap-1">
    <button type="button" onClick={fechar} className={sec}>Pular</button>
    <button type="button" onClick={()=>setMini(true)} className={sec}>Minimizar</button>
    <button type="button" disabled={i===0} onClick={()=>setI(i-1)} className={'ml-auto min-h-[40px] rounded-xl border border-[#262b36] px-3 text-sm disabled:opacity-40 '+FOCO}>Voltar</button>
    <button type="button" onClick={()=>ultimo?fechar():setI(i+1)} className={'min-h-[40px] rounded-xl bg-[#6366f1] px-3 text-sm font-semibold text-white '+FOCO}>{ultimo?'Concluir':'Próximo'}</button>
   </div>
  </div>
 </>;
}
