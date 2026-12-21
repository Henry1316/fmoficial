import { useEffect, useRef } from 'react'
import { DISCORD_FM } from '../data/links'
import { BTN, CORPO, FOCO, TITULO, asset } from './estilo'
import useD20 from './useD20'

const ITENS = [
  { id: 'inicio', nome: 'Início' },
  { id: 'personagens', nome: 'Personagens' },
  { id: 'campanhas', nome: 'Campanhas' },
  { id: 'referencias', nome: 'Referências' },
]

export default function MenuDrawer({ aberto, tela, usuario, onFechar, onNavegar, onSair }) {
  const { rolar, aviso } = useD20()
  const fecharRef = useRef(null)
  const onFecharRef = useRef(onFechar)
  onFecharRef.current = onFechar

  useEffect(() => {
    if (!aberto) return undefined
    const focoAnterior = document.activeElement
    const frame = requestAnimationFrame(() => fecharRef.current?.focus())
    const tecla = (e) => e.key === 'Escape' && onFecharRef.current()
    document.addEventListener('keydown', tecla)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', tecla)
      focoAnterior?.focus?.()
    }
  }, [aberto])

  return (
    <>
      <div
        onClick={onFechar}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-black/70 transition-opacity duration-200 motion-reduce:transition-none ${aberto ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />

      <aside
        aria-label="Menu principal"
        className={`fixed inset-y-0 left-0 z-[60] flex w-[280px] max-w-[85vw] flex-col overflow-y-auto border-r border-[#27272a] bg-[#0b0b0c] text-[#f2efe9] transition-all duration-200 motion-reduce:transition-none ${CORPO} ${aberto ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}
      >
        <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-[#27272a] px-5">
          <span className={`text-[22px] font-extrabold tracking-[0.04em] ${TITULO}`}>F&amp;M Brasil</span>
          <button
            ref={fecharRef}
            type="button"
            onClick={onFechar}
            aria-label="Fechar menu"
            className={`flex h-8 w-8 cursor-pointer items-center justify-center border border-[#27272a] text-lg leading-none hover:border-[#f2efe9] ${FOCO}`}
          >
            ×
          </button>
        </div>

        <nav className="flex flex-1 flex-col py-3">
          {ITENS.map((item) => {
            const ativo = tela === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-current={ativo ? 'page' : undefined}
                onClick={() => {
                  onNavegar(item.id)
                  onFechar()
                }}
                className={`cursor-pointer border-l-[3px] px-5 py-3.5 text-left text-[22px] font-bold tracking-[0.03em] hover:bg-[#121214] hover:text-[#f2efe9] ${TITULO} ${FOCO} ${ativo ? 'border-l-[#b91c1c] bg-[#121214] text-[#f2efe9]' : 'border-l-transparent text-[#9b968e]'}`}
              >
                {item.nome}
              </button>
            )
          })}
        </nav>

        <div className="flex flex-col gap-2.5 border-t border-[#27272a] px-5 pb-[18px] pt-4">
          <button
            type="button"
            onClick={() => {
              rolar()
              onFechar()
            }}
            className={`h-10 bg-[#121214] ${BTN}`}
          >
            <img src={asset('d20.png')} alt="" className="h-[22px] w-[22px] rounded object-cover" />
            Rolar d20
          </button>
          <a href={DISCORD_FM} target="_blank" rel="noopener noreferrer" className={`h-10 ${BTN}`}>
            Discord da Comunidade
          </a>
          {usuario && (
            <button
              type="button"
              onClick={() => {
                onSair()
                onFechar()
              }}
              className={`h-[34px] ${BTN}`}
            >
              Sair da conta
            </button>
          )}
        </div>
      </aside>

      {aviso}
    </>
  )
}
