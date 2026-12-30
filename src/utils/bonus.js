// Sistema central de bônus automáticos (Etapa 1).
// Função PURA: lê a ficha (f) e devolve valores derivados. Nunca escreve em f,
// então f.outros, f.desloc, f.iniOutros, f.pv[1], f.pe[1], f.est[1], f.aptN etc. continuam sendo só a base.
//
// Retorno:
//  pvMax, peMax, estMax     -> base (f.pv[1] etc.) + bônus
//  defesa, atencao          -> valor final já com bônus
//  desloc                   -> valor final (inclui −4,5 m de sobrecarga, como no App)
//  iniciativa               -> valor final (mod. DES + Outros + bônus)
//  pericias, trs, aptN      -> SÓ o bônus automático a somar ao valor base de cada nome
//  bonus                    -> deltas por alvo {pv,pe,est,defesa,desloc,iniciativa,atencao}
//  fontes                   -> [{alvo,valor,origem,chave, manual?, bloqueado?, nota?}]
//       Itens equipados (it.eq===true) com it.bon=[{a,n,v}] entram aqui com o nome do item como origem.
//       f.bonusExtras=[{id,origem,cat,alvo,nome,valor,ativo}] (ativo!==false) entram com a origem digitada e cat (Voto, Habilidade, Talento, Aptidão, Mestre, Outro).
//       Toda fonte recebe cat: Treinamento, Aliado, Anatomia, Item equipado ou a categoria do extra.
//       a: PV|PE|Estamina|Defesa|Deslocamento|Iniciativa|Atenção|Perícia|TR|Aptidão; n: nome (Perícia/TR/Aptidão); v: valor (texto ou número).
//       manual:true    = depende de escolha do jogador que ainda não foi feita (valor 0)
//       bloqueado:true = requisito do treinamento não atendido (valor 0)
import {num,mod,bt,sg} from './calc.js';
import {TRS} from '../data/regras.js';

export const APTS=["Aura","Controle e Leitura","Domínio","Barreira","Energia Reversa"];
export const LIM_ALIADOS=[0,1,1,2,3];
export const NIVEIS_ALIADO=["Iniciante","Veterano","Mestre"];
export const ALVOS_BONUS=["PV","PE","Estamina","Defesa","Deslocamento","Iniciativa","Atenção","Perícia","TR","Aptidão"];
export const CATS_EXTRA=["Voto","Habilidade","Talento","Aptidão","Mestre","Outro"];
const CAT_CHAVE={treino:"Treinamento",aliado:"Aliado",anat:"Anatomia",item:"Item equipado"};
const ALVO_BASE={"PV":"pv","PE":"pe","Estamina":"est","Defesa":"defesa","Deslocamento":"desloc","Iniciativa":"iniciativa","Atenção":"atencao"};
const r1=x=>Math.round(x*10)/10;

// Atributo da Defesa do Restringido: escolha salva ou, sem escolha, o maior entre FOR e CON.
export function attrRestr(f){
 if(f.defAttrRestr==="FOR"||f.defAttrRestr==="CON")return f.defAttrRestr;
 const a=f.attrs||{};
 return num(a.CON??10)>num(a.FOR??10)?"CON":"FOR";
}

// Repertório do Especialista (Estilos de Combate, pp. 63-64). f.estilos = array de chaves; ausente = [].
export const ESTILOS_KEYS=["defensivo","arremessador","duelista","interceptador","protetor","distante","duplo","massivo"];
export const slotsEstilo=nivel=>1+(nivel>=6?1:0)+(nivel>=12?1:0);
const marcos=(nivel,l)=>l.filter(x=>nivel>=x).length;
export const patamarEstilo=nivel=>marcos(nivel,[4,8,12,16]);
// Estilos que valem agora: só Especialista em Combate, sem repetidos, até o número de slots do nível.
export function estilosAtivos(f,nivel){
 if(!f||f.esp!=="Especialista em Combate"||!Array.isArray(f.estilos))return [];
 return [...new Set(f.estilos)].filter(k=>ESTILOS_KEYS.includes(k)).slice(0,slotsEstilo(nivel));
}
export function valoresEstilo(nivel){
 const t=patamarEstilo(nivel),acerto=1+marcos(nivel,[8,16]);
 return{defensivo:{defesa:2+t},arremessador:{dano:2+t},duelista:{acerto,dano:2+t},interceptador:{dados:1+t},distante:{acerto,dano:2+t},duplo:{dano:1+t},massivo:{dano:1+t}};
}

export function calcularBonus(f,nivel,B){
 f=f||{};
 nivel=Math.max(1,Math.min(20,num(nivel)||1));
 B=B||bt(nivel);
 const attrs=f.attrs||{},A=a=>num(attrs[a]),M=a=>mod(attrs[a]??10),meio=Math.floor(nivel/2);
 const graus=f.graus||{},outros=f.outros||{},tr=f.treino||{},esc=f.treinoEsc||{};
 const bonusGrau=g=>g===2?B+Math.floor(B/2):g===1?B:0;
 const grau=n=>num(graus[n]);
 const d={pv:0,pe:0,est:0,defesa:0,desloc:0,iniciativa:0,atencao:0},per={},trs={},apt={},fontes=[];

 const add=(alvo,valor,origem,chave,cat)=>{
  if(!valor)return;
  fontes.push(cat?{alvo,valor,origem,chave,cat}:{alvo,valor,origem,chave});
  if(ALVO_BASE[alvo]){d[ALVO_BASE[alvo]]+=valor;return}
  const i=alvo.indexOf(": "),tp=alvo.slice(0,i),nm=alvo.slice(i+2);
  if(tp==="Perícia")per[nm]=(per[nm]||0)+valor;
  else if(tp==="TR"){if(nm==="todos")TRS.forEach(([n])=>{trs[n]=(trs[n]||0)+valor});else trs[nm]=(trs[nm]||0)+valor}
  else if(tp==="Aptidão")apt[nm]=(apt[nm]||0)+valor;
 };
 const gate=(ok,req,alvo,valor,origem,chave)=>ok?add(alvo,valor,origem,chave):fontes.push({alvo,valor:0,origem,chave,bloqueado:true,nota:"requisito não atendido: "+req+" (daria "+sg(valor)+" em "+alvo+")"});
 const pedir=(alvo,origem,chave,nota,cat)=>fontes.push({alvo,valor:0,origem,chave,manual:true,nota,...(cat?{cat}:{})});
 const aptBase=k=>num((f.aptN||{})[k]),aptEf=k=>aptBase(k)+(apt[k]||0);
 const addApt=(k,v,origem,chave,cat)=>{const real=Math.min(v,Math.max(0,5-aptEf(k)));if(real>0)add("Aptidão: "+k,real,origem,chave,cat)};
 const T=(l,k)=>"Treinamento: "+l+" ("+(k>4?"completo":"etapa "+k)+")",C=l=>"treino:"+l;
 const E=l=>Math.max(0,Math.min(4,num(tr[l])));

 // Entradas numéricas livres: itens equipados (eq===true com it.bon) e f.bonusExtras (ativo!==false).
 // Campos ausentes = ignorados. Valor aceita vírgula e sinal negativo.
 const lerV=x=>parseFloat(String(x??"").replace(",","."))||0;
 const entradas=[];
 (f.itens||[]).forEach(it=>{if(!it||it.eq!==true||!Array.isArray(it.bon))return;
  it.bon.forEach(x=>{const v=lerV(x&&x.v);if(x&&v)entradas.push({a:x.a,n:x.n||"",v,og:it.n||"Item sem nome",ch:"item:"+it.id,onde:"Inventário > Bônus"})})});
 (Array.isArray(f.bonusExtras)?f.bonusExtras:[]).forEach((x,i)=>{if(!x||x.ativo===false)return;const v=lerV(x.valor);if(!v)return;
  entradas.push({a:x.alvo,n:x.nome||"",v,og:x.origem||"Bônus extra",ch:"extra:"+(x.id??i),cat:x.cat||"Outro",onde:"Resumo > Bônus extras ativos"})});
 const aplicar=ehApt=>entradas.filter(x=>(x.a==="Aptidão")===ehApt).forEach(({a,n,v,og,ch,cat,onde})=>{
  if(a==="Aptidão"){if(!APTS.includes(n))pedir("Aptidão: ?",og,ch,og+": escolha a aptidão do bônus ("+onde+").",cat);
   else if(v>0)addApt(n,v,og,ch,cat);else add("Aptidão: "+n,Math.max(v,-aptEf(n)),og,ch,cat)}
  else if(a==="Perícia"||a==="TR"){if(!n)pedir(a+": ?",og,ch,og+": escolha o nome "+(a==="TR"?"da TR":"da perícia")+" do bônus ("+onde+").",cat);else add(a+": "+n,v,og,ch,cat)}
  else if(ALVO_BASE[a])add(a,v,og,ch,cat);
 });

 // Perícias que um bônus automático já tornou treinadas (evita somar BT duas vezes).
 const treinadas=new Set();

 // ---- 1) Treinamentos -------------------------------------------------
 // Fase 1: aptidões sem pré-requisito, incluindo as de itens (para que as fases seguintes enxerguem o nível efetivo)
 aplicar(true);
 {let l="Barreiras";if(E(l)>=2)addApt("Barreira",1,T(l,2),C(l));
  l="Energia Reversa";if(E(l)>=2)addApt("Energia Reversa",1,T(l,2),C(l));
  l="Compreensão";if(E(l)>=4){const p=esc[l];if(APTS.includes(p))addApt(p,1,T(l,5),C(l));else pedir("Aptidão: ?",T(l,5),C(l),"Compreensão completo: escolha o nível de aptidão que recebe +1 (Evolução > Interlúdio e Treinamento).")}}
 // Fase 2: demais bônus numéricos
 {const l="Agilidade",e=E(l);
  if(e>=1)add("Deslocamento",1.5,T(l,1),C(l));
  if(e>=2)add("Perícia: Acrobacia",2,T(l,2),C(l));
  if(e>=3)gate(A("DES")>=14,"Des 14","Iniciativa",2,T(l,3),C(l));
  if(e>=4){gate(A("DES")>=16,"Des 16","TR: Reflexos",2,T(l,4),C(l));add("Deslocamento",4.5,T(l,5),C(l))}}
 {const l="Compreensão",e=E(l);
  if(e>=1)add("PE",2,T(l,1),C(l));
  if(e>=2){add("Perícia: Feitiçaria",1,T(l,2),C(l));add("Perícia: Ocultismo",1,T(l,2),C(l))}
  if(e>=3)gate(aptEf("Aura")>=2,"Aura 2","PE",3,T(l,3),C(l));
  if(e>=4){const ok=aptEf("Aura")>=3;gate(ok,"Aura 3","Perícia: Feitiçaria",2,T(l,4),C(l));if(ok)add("Perícia: Ocultismo",2,T(l,4),C(l))}}
 {const l="Controle de Energia",e=E(l);
  if(e>=1)add("PE",2,T(l,1),C(l));
  if(e>=3)gate(aptEf("Controle e Leitura")>=2,"Controle e Leitura 2","PE",3,T(l,3),C(l));
  if(e>=4){if(aptEf("Controle e Leitura")>=3)addApt("Controle e Leitura",1,T(l,4),C(l));else fontes.push({alvo:"Aptidão: Controle e Leitura",valor:0,origem:T(l,4),chave:C(l),bloqueado:true,nota:"requisito não atendido: Controle e Leitura 3 (daria +1 em Controle e Leitura)"})}}
 {const l="Luta",e=E(l);if(e>=2)add("Defesa",2,T(l,2),C(l))}
 {const l="Perícia",e=E(l),p=esc[l];
  if(e>=1){
   if(!p)pedir("Perícia: ?",T(l,1),C(l),"Treinamento de Perícia: escolha a perícia (Evolução > Interlúdio e Treinamento).");
   else{let g=grau(p);
    add("Perícia: "+p,g===0?B:1,T(l,1)+(g===0?" · treinado":" · +1 (já treinada)"),C(l));if(g===0){g=1;treinadas.add(p)}
    if(e>=3)add("Perícia: "+p,g<2?bonusGrau(2)-bonusGrau(g):2,T(l,3)+(g<2?" · mestre":" · +2 (já mestre)"),C(l))}}}
 {const l="Potencial Físico",e=E(l),rs=f.esp==="Restringido";
  if(e>=1)gate(rs,"especialização Restringido","Estamina",2,T(l,1),C(l));
  if(e>=2){if(nivel>=4)pedir("Atributos",T(l,2),C(l),"+2 pontos em atributos físicos: distribua manualmente em Atributos (não é aplicado automaticamente para não mexer nos valores base).");
   else fontes.push({alvo:"Atributos",valor:0,origem:T(l,2),chave:C(l),bloqueado:true,nota:"requisito não atendido: nível 4 (daria +2 pontos em atributos físicos)"})}
  if(e>=3)gate(rs,"especialização Restringido","Estamina",4,T(l,3),C(l))}
 {const l="Resistência",e=E(l);
  if(e>=1)add("PV",4,T(l,1),C(l));
  if(e>=3)gate(A("CON")>=14,"Con 14","TR: Fortitude",2,T(l,3),C(l));
  if(e>=4){gate(A("CON")>=16,"Con 16","PV",6,T(l,4),C(l));add("PV",10,T(l,5),C(l))}}

 // ---- 2) Aliados ------------------------------------------------------
 // Vale só dentro do limite do grau, a menos que o jogador marque (a.on) manualmente.
 // a.on===false desliga; a.pers guarda as perícias escolhidas do Auxiliar.
 const lim=LIM_ALIADOS[num(f.grauF)]||0;
 (f.aliados||[]).forEach((a,k)=>{
  if(!(a.on??(k<lim)))return;
  const t=(a.t||"").toLowerCase(),i=NIVEIS_ALIADO.indexOf(a.n);if(i<0)return;
  const og="Aliado: "+a.t+" ("+a.n+")",ch="aliado:"+k;
  if(t==="protetor"){add("Defesa",[2,3,3][i],og,ch);add("TR: todos",[0,1,2][i],og,ch)}
  else if(t==="auxiliar"){const n=[2,3,4][i],ps=[...new Set((a.pers||[]).filter(Boolean))].slice(0,n);
   ps.forEach(p=>add("Perícia: "+p,2,og,ch));
   if(ps.length<n)pedir("Perícia: ?",og,ch,"Auxiliar: escolha mais "+(n-ps.length)+" perícia(s) com +2 (Evolução > Aliados).")}
 });

 // ---- 3) Anatomia (Físico Amaldiçoado / Híbrido) ----------------------
 if(/Híbrido/.test(f.origem||"")){
  (f.anat||[]).slice(0,1+Math.floor(nivel/5)).forEach(k=>{
   const og="Anatomia: "+k,ch="anat:"+k;
   if(k==="Braços Extras")add("Perícia: Prestidigitação",2,og,ch);
   else if(k==="Desenvolvimento Exagerado")add("PV",nivel,og+" (+1 por nível)",ch);
   else if(k==="Instinto Sanguinário"){add("Iniciativa",B,og,ch);add("Atenção",B,og+" (em combate)",ch)}
   else if(k==="Olhos Sombrios"){const nova=grau("Percepção")===0&&!treinadas.has("Percepção");add("Perícia: Percepção",(nova?B:0)+2,og+(nova?" (treinado +2)":" (+2)"),ch)}
   else if(k==="Pernas Extras")add("Deslocamento",4.5,og,ch);
   else if(k==="Corpo Especializado")pedir("Perícia: ?",og,ch,"Corpo Especializado: +1d4 em uma perícia à sua escolha; role o dado manualmente.");
  });
 }

 // ---- Restrito pelos Céus (Restringido, p. 114) -----------------------
 if(f.esp==="Restringido")add("Defesa",Math.min(nivel,Math.max(0,M(attrRestr(f)))),"Restrito pelos Céus","restr","Especialização");

 // ---- Estilo Defensivo (Especialista em Combate) -----------------------
 if(estilosAtivos(f,nivel).includes("defensivo"))add("Defesa",valoresEstilo(nivel).defensivo.defesa,"Estilo Defensivo","estilo:defensivo","Especialização");

 // ---- 4) Itens equipados e Bônus extras (demais alvos) -------------------------------
 aplicar(false);

 // ---- Totais ----------------------------------------------------------
 const itens=f.itens||[],limite=8+2*M("FOR"),ocup=itens.reduce((t,i)=>t+(+i.q||0)*(+i.e||0),0),sobre=ocup>limite;
 const bonUni=itens.filter(i=>i.t==="uniforme"&&i.eq).reduce((t,i)=>t+num(i.def),0);
 fontes.forEach(x=>{if(!x.cat)x.cat=CAT_CHAVE[(x.chave||"").split(":")[0]]||"Outro"});
 return{
  pvMax:num((f.pv||[])[1])+d.pv,
  peMax:num((f.pe||[])[1])+d.pe,
  estMax:num((f.est||[])[1])+d.est,
  defesa:10+M("DES")+meio+num(f.defOutros)+bonUni-(sobre?5:0)+d.defesa,
  desloc:r1(num(f.desloc)-(sobre?4.5:0)+d.desloc),
  iniciativa:M("DES")+num(f.iniOutros)+d.iniciativa,
  atencao:10+M("SAB")+meio+bonusGrau(grau("Percepção"))+num(outros["Percepção"])+d.atencao+(per["Percepção"]||0),
  pericias:per,trs,aptN:apt,fontes,bonus:d
 };
}
