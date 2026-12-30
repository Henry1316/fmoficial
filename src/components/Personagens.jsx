import { useState } from 'react'
import { fbMsg } from '../lib/firebase.js'
import { UI } from './UI.jsx'
import { BTN, BTN_PRIMARIO, CORPO, TITULO } from './estilo'

const iniciais = (nome) =>
  (nome || '').trim().split(/\s+/).slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || 'FM'

function Cartao({ p, acao, onAcao, ocupado }) {
  return (
    <article className="flex min-h-[122px] items-stretch border-b border-r border-[#27272a] hover:bg-[#121214]">
      <div className="relative flex w-24 shrink-0 items-center justify-center overflow-hidden border-r border-[#27272a] bg-[#121214]">
        {p.retrato ? (
          <img src={p.retrato} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
        ) : (
          <span className={`text-[34px] font-extrabold ${TITULO}`}>{iniciais(p.nome)}</span>
        )}
        <span className="absolute bottom-0 left-0 border-r border-t border-[#27272a] bg-[#0b0b0c] px-1.5 py-0.5 text-[11px] font-semibold text-[#f2efe9]">
          Nv {p.nivel}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 px-4 py-3.5">
        <div>
          <h2 className={`!block truncate !text-[25px] !font-bold leading-none ${TITULO}`}>{p.nome || 'Sem nome'}</h2>
          <p className="mt-1 text-[13px] text-[#9b968e]">{[p.esp, p.origem, p.nota].filter(Boolean).join(', ') || 'Criação não concluída'}</p>
        </div>
        <div className="flex items-end justify-between gap-2">
          <span className="text-xs tabular-nums text-[#9b968e]">
            {p.pv && (
              <>
                PV <strong className="text-[#f2efe9]">{p.pv}</strong>{' '}
                <span className="ml-2">{p.recurso[0]} <strong className="text-[#f2efe9]">{p.recurso[1]}</strong></span>
              </>
            )}
          </span>
          <button type="button" disabled={ocupado} onClick={onAcao} className={`h-[34px] !px-3 !text-[13px] disabled:opacity-50 ${BTN_PRIMARIO}`}>
            {acao}
          </button>
        </div>
      </div>
    </article>
  )
}

export default function Personagens({ usuario, nuvem, ativa, onAcessar, onNovo, onConta }) {
  const [busca, setBusca] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const carregando = !!usuario && nuvem.status === 'carregando'
  const travado = ocupado || carregando

  // abrir() e novaFicha() do useNuvem devolvem uma mensagem em vez de lançar erro na maioria dos casos.
  const rodar = async (acao, deuCerto, seguir) => {
    setOcupado(true)
    try {
      const msg = await acao()
      if (deuCerto(msg)) seguir()
      else if (msg) UI.toast(msg, 'erro')
    } catch (e) {
      UI.toast(fbMsg(e), 'erro')
    }
    setOcupado(false)
  }

  let lista
  if (!usuario) {
    lista = ativa ? [{ ...ativa, id: 'local', atual: true }] : []
  } else {
    lista = nuvem.fichas.map((x) =>
      x.id === nuvem.fichaId ? { ...x, ...(ativa || {}), atual: true } : x,
    )
    if (nuvem.fichaId === null && ativa && !carregando) {
      lista = [{ ...ativa, id: 'local', atual: true, nota: 'só neste navegador' }, ...lista]
    }
  }

  const q = busca.trim().toLowerCase()
  const filtrada = lista.filter((p) => !q || [p.nome, p.esp, p.origem].some((v) => (v || '').toLowerCase().includes(q)))

  const acessar = (p) =>
    p.atual ? onAcessar() : rodar(() => nuvem.abrir(p.id, { silencioso: true }), (msg) => !msg, onAcessar)

  const novo = () =>
    usuario
      ? rodar(nuvem.novaFicha, (msg) => msg === 'Nova ficha criada na nuvem.', onNovo)
      : onNovo()

  const podeCriar = !!usuario || !ativa

  return (
    <div className={`min-h-[calc(100vh-60px)] bg-[#0b0b0c] text-[#f2efe9] ${CORPO}`}>
      <div className="mx-auto max-w-[1120px] px-5 pb-20 pt-10 sm:px-6">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#27272a] pb-5">
          <div>
            <h1 className={`text-[clamp(2.4rem,5vw,3.6rem)] font-extrabold leading-[0.95] ${TITULO}`}>Personagens</h1>
            <p className="mt-1.5 text-sm text-[#9b968e]">
              {carregando
                ? 'Carregando suas fichas…'
                : usuario
                  ? `${lista.length} ${lista.length === 1 ? 'ficha' : 'fichas'}`
                  : 'Sem conta, a ficha fica só neste navegador (uma por vez).'}
            </p>
            {usuario && nuvem.info.erro && <p className="mt-1 text-sm text-red-300">{nuvem.info.erro}</p>}
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" data-tour="conta" onClick={onConta} className={`h-10 ${BTN}`}>
              Conta, nuvem e campanha
            </button>
            {podeCriar && (
              <button type="button" disabled={travado} onClick={novo} className={`h-10 disabled:opacity-50 ${BTN_PRIMARIO}`}>
                Novo personagem
              </button>
            )}
          </div>
        </header>

        {lista.length > 1 && (
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, especialização ou origem"
            aria-label="Buscar personagem"
            className="mb-6 h-[42px] w-full !rounded-[2px] !border-[#27272a] !bg-[#121214] px-3.5 !text-sm focus:!border-[#b91c1c] focus:!shadow-none"
          />
        )}

        {filtrada.length > 0 ? (
          <div className="grid grid-cols-1 border-l border-t border-[#27272a] min-[720px]:grid-cols-2">
            {filtrada.map((p) => (
              <Cartao key={p.id} p={p} ocupado={travado} acao="Acessar" onAcao={() => acessar(p)} />
            ))}
          </div>
        ) : (
          !carregando && (
            <p className="text-sm text-[#9b968e]">
              {lista.length ? 'Nenhum personagem encontrado.' : 'Você ainda não tem personagens. Crie o primeiro em "Novo personagem".'}
            </p>
          )
        )}
      </div>
    </div>
  )
}
