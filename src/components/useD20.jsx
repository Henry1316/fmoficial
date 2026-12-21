import { useEffect, useState } from 'react'

// Rolagem rápida: devolve o último resultado, a função de rolar e o aviso na tela.
export default function useD20() {
  const [rolagem, setRolagem] = useState(null)
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    if (!rolagem) return undefined
    setVisivel(true)
    const timer = setTimeout(() => setVisivel(false), 2800)
    return () => clearTimeout(timer)
  }, [rolagem])

  // Objeto novo a cada rolagem, para o aviso reaparecer mesmo com número repetido.
  const rolar = () => setRolagem({ valor: Math.floor(Math.random() * 20) + 1 })

  const valor = rolagem?.valor ?? null
  const nota = valor === 20 ? ' (crítico!)' : valor === 1 ? ' (falha crítica!)' : ''

  const aviso = (
    <div
      role="status"
      className={`fixed bottom-24 right-5 md:bottom-5 z-[90] rounded-[2px] border border-[#b91c1c] bg-[#121214] px-4 py-3 text-[13px] text-[#f2efe9] ${visivel ? '' : 'sr-only'}`}
    >
      {visivel && `Rolagem rápida d20: ${valor}${nota}`}
    </div>
  )

  return { valor, rolar, aviso }
}
