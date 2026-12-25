import React,{useEffect,useRef,useState} from 'react';
import {DISCORD_FM,DISCORD_ONIGIRI} from '../data/links.js';

const FOCO='focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c]';
const LINK='inline-flex items-center min-h-[40px] px-3 rounded-[2px] border border-[#27272a] text-[#f2efe9] hover:border-[#b91c1c] transition-colors '+FOCO;

const Externo=({href,children,destaque})=><a href={href} target="_blank" rel="noopener noreferrer" className={LINK+(destaque?' bg-[#b91c1c] !border-[#b91c1c] hover:bg-[#991b1b] hover:!border-[#991b1b]':'')}>{children}</a>;

const PASSOS=[
  ['Entre na sua conta','Use “Entrar com Google” ou continue sem conta.'],
  ['Crie sua ficha','Abra Personagens e comece um personagem novo.'],
  ['Acompanhe os bônus','Eles são somados automaticamente, sem alterar os valores base.'],
  ['Jogue em campanha','Em Campanhas, entre em uma mesa ou mestre a sua usando o código da sala.'],
  ['Consulte os livros','Em Referências estão os PDFs no Google Drive.'],
];

const DUVIDAS=[
  ['Minhas fichas ficam salvas onde?',
    <p>Com a conta conectada, na nuvem (Firestore). Sem conta, apenas neste navegador (localStorage). O retrato fica salvo só neste navegador.</p>],
  ['Como entro na mesa do meu Mestre?',
    <p>Peça o código da sala, abra Campanhas e digite o código. Sua ficha é vinculada automaticamente, sem precisar mandar arquivo JSON.</p>],
  ['Onde encontrar mestres e jogadores?',
    <>
      <p>Para achar mesas abertas, recrutar jogadores ou divulgar sua campanha, entre no nosso Discord ou no servidor do Projeto Onigiri, os criadores do sistema.</p>
      <div className="flex flex-wrap gap-2 mt-3">
        <Externo href={DISCORD_FM}>Discord da Comunidade</Externo>
        <Externo href={DISCORD_ONIGIRI}>Discord do Projeto Onigiri</Externo>
      </div>
    </>],
  ['Como funcionam os bônus automáticos?',
    <p>Treinamentos, aliados, anatomia, itens equipados e bônus extras entram no cálculo final sem alterar os valores base da ficha.</p>],
  ['Onde acho o Livro de Regras e a Enciclopédia?',
    <p>No menu dos três risquinhos, em Referências, com links diretos para o Google Drive.</p>],
  ['Encontrei um bug ou quero dar uma sugestão',
    <>
      <p>Conte para a gente no Discord da Comunidade.</p>
      <div className="mt-3"><Externo href={DISCORD_FM} destaque>Abrir o Discord</Externo></div>
    </>],
];

const ABAS=[['tutorial','Tutorial'],['duvidas','Dúvidas']];

export default function AjudaModal({oculto=false}){
  const [aberto,setAberto]=useState(false);
  const [aba,setAba]=useState('tutorial');
  const [item,setItem]=useState(null);
  const botao=useRef(null),painel=useRef(null),fechar=useRef(null);

  useEffect(()=>{
    if(!aberto)return;
    const gatilho=botao.current,overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    fechar.current?.focus();
    const tecla=e=>{
      if(e.key==='Escape'){setAberto(false);return}
      if(e.key!=='Tab'||!painel.current)return;
      const alvos=painel.current.querySelectorAll('button,a[href]');
      const primeiro=alvos[0],ultimo=alvos[alvos.length-1];
      const fora=!painel.current.contains(document.activeElement);
      if(e.shiftKey&&(fora||document.activeElement===primeiro)){e.preventDefault();ultimo.focus()}
      else if(!e.shiftKey&&(fora||document.activeElement===ultimo)){e.preventDefault();primeiro.focus()}
    };
    document.addEventListener('keydown',tecla);
    return ()=>{
      document.removeEventListener('keydown',tecla);
      document.body.style.overflow=overflow;
      gatilho?.focus();
    };
  },[aberto]);

  return <>
    {!oculto&&<button ref={botao} type="button" onClick={()=>setAberto(true)} aria-label="Dúvidas e ajuda" aria-haspopup="dialog" aria-expanded={aberto} title="Dúvidas e ajuda"
      className={'fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40 w-10 h-10 flex items-center justify-center rounded-[2px] bg-[#121214] border border-[#27272a] text-[#f2efe9] font-display text-xl font-bold hover:bg-[#b91c1c] hover:border-[#b91c1c] transition-colors '+FOCO}>?</button>}

    {aberto&&<div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 p-3 sm:p-4" onMouseDown={e=>{if(e.target===e.currentTarget)setAberto(false)}}>
      <div ref={painel} role="dialog" aria-modal="true" aria-labelledby="ajuda-titulo" className="w-full max-w-lg max-h-[85dvh] flex flex-col rounded-[2px] bg-[#121214] border border-[#27272a] text-[#f2efe9] text-left">
        <div className="flex items-center justify-between gap-3 pl-4 pr-2 py-2 border-b border-[#27272a]">
          <h2 id="ajuda-titulo" className="font-display uppercase text-2xl font-bold tracking-wide">Ajuda</h2>
          <button ref={fechar} type="button" onClick={()=>setAberto(false)} aria-label="Fechar" className={'w-10 h-10 rounded-[2px] text-[#9b968e] hover:text-[#f2efe9] transition-colors '+FOCO}>✕</button>
        </div>

        <div className="grid grid-cols-2 border-b border-[#27272a]">
          {ABAS.map(([k,nome])=><button key={k} type="button" onClick={()=>setAba(k)} aria-pressed={aba===k}
            className={'min-h-[44px] font-display uppercase text-lg font-semibold tracking-wide border-b-2 transition-colors '+FOCO+' '+(aba===k?'border-[#b91c1c] text-[#f2efe9]':'border-transparent text-[#9b968e] hover:text-[#f2efe9]')}>{nome}</button>)}
        </div>

        <div key={aba} className="overflow-y-auto overscroll-contain px-4 pb-4 text-sm leading-relaxed">
          {aba==='tutorial'
            ?<>
              <h3 className="font-display uppercase text-lg font-semibold tracking-wide pt-4">Como começar</h3>
              <ol className="mt-1">
                {PASSOS.map(([titulo,texto],i)=><li key={titulo} className="flex gap-3 py-3 border-b border-[#27272a] last:border-b-0">
                  <span aria-hidden="true" className="font-display text-xl font-bold leading-none text-[#b91c1c] w-4 shrink-0">{i+1}</span>
                  <div><p className="font-semibold">{titulo}</p><p className="text-[#9b968e]">{texto}</p></div>
                </li>)}
              </ol>
            </>
            :<>
              <h3 className="sr-only">Dúvidas frequentes</h3>
              {DUVIDAS.map(([pergunta,resposta],i)=>{const ativo=item===i;return <div key={pergunta} className="border-b border-[#27272a] last:border-b-0">
                <button type="button" onClick={()=>setItem(ativo?null:i)} aria-expanded={ativo} aria-controls={'ajuda-r'+i} className={'w-full min-h-[48px] py-3 flex items-center justify-between gap-3 text-left font-semibold '+FOCO}>
                  <span>{pergunta}</span>
                  <span aria-hidden="true" className="text-lg text-[#9b968e] shrink-0">{ativo?'−':'+'}</span>
                </button>
                <div id={'ajuda-r'+i} hidden={!ativo} className="pb-3 text-[#9b968e]">{resposta}</div>
              </div>})}
            </>}
        </div>
      </div>
    </div>}
  </>;
}
