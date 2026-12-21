import { DISCORD_FM } from '../data/links'
import { BTN, BTN_PRIMARIO, CORPO, FOCO, TITULO, asset } from './estilo'
import useD20 from './useD20'

const BLOCOS = [
  {
    id: 'campanhas',
    titulo: 'Campanhas',
    desc: 'Código da sala, iniciativa e acompanhamento das fichas da mesa.',
    img: 'personagens/gojo-sukuna.jpg',
    corte: 'object-[center_14%] brightness-[0.55] contrast-[1.1]',
  },
  {
    id: 'personagens',
    titulo: 'Personagens',
    desc: 'PV, PE, estamina, técnicas e bônus calculados na hora.',
    img: 'personagens/yuji.png',
    corte: 'object-[center_14%] brightness-[0.55] contrast-[1.1]',
  },
  {
    id: 'referencias',
    titulo: 'Referências',
    desc: 'Livro de Regras v2.5.2 e Enciclopédia Amaldiçoada v0.9.',
    img: 'personagens/yuta.png',
    corte: 'object-[center_60%] brightness-[0.6] contrast-[1.1]',
  },
]

export default function Inicio({ usuario, onEntrar, onContinuar, onNavegar }) {
  const { valor, rolar, aviso } = useD20()

  return (
    <div className={`bg-[#0b0b0c] text-[#f2efe9] ${CORPO}`}>
      <section className="relative flex min-h-[calc(100vh-60px)] items-center overflow-hidden border-b border-[#27272a] px-5 py-10 sm:items-end sm:px-6 sm:pb-16 sm:pt-12">
        <img
          src={asset('santuario.jpg')}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[center_22%] brightness-75 contrast-[1.08]"
        />
        <div className="absolute inset-0 bg-[#0b0b0c]/50 sm:hidden" />
        {/* Escurece a esquerda (no celular, a base) para o texto ficar legível */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0.55)_0%,#0b0b0c_85%)] sm:bg-[linear-gradient(90deg,#0b0b0c_0%,rgba(11,11,12,0.88)_42%,rgba(11,11,12,0.2)_100%)]" />

        <div className="relative mx-auto w-full max-w-[1120px]">
          <div className="flex flex-col gap-6">
            <p className="self-start border-l-[3px] border-[#b91c1c] pl-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#b91c1c]">
              Feiticeiros &amp; Maldições v2.5.2
            </p>
            <h1 className={`text-[clamp(3.4rem,9vw,6.8rem)] font-extrabold leading-[0.9] ${TITULO}`}>
              F&amp;M:
              <br />
              Feiticeiros
            </h1>
            <p className="max-w-[540px] text-base leading-relaxed">
              Fichas com cálculo automático de PV, PE, estamina e bônus de treinamento, mesas no Modo Mestre e os livros
              oficiais do sistema no Drive.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={usuario ? () => onNavegar('personagens') : onEntrar}
                className={`h-[46px] !px-6 ${BTN_PRIMARIO}`}
              >
                {usuario ? 'Abrir personagens' : 'Entrar com Google'}
              </button>
              <a href={DISCORD_FM} target="_blank" rel="noopener noreferrer" className={`h-[46px] !px-6 ${BTN}`}>
                Entrar no Discord
              </a>
              {!usuario && (
                <button
                  type="button"
                  onClick={onContinuar}
                  className={`ml-1 cursor-pointer border-b border-[#27272a] py-1 text-sm text-[#9b968e] hover:border-[#f2efe9] hover:text-[#f2efe9] ${FOCO}`}
                >
                  Continuar sem conta
                </button>
              )}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#f2efe9]/20 pt-4 text-[13px] text-[#9b968e]">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li className="!mt-0"><strong className="font-semibold text-[#f2efe9]">Nuvem</strong> sincronizada com Google</li>
              <li className="!mt-0"><strong className="font-semibold text-[#f2efe9]">Cálculo puro</strong> sem alterar valores base</li>
              <li className="!mt-0"><strong className="font-semibold text-[#f2efe9]">Sistema</strong> Livro v2.5.2 + Enciclopédia v0.9</li>
            </ul>
            <button type="button" onClick={rolar} className={`h-[34px] bg-[#121214] !px-2.5 tabular-nums ${BTN}`}>
              <img src={asset('d20.png')} alt="" className="h-[22px] w-[22px] rounded object-cover" />
              {valor ? `Resultado: ${valor}` : 'Testar d20'}
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pb-20 pt-14 sm:px-6">
        <h2 className={`border-b border-[#27272a] pb-3.5 text-[32px] font-extrabold leading-none ${TITULO}`}>Na mesa</h2>
        <div className="grid grid-cols-1 border-b border-l border-[#27272a] min-[821px]:grid-cols-[1.35fr_1fr_1fr]">
          {BLOCOS.map((bloco) => (
            <button
              key={bloco.id}
              type="button"
              onClick={() => onNavegar(bloco.id)}
              className="group relative h-[210px] cursor-pointer overflow-hidden border-r border-t border-[#27272a] bg-[#121214] text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f2efe9] min-[821px]:h-[290px] min-[821px]:border-t-0"
            >
              <img
                src={asset(bloco.img)}
                alt=""
                className={`absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none ${bloco.corte}`}
              />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0.1)_0%,rgba(11,11,12,0.92)_95%)]" />
              <span className="absolute inset-x-5 bottom-[18px] block">
                <span className={`block text-[32px] font-extrabold leading-[0.95] ${TITULO}`}>{bloco.titulo}</span>
                <span className="mt-1.5 block text-[13px] leading-snug text-[#9b968e]">{bloco.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {aviso}
    </div>
  )
}
