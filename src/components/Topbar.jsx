import { BTN_PRIMARIO, CORPO, FOCO, TITULO, asset } from './estilo'

export default function Topbar({ usuario, onMenu, onInicio, onEntrar, onPersonagens, onTutorial }) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 flex h-[60px] items-center justify-between gap-2 border-b border-[#27272a] bg-[#0b0b0c] px-3 text-[#f2efe9] sm:gap-3 sm:px-5 ${CORPO}`}
    >
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Abrir menu"
          className={`flex h-10 w-10 shrink-0 cursor-pointer flex-col items-center justify-center gap-[5px] border border-[#27272a] hover:border-[#f2efe9] ${FOCO}`}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className="block h-0.5 w-[18px] bg-[#f2efe9]" />
          ))}
        </button>

        <button type="button" onClick={onInicio} className={`flex min-w-0 cursor-pointer items-center gap-2 sm:gap-2.5 ${FOCO}`}>
          <img
            src={asset('logo.png')}
            alt=""
            className="h-[34px] w-[34px] shrink-0 rounded-full border border-[#27272a] object-cover"
          />
          <span className={`whitespace-nowrap text-[20px] font-extrabold leading-none tracking-[0.04em] sm:text-[22px] ${TITULO}`}>
            <span className="sm:hidden">F&amp;M</span>
            <span className="hidden sm:inline">F&amp;M: Feiticeiros</span>
          </span>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <span className="hidden max-w-[180px] truncate text-[13px] text-[#9b968e] sm:inline">
          {usuario ? usuario.displayName || usuario.email : 'Visitante'}
        </span>
        <button
          type="button"
          data-tour="tutorial"
          onClick={onTutorial}
          aria-label="Rever tutorial"
          title="Rever tutorial"
          className={`flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#27272a] text-[15px] text-[#9b968e] hover:border-[#f2efe9] hover:text-[#f2efe9] ${FOCO}`}
        >
          ?
        </button>
        <button
          data-tour="fichas-botao"
          type="button"
          onClick={usuario ? onPersonagens : onEntrar}
          className={`h-[34px] !px-3 !text-[13px] ${BTN_PRIMARIO}`}
        >
          {usuario ? 'Personagens' : (
            <>
              <span className="sm:hidden">Entrar</span>
              <span className="hidden sm:inline">Entrar com Google</span>
            </>
          )}
        </button>
      </div>
    </header>
  )
}
