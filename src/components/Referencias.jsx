import { DISCORD_FM, DISCORD_ONIGIRI, LIVROS } from '../data/links'
import { BTN, BTN_PRIMARIO, CORPO, TITULO, asset } from './estilo'

const ITENS = [
  ...LIVROS.map((livro) => ({ ...livro, marca: livro.versao, acao: 'Abrir no Drive', principal: true })),
  {
    marca: 'DC',
    tipo: 'Nosso servidor',
    titulo: 'Comunidade F&M Brasil',
    desc: 'Atualizações do site, relatos de bug, mesas abertas e troca de fichas entre os jogadores.',
    url: DISCORD_FM,
    acao: 'Entrar no Discord',
  },
  {
    marca: 'DC',
    tipo: 'Criadores',
    titulo: 'Projeto Onigiri',
    desc: 'Servidor oficial dos criadores do sistema Feiticeiros & Maldições, com erratas, novidades e material da comunidade.',
    url: DISCORD_ONIGIRI,
    acao: 'Discord oficial',
  },
]

export default function Referencias() {
  return (
    <div className={`min-h-[calc(100vh-60px)] bg-[#0b0b0c] text-[#f2efe9] ${CORPO}`}>
      <div className="mx-auto max-w-[1120px] px-5 pb-20 pt-10 sm:px-6">
        <header className="mb-6 border-b border-[#27272a] pb-5">
          <h1 className={`text-[clamp(2.4rem,5vw,3.6rem)] font-extrabold leading-[0.95] ${TITULO}`}>Referências</h1>
          <p className="mt-1.5 text-sm text-[#9b968e]">Livros no Google Drive e servidores do sistema. Tudo abre em nova aba.</p>
        </header>

        <div className="grid items-start gap-10 min-[821px]:grid-cols-[1fr_270px]">
          <ul data-tour="referencias" className="border-t border-[#27272a]">
            {ITENS.map((item) => (
              <li
                key={item.url}
                className="!mt-0 grid !max-w-none gap-3 border-b border-[#27272a] py-[26px] sm:grid-cols-[96px_1fr_auto] sm:items-center sm:gap-5"
              >
                <div>
                  <span className={`block text-[30px] font-extrabold leading-none text-[#b91c1c] ${TITULO} !normal-case`}>
                    {item.marca}
                  </span>
                  <span className="mt-1 block text-[11px] font-semibold text-[#9b968e]">{item.tipo}</span>
                </div>
                <div>
                  <h2 className={`text-[28px] font-bold leading-none ${TITULO}`}>{item.titulo}</h2>
                  <p className="mt-1.5 max-w-[520px] text-sm text-[#9b968e]">{item.desc}</p>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`h-10 justify-self-start ${item.principal ? BTN_PRIMARIO : BTN}`}
                >
                  {item.acao}
                </a>
              </li>
            ))}
          </ul>

          <img
            src={asset('personagens/yuta.png')}
            alt="Yuta Okkotsu cercado de talismãs"
            className="hidden h-[480px] w-full border border-[#27272a] object-cover object-[center_60%] brightness-[0.84] contrast-[1.06] min-[821px]:block"
          />
        </div>
      </div>
    </div>
  )
}
