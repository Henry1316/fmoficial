import React, { useEffect, useRef, useState } from 'react';
import { DISCORD_FM } from '../data/links.js';

const TITULO = "font-['Barlow_Condensed',sans-serif] uppercase tracking-wide";
const FOCO = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#b91c1c]';
const ABAS = [['privacidade', 'Política de Privacidade'], ['termos', 'Termos de Uso']];

const H = ({ children }) => <h3 className={`${TITULO} pt-3 text-lg font-bold text-[#f2efe9]`}>{children}</h3>;
const Discord = () => (
  <a href={DISCORD_FM} target="_blank" rel="noopener noreferrer"
    className={`text-[#f2efe9] underline decoration-[#b91c1c] decoration-2 underline-offset-4 ${FOCO}`}>
    Discord oficial do projeto
  </a>
);

const Privacidade = () => <>
  <p>Última atualização: 24 de dezembro de 2026<br />Site: https://fmoficial.vercel.app</p>
  <p>F&amp;M: Feiticeiros é uma ferramenta web gratuita e sem fins lucrativos, criada por fãs para gerenciar fichas e campanhas do RPG de mesa Feiticeiros &amp; Maldições.</p>
  <H>Dados coletados</H>
  <ul className="list-disc space-y-1 pl-5">
    <li>No login com Google (Firebase Authentication): nome de exibição, e-mail, foto de perfil (se disponível) e UID.</li>
    <li>No Cloud Firestore: fichas, anotações, itens e campanhas salvas na nuvem.</li>
    <li>No modo visitante, sem conta: os dados ficam apenas no localStorage do seu navegador.</li>
  </ul>
  <H>Uso dos dados</H>
  <p>Permitir login e sincronização entre dispositivos, vincular jogadores e mestres por código de campanha e salvar preferências simples. Não vendemos, alugamos nem compartilhamos dados pessoais para fins comerciais ou publicidade.</p>
  <H>Armazenamento</H>
  <p>Usamos a infraestrutura Google Firebase e a hospedagem Vercel, cada uma sob suas próprias políticas de segurança e privacidade.</p>
  <H>Seus direitos (LGPD, Lei 13.709/2018)</H>
  <p>Você pode consultar, corrigir ou excluir seus dados, excluindo fichas no painel da conta ou solicitando a remoção completa pelo <Discord />.</p>
</>;

const Termos = () => <>
  <p>Última atualização: 24 de dezembro de 2026</p>
  <H>Natureza e direitos autorais</H>
  <p>Projeto independente, gratuito e feito por fãs, sem afiliação, patrocínio ou vínculo comercial com Jujutsu Kaisen ou com os detentores da marca. O sistema Feiticeiros &amp; Maldições pertence aos seus criadores (Projeto Onigiri). Detentores de direitos podem solicitar remoção ou ajuste pelo <Discord />.</p>
  <H>Uso do serviço</H>
  <p>Você é responsável pelo conteúdo que cadastrar: não é permitido material ilegal, ofensivo ou que viole direitos. É proibido tentar burlar a segurança, acessar dados de outros usuários ou sobrecarregar intencionalmente os serviços.</p>
  <H>Disponibilidade e responsabilidade</H>
  <p>O serviço é gratuito e fornecido no estado em que se encontra, sem garantia de funcionamento ininterrupto ou livre de erros. Recomendamos manter anotações próprias. Não nos responsabilizamos por eventuais perdas de dados ou indisponibilidades.</p>
  <H>Alterações</H>
  <p>Estes documentos podem ser atualizados, com a nova data indicada no topo.</p>
</>;

export default function LegalModal({ aberto, abaInicial = 'privacidade', onFechar }) {
  const [aba, setAba] = useState(abaInicial);
  const caixa = useRef(null);
  const corpo = useRef(null);
  const fechar = useRef(onFechar);
  const apertouFora = useRef(false);
  fechar.current = onFechar;

  useEffect(() => { if (aberto) setAba(abaInicial); }, [aberto, abaInicial]);
  useEffect(() => { if (corpo.current) corpo.current.scrollTop = 0; }, [aba]);

  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    caixa.current?.focus();
    const tecla = (e) => {
      if (e.key === 'Escape') return fechar.current();
      if (e.key !== 'Tab' || !caixa.current) return;
      const itens = caixa.current.querySelectorAll('button, a[href], [tabindex="0"]');
      const primeiro = itens[0], ultimo = itens[itens.length - 1];
      const foco = document.activeElement;
      if (e.shiftKey && (foco === primeiro || foco === caixa.current)) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && foco === ultimo) { e.preventDefault(); primeiro.focus(); }
    };
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('keydown', tecla);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, [aberto]);

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 sm:p-6"
      onMouseDown={(e) => { apertouFora.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (apertouFora.current && e.target === e.currentTarget) onFechar(); }}>
      <div ref={caixa} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Informações legais"
        className="flex h-[85dvh] max-h-[640px] w-full max-w-2xl flex-col rounded-[2px] border border-[#27272a] bg-[#121214] text-[#f2efe9] outline-none">
        <div className="flex items-stretch border-b border-[#27272a]">
          <div role="tablist" className="grid flex-1 grid-cols-2">
            {ABAS.map(([id, nome]) => (
              <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => setAba(id)}
                className={`${TITULO} ${FOCO} min-h-[52px] border-b-2 px-2 text-sm font-bold leading-tight sm:text-lg ${aba === id ? 'border-[#b91c1c] text-[#f2efe9]' : 'border-transparent text-[#9b968e] hover:text-[#f2efe9]'}`}>
                {nome}
              </button>
            ))}
          </div>
          <button type="button" onClick={onFechar} aria-label="Fechar"
            className={`${FOCO} w-12 shrink-0 border-l border-[#27272a] text-[#9b968e] hover:text-[#f2efe9]`}>✕</button>
        </div>
        <div ref={corpo} role="tabpanel" tabIndex={0}
          className={`${FOCO} flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 font-['IBM_Plex_Sans',sans-serif] text-sm leading-relaxed text-[#9b968e] sm:p-6`}>
          {aba === 'termos' ? <Termos /> : <Privacidade />}
        </div>
      </div>
    </div>
  );
}
