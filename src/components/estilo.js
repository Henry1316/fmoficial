// Classes e caminhos compartilhados pelas telas novas.
export const asset = (caminho) => `${import.meta.env.BASE_URL}assets/${caminho}`

export const TITULO = "font-['Barlow_Condensed',system-ui,sans-serif] uppercase"
export const CORPO = "font-['IBM_Plex_Sans',system-ui,sans-serif]"

const FOCO =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2efe9]'

export const BTN = `inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] border border-[#27272a] px-[18px] text-sm font-semibold text-[#f2efe9] transition-colors hover:border-[#f2efe9] ${FOCO}`

export const BTN_PRIMARIO = `inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] border border-[#b91c1c] bg-[#b91c1c] px-[18px] text-sm font-semibold text-[#f2efe9] transition-colors hover:border-[#991b1b] hover:bg-[#991b1b] ${FOCO}`

export { FOCO }
