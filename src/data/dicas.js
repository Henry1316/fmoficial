// Conferido com o Livro de Regras v2.5.2 (ND e MA não têm definição conferida).
export const SIGLAS = {
  CD: "Classe de Dificuldade: valor a igualar ou superar. Padrão: 10 + ½ nível + mod. de atributo + BT + outros.",
  TR: "Teste de Resistência: Astúcia, Fortitude, Integridade, Reflexos ou Vontade.",
  RD: "Redução de Dano: valor descontado do dano recebido (pode valer só para alguns tipos).",
  BT: "Bônus de Treinamento: +2, sobe +1 nos níveis 5, 9, 13 e 17. Vale em perícias, ataques e TRs treinados.",
  PE: "Pontos de Energia Amaldiçoada: gastos em feitiços, aptidões e outros esforços.",
  EST: "Estamina: recurso do Restringido, no lugar do PE. Volta toda no descanso longo e metade no curto.",
  PP: "Pontos de Preparo: recurso do Especialista em Combate (nível na especialização + mod. SAB).",
  PV: "Pontos de Vida: saúde do personagem.",
  PVT: "Pontos de Vida Temporários: absorvem dano antes dos PV normais.",
  PER: "Pontos de Energia Reversa: 1 PER equivale a 2 PE.",
  DEF: "Defesa: 10 + mod. DES + ½ nível + outros. Ataque igual ou maior acerta.",
  ND: "Nível de Desafio: indica o quão perigosa é uma criatura ou maldição.",
  MA: "Metade do nível arredondada para baixo, somada em perícias e ataques.",
  MOD: "Modificador de Atributo: +1 a cada 2 pontos acima de 10, −1 a cada 2 abaixo.",
};

export const TERMOS = {
  FOR: "Força: poder físico; dano de armas, força bruta, carga e salto.",
  DES: "Destreza: agilidade e reflexos; equilíbrio, esquiva, armas leves e acrobacias.",
  CON: "Constituição: vigor; pontos de vida, fortitude e fôlego.",
  INT: "Inteligência: raciocínio, aprendizado e assimilação de informações.",
  SAB: "Sabedoria: experiência e observação do mundo ao redor.",
  PRE: "Presença: força de personalidade e capacidade de influenciar.",
  "Atenção": "Atenção: percepção passiva. 10 + bônus de Percepção + outros.",
  "Iniciativa": "Iniciativa: mod. DES + outros bônus. Quem tira mais age primeiro.",
  "Deslocamento": "Deslocamento: distância de uma Ação de Movimento (padrão 9 m).",
  "Exaustão": "Exaustão: cada nível dá −1 em rolagens, Defesa e CD e −1,5 m. No nível 6, o personagem morre.",
  "Alma": "Integridade da Alma: estabilidade da alma; seu valor é igual ao máximo de PV.",
};

export const TRS_RESUMO = {
  "Astúcia": "Resiste a sobrecarga de informações e raciocina rápido (INT).",
  Fortitude: "Resiste a efeitos que debilitam o corpo (CON).",
  Integridade: "Resiste a efeitos que danificam ou modificam a alma (CON).",
  Reflexos: "Reage e desvia de efeitos (DES).",
  Vontade: "Resiste a influências contra a mente e o espírito (SAB).",
};

export const PERICIAS_RESUMO = {
  Acrobacia: "Agilidade e equilíbrio: manobras, escapar de agarrões, cair bem.",
  Atletismo: "Proezas de força: escalar, pular, nadar, empurrar, agarrar.",
  "Direção": "Conduzir e pilotar veículos, fazer manobras e perseguições.",
  "Enganação": "Mentir de forma convincente, omitir ou distorcer fatos.",
  "Feitiçaria": "Conhecimento de jujutsu: analisar técnicas e sentir presenças amaldiçoadas. Em geral exige treino.",
  Furtividade: "Esconder-se e mover-se sem deixar sinais.",
  "História": "Lembrar eventos, figuras e idiomas do passado.",
  "Intimidação": "Conseguir o que quer pelo medo e por ameaças.",
  "Intuição": "Perceber intenções, mentiras e algo errado no ambiente.",
  "Investigação": "Procurar pistas, deduzir e interrogar.",
  Medicina: "Tratar feridas, doenças e venenos. Em geral exige treino, exceto primeiros socorros.",
  Ocultismo: "Reconhecer maldições, lendas e escritos sobre o oculto.",
  "Ofício": "Usar ferramentas para criar, consertar e identificar itens. Em geral exige treino.",
  "Percepção": "Ver, ouvir ou detectar algo ou alguém.",
  Performance: "Cativar pelo entretenimento: música, dança, atuação.",
  "Persuasão": "Convencer, negociar e agir com diplomacia.",
  "Prestidigitação": "Destreza manual: fechaduras, furtar ou ocultar objetos. Em geral exige treino.",
  "Sobrevivência": "Rastrear, orientar-se e achar abrigo e recursos na natureza.",
  Tecnologia: "Entender e manipular dispositivos e sistemas.",
  Teologia: "Religiões, crenças, ritos e seus símbolos.",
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

const mapa = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [norm(k), v]));
const PERICIAS_MAP = mapa(PERICIAS_RESUMO);
const TRS_MAP = mapa(TRS_RESUMO);

export function dicaPericia(nome) {
  // "Ofício (Ferreiro)" usa a dica de "Ofício".
  return PERICIAS_MAP[norm(String(nome).split("(")[0])] || "";
}

export function dicaTR(nome) {
  return TRS_MAP[norm(nome)] || "";
}

export function resumoCond(nome) {
  return CONDS_MAP[norm(nome)] || "";
}

export function dicaSigla(sigla) {
  return SIGLAS_MAP[norm(sigla)] || "";
}