import {DB} from './index.js';
import {tc} from '../utils/calc.js';

export const FEIT=[["Zero",0,"1d10","1d10",null,9,null],["Um",2,"3d8","4d8","2d8",12,"4,5"],["Dois",5,"7d8","8d8","4d8",18,"6"],["Três",8,"12d8","14d8","5d12",24,"9"],["Quatro",12,"14d10","16d10","10d10",30,"12"],["Cinco",20,"18d12","20d12","12d12",48,"18"],["Técnica Máxima",0,"26d12","28d12","22d10",60,"24"]];
export const VIDA={"Lutador":[12,10,6],"Especialista em Combate":[12,10,6],"Especialista em Técnica":[10,8,5],"Controlador":[10,8,5],"Suporte":[10,8,5],"Restringido":[16,12,7]};
export const PEN={"Lutador":4,"Especialista em Combate":4,"Especialista em Técnica":6,"Controlador":5,"Suporte":5,"Restringido":0};
export const COND_TR=["Astúcia","Fortitude","Integridade","Reflexos","Vontade"];
export const ACC={"Lutador":["#ef4444","#f87171","#fca5a5"],"Especialista em Combate":["#f97316","#fb923c","#fdba74"],"Especialista em Técnica":["#7c3aed","#8b5cf6","#a78bfa"],"Controlador":["#10b981","#34d399","#6ee7b7"],"Suporte":["#0ea5e9","#38bdf8","#7dd3fc"],"Restringido":["#d97706","#f59e0b","#fcd34d"]};
export const DECO_TAB={ficha:["yuji","gojo"],pericias:["higuruma","yuki"],combate:["maki","sukuna"],feiticos:["geto","yuta"],inv:["nobara","naoya"],hab:["megumi","inumaki"],notas:["uro","ishigori"]};
export const ESP_PERS={"Lutador":"yuji","Especialista em Combate":"naoya","Especialista em Técnica":"gojo","Controlador":"megumi","Suporte":"inumaki","Restringido":"maki"};
export const TEC={"Clã Gojo":"Seis Olhos e Ilimitado","Clã Inumaki":"Fala Amaldiçoada","Clã Kamo":"Manipulação Sanguínea","Clã Zenin":"Dez Sombras ou Projeção"};
export const ORI_RULE={"Inato":{t:"21"},"Derivado":{t:"21"},"Feto Amaldiçoado Híbrido":{t:"21"},"Restringido":{fixed:{FOR:1,DES:1,CON:1},t:"free",pts:2,max:2,ok:["FOR","DES","CON"]},"Sem Técnica":{t:"free",pts:4,max:3},"Corpo Amaldiçoado Mutante":{t:"free",pts:2,max:2},"Clã Gojo":{t:"21",p:["INT","SAB"]},"Clã Inumaki":{t:"21",p:["INT","PRE"]},"Clã Kamo":{t:"21",p:["CON","SAB"]},"Clã Zenin":{t:"21"}};
export const ESPI={"Lutador":"Combate corpo a corpo, com foco em ataques desarmados e no sistema de Empolgação.","Especialista em Combate":"Domínio de armas e artes do combate, com golpes especiais e versatilidade.","Especialista em Técnica":"Foco em Feitiços e energia amaldiçoada, com mais PE e conjuração aprimorada.","Controlador":"Usa invocações e shikigamis para lutar, com controle de várias criaturas.","Suporte":"Cura, proteção e apoio aos aliados, mantendo o grupo de pé.","Restringido":"Sem energia amaldiçoada: usa Estamina e um corpo sobre-humano (origem Restringido)."};
export const CURA=[null,["3d6","2d6"],["6d6","4d6"],["7d8","4d10"],["10d10","7d10"],["16d10","12d10"],["24d10","20d10"]];
export const T_DEF=[["+1 DEF","—","—"],["+2 DEF","+1 DEF","—"],["+4 DEF","+2 DEF","+1 DEF"],["+6 DEF","+4 DEF","+2 DEF"],["+9 DEF","+6 DEF","+4 DEF"],["Esquiva Garantida","+9 DEF","+7 DEF"],["2 Esquivas Garantidas","+12 DEF","+10 DEF"]];
export const T_RD=[["3","2","2"],["5","4","4"],["10","8","7"],["14","11","10"],["18","14","12"],["25","20","18"],["35","27","23"]];
export const T_TR=[["+1","—","—"],["+2","+1","—"],["+4","+2","+1"],["+6","+4","+2"],["+9","+6","+4"],["+12","+9","+7"],["Sucesso Crítico","+12","+10"]];
export const T_ATR=[null,null,["6","4"],["8","6"],["10","8"],["14","12"],["18","16"]];
export const HERD=["Ilimitado","Dez Sombras","Projeção","Fala Amaldiçoada","Manipulação Sanguínea (Kamo)"];
export const BIB=DB.SPL.map((x,i)=>{const cn=(x.custo.match(/\d+/)||[])[0];return{id:"e"+i,tec:x.tec,n:tc(x.n),nv:x.nv,tipo:x.pas?"passiva":x.k==="Domínio"?"dom":x.k==="Invocação"?"inv":"tec",c:x.tec,classe:x.k==="Domínio"?"Domínio":x.k==="Invocação"?"Shikigami":x.k==="Marcial"?"Técnica Marcial":HERD.includes(x.tec)?"Técnica Herdada":"Técnica Inata",rec:x.k==="Marcial"?"Estamina":"PE",custo:cn?+cn:(x.pas||x.nv>=6?0:FEIT[x.nv][1]),acao:x.exec||(x.pas?"Passiva":""),alcance:x.alc,alvo:x.alvo,dur:x.dur,area:x.area,reg:x.reg||"",grau:x.grau||"",d:x.d}});
export const CLASSES=["Técnica Inata","Técnica Herdada","Domínio","Shikigami","Técnica Marcial","Energia Reversa","Barreira","Utilitário"];
export const BADGE={"Técnica Inata":"bg-violet-900/60 text-violet-200 border-violet-500","Técnica Herdada":"bg-amber-900/60 text-amber-200 border-amber-500","Domínio":"bg-red-900/60 text-red-200 border-red-500","Shikigami":"bg-emerald-900/60 text-emerald-200 border-emerald-500","Técnica Marcial":"bg-orange-900/60 text-orange-200 border-orange-500","Energia Reversa":"bg-sky-900/60 text-sky-200 border-sky-500","Barreira":"bg-cyan-900/60 text-cyan-200 border-cyan-500","Utilitário":"bg-gray-700 text-gray-200 border-gray-500"};
export const EXC={"Passiva":"bg-gray-700 text-gray-200 border-gray-500","Reação":"bg-amber-900/60 text-amber-200 border-amber-500","Ação Livre":"bg-teal-900/60 text-teal-200 border-teal-500","Ação Bônus":"bg-emerald-900/60 text-emerald-200 border-emerald-500","Ação Comum":"bg-sky-900/60 text-sky-200 border-sky-500","Ação de Movimento":"bg-indigo-900/60 text-indigo-200 border-indigo-500","Ação Completa":"bg-rose-900/60 text-rose-200 border-rose-500"};
export const TIPOT={inv:"Invocação (Shikigami)",tec:"Habilidade de Técnica",passiva:"Passiva",dom:"Expansão de Domínio",tr:"Dano · TR",atq:"Dano · Ataque",area:"Dano · Área",cura:"Cura",aux:"Auxiliar",marcial:"Marcial",util:"Utilitário"};
export const ATTRS=[["FOR","Força"],["DES","Destreza"],["CON","Constituição"],["INT","Inteligência"],["SAB","Sabedoria"],["PRE","Presença"]];
// Perícias conforme Livro de Regras (Lista de Perícias, p.284). [nome, atributo, requerTreino, complementar]
export const PERICIAS=[["Acrobacia","DES"],["Atletismo","FOR"],["Direção","SAB",0,1],["Enganação","PRE"],["Feitiçaria","INT",1],["Furtividade","DES"],["História","INT"],["Intimidação","PRE"],["Intuição","SAB"],["Investigação","INT"],["Medicina","SAB",1],["Ocultismo","SAB"],["Ofício","INT",1],["Percepção","SAB"],["Performance","PRE"],["Persuasão","PRE"],["Prestidigitação","DES",1],["Sobrevivência","SAB",0,1],["Tecnologia","INT"],["Teologia","INT",0,1]];
// Testes de Resistência (p.280)
export const TRS=[["Astúcia","INT"],["Fortitude","CON"],["Integridade","CON"],["Reflexos","DES"],["Vontade","SAB"]];
// Especializações: PV inicial, PE inicial (p.20-21 / 44)
export const ESPS={"Lutador":[12,4],"Especialista em Combate":[12,4],"Especialista em Técnica":[10,6],"Controlador":[10,5],"Suporte":[10,5],"Restringido":[16,0]};
export const GRAUS=["Destreinado","Treinado","Mestre"];
// Origens (Cap. 2, p.26-39). [atributos, características]
export const ORIGENS={
"Inato":["+2 em um atributo e +1 em outro","Talento Natural: 1 talento no nível 1 e, uma única vez a partir do 4º nível, um talento adicional ao subir de nível. Marca Registrada: 1 Feitiço adicional com custo reduzido em 1 PE."],
"Herdado":["Conforme o clã escolhido","Treinamentos de Clã e Herança de Clã conforme o clã (escolha abaixo). Clãs: Gojo, Inumaki, Kamo e Zenin."],
"Derivado":["+2 em um atributo e +1 em outro","Energia Antinatural: 1 Aptidão Amaldiçoada de Aura (cumprindo requisitos) e, 1×/dia, Ação Bônus em combate para recuperar PE igual ao dobro do bônus de treinamento. Desenvolvimento Inesperado: a cada 4 níveis, +1 ponto de atributo e +1 no limite do atributo escolhido."],
"Restringido":["+1 em FOR, DES e CON, mais 2 pontos extras entre atributos físicos","Físico Abençoado: +3 m de Deslocamento, imune a doenças mundanas, vantagem em TR contra venenos, acesso à especialização Restringido. Ápice Corporal Humano: limite 30 em FOR/DES/CON e +2 em um deles a cada 6 níveis. Resiliência Imediata: reduz dano (metade do nível, mín. 1, ×5) ou evita desmembramento, usos = bônus de treinamento."],
"Feto Amaldiçoado Híbrido":["+2 em um atributo e +1 em outro","Herança Maldita: cura de energia reversa pela metade. Físico Amaldiçoado: 1 Característica de Anatomia (outra a cada 5 níveis). Vigor Maldito: 1×/descanso longo, Ação Bônus para curar 5 + mod. CON (mais usos nos níveis 4, 8 e 12)."],
"Sem Técnica":["4 pontos para distribuir (máx. 3 no mesmo atributo)","Sem técnica nem Feitiços e não pode ser Especialista em Técnica. Estudos Dedicados: treinado em 2 perícias. Empenho Implacável: bônus a cada nível marcante (talento/aptidão no 1º e 10º, bônus em perícias nos níveis 3, 13 e 17, habilidades de especialização extras). No 4º nível recebe o Novo Estilo da Sombra e o Domínio Simples."],
"Corpo Amaldiçoado Mutante":["2 pontos para distribuir","Forma de Vida Sintética: imune a dano venenoso e à condição envenenado, mas não recebe efeitos de refeições nem de itens de Medicina. Mutação Abrupta: gera a própria energia amaldiçoada e divide a alma em núcleos diferentes."]};
// Características de Anatomia do Feto Amaldiçoado Híbrido (Livro v2.5.2, p.34-36). Efeitos resumidos.
// As chaves são gravadas em f.anat e lidas por utils/bonus.js: não renomear.
export const ANATOMIA={
"Alma Maldita":"Dano na alma é reduzido à metade antes do teste de Integridade (anulado no nível 15). 2×/dia; 3, 4 e 5 nos níveis 6, 12 e 18.",
"Anatomia Incompreensível":"25% de chance (1 em 1d4) de ignorar o dano adicional de crítico ou ataque furtivo; 50% no nível 15.",
"Arma Natural":"Ataque natural de 1d8 (Cortante, Perfurante ou Impacto), Fineza e Enérgica, que conta como desarmado. Se o desarmado já for maior, ele sobe 1 nível.",
"Articulações Extensas":"Alcance dos ataques corpo a corpo +1,5 m.",
"Braços Extras":"Par extra de braços e mãos. +2 em Prestidigitação (e em Atletismo com duas mãos livres).",
"Capacidade de Voo":"Ação livre, 1 PE: o Deslocamento de caminhada vira voo por uma rodada.",
"Carapaça Mutante":"RD contra dano físico igual ao bônus de treinamento; no nível 10, resistência a um tipo de dano físico.",
"Corpo Especializado":"+1d4 em uma perícia à sua escolha.",
"Desenvolvimento Exagerado":"Categoria de tamanho +1 e +1 PV por nível.",
"Devorador de Energia":"Ao passar em um TR contra um Feitiço, ganha 1 PE temporário (cumulativo).",
"Instinto Sanguinário":"Soma o bônus de treinamento na Iniciativa e, em combate, na Atenção.",
"Olhos Sombrios":"Visão no escuro, treinado em Percepção com +2; no nível 12, ignora escuridão leve e total.",
"Pernas Extras":"Deslocamento +4,5 m e ignora terreno difícil no solo.",
"Presença Nefasta":"Hostis que o veem pela primeira vez fazem TR de Vontade: falha, amedrontado; sucesso, abalado (1 rodada).",
"Sangue Tóxico":"Quem lhe causar dano corpo a corpo perde vida igual ao seu mod. de Constituição."};
// 1 no nível 1 e outra a cada 5 níveis (5, 10, 15 e 20).
export const anatSlots=n=>1+Math.floor(n/5);
export const CLAS={
"Clã Gojo":["+2 em INT ou SAB e +1 no outro","Treinado em 2 perícias entre Feitiçaria, Percepção e Intuição (ou especialista em uma). Potencial Lendário: +1 PE em todo nível par e 1 Feitiço extra no 1º nível e nos níveis 5, 10, 15 e 20. Herda Seis Olhos e Ilimitado."],
"Clã Inumaki":["+2 em INT ou PRE e +1 no outro","Treinado em 2 perícias entre Feitiçaria, Percepção e Intuição (ou especialista em uma). Olhos de Cobra e Presas: usos = bônus de treinamento por descanso longo, dá comando de Ação Bônus a um aliado, que o faz como reação. Herda Fala Amaldiçoada."],
"Clã Kamo":["+2 em CON ou SAB e +1 no outro","Treinado em 2 perícias entre Atletismo, Medicina e Persuasão (ou especialista em uma). Valor do Sangue: +1 PV máximo por nível; do nível 10 em diante soma o mod. CON à vida. Herda Manipulação Sanguínea."],
"Clã Zenin":["+2 em um atributo e +1 em outro","Treinado em 2 perícias quaisquer (ou especialista em uma). Foco no Poder: 1 Feitiço Focado no 1º nível e outro nos níveis 5, 10, 15 e 20. Herda Dez Sombras e Projeção."]};
// Compêndio: habilidades de especialização [nível, nome, descrição] (Cap. 3). Nível 1 = habilidade base.

export const INIT={shiki:[],retrato:"",ataques:[],pronto:false,chave:"INT",dv:0,rodada:1,acoes:{},cond:[],spells:[],tecnica:"",tecDesc:"",aptN:{},itens:[],notas:"",aparencia:"",nome:"",nivel:1,origem:"",cla:"",habs:[],habEsp:"",habNiv:0,custom:{n:"",d:""},esp:"Lutador",attrs:{FOR:10,DES:10,CON:10,INT:10,SAB:10,PRE:10},
 pv:[12,12],pe:[4,4],est:[4,4],pp:[0,0],per:[0,0],graus:{},outros:{},iniOutros:0,defOutros:0,desloc:9};
