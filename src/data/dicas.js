export const SIGLAS = {
  CD: "Classe de Dificuldade: valor que a rolagem precisa igualar ou superar.",
  TR: "Teste de Resistência (Fortitude, Reflexos ou Vontade) contra um efeito.",
  RD: "Redução de Dano: valor subtraído de cada ataque que você recebe.",
  BT: "Bônus de Treinamento: somado em perícias/testes em que você é treinado.",
  PE: "Pontos de Energia Amaldiçoada: recurso usado para feitiços e técnicas.",
  EST: "Estamina: recurso gasto em habilidades físicas e ações de combate.",
  PP: "Pontos de Preparo: recurso tático do Especialista em Combate (máx. nível + SAB).",
  PV: "Pontos de Vida atuais e máximos do personagem.",
  PVT: "Pontos de Vida Temporários: absorvem dano antes dos PV normais.",
  DEF: "Defesa: valor que um ataque precisa igualar ou superar para acertar.",
  ND: "Nível de Desafio: indica o quão perigosa é uma criatura ou maldição.",
  MA: "Metade do nível arredondada para baixo, somada em perícias e ataques.",
  MOD: "Modificador de Atributo: (valor − 10) ÷ 2, arredondado para baixo.",
};

export const CONDS_RESUMO = {
  Abalado: "−1 em ataques e testes de perícia (não acumula com Amedrontado).",
  Agarrado: "Desprevenido e imóvel; ataque à distância tem 50% (1–5 em 1d10) de acertar o alvo errado.",
  Amedrontado: "−3 em ataques e testes de perícia (evolução de Abalado).",
  Aterrorizado: "Não pode se aproximar voluntariamente de quem infligiu a condição.",
  Atordoado: "Desprevenido e não pode realizar ações nem reações.",
  Caído: "−3 em ataques corpo a corpo e Defesa corpo a corpo; +3 Defesa à distância; 4,5 m rastejando ou Movimento para levantar.",
  Cego: "Surpreso e Lento; falha em testes de visão; −5 Percepção; alvos têm Camuflagem Total (50%).",
  Condenado: "Custo em PE de todas as habilidades aumentado em +1.",
  Confuso: "−4 Fortitude/Atletismo p/ manter de pé; a cada 1,5 m andados, role 1d4 e mova 3 m na direção.",
  Desorientado: "Sem reações contra a próxima ação ofensiva ou ataque de oportunidade.",
  Desprevenido: "−3 na Defesa e em TR de Reflexos.",
  Enfeitiçado: "−2 em todos os testes contra quem o enfeitiçou.",
  Engasgando: "Fica mudo e precisa segurar o ar.",
  Enjoado: "Não pode converter ações dentro da Hierarquia de Ações.",
  Enredado: "Deslocamento pela metade; −2 na Defesa e em ataques.",
  Envenenado: "−2 em ataques, TR e testes de perícia.",
  Exposto: "Ataques contra você recebem +4 e causam +nível do atacante de dano.",
  Fragilizado: "RD e resistências zeradas (imunidades mantidas); não pode ganhar RD/resistência.",
  Imóvel: "Não pode usar Andar, Esgueirar, Levantar ou Pular (nem receber Deslocamento).",
  Inconsciente: "Caído, sem ações/reações, larga tudo; falha em Reflexos; qualquer ataque acerta e é crítico.",
  Indefeso: "Imóvel e Atordoado; toque + ação completa pode matar ou causar Ferimento Complexo.",
  Invisível: "+10 Furtividade, Esconder como Ação Livre ao receber, vantagem na Iniciativa.",
  Lento: "Todo tipo de deslocamento reduzido pela metade.",
  Paralisado: "Só ações mentais; −10 Defesa; falha em Reflexos; ataque corpo a corpo que acerte é crítico.",
  Sangramento: "Perde vida no início do turno; TR de Fortitude no fim do turno para encerrar.",
  Sofrendo: "−5 em Concentração e Prestidigitação (rituais); −3 m de movimento.",
  Surdo: "Falha em testes de audição; −5 na Iniciativa (reduz o valor atual se já estiver em combate).",
  Surpreso: "Desprevenido e sem reações contra quem o surpreendeu.",
};

const norm = (s = "") =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

const CONDS_MAP = Object.fromEntries(
  Object.entries(CONDS_RESUMO).map(([k, v]) => [norm(k), v])
);

const SIGLAS_MAP = Object.fromEntries(
  Object.entries(SIGLAS).map(([k, v]) => [norm(k), v])
);

export function resumoCond(nome) {
  return CONDS_MAP[norm(nome)] || "";
}

export function dicaSigla(sigla) {
  return SIGLAS_MAP[norm(sigla)] || "";
}