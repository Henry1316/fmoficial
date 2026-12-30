import React from 'react';
import {num,parseShiki,classeDe} from '../utils/calc.js';
import {FEIT,BADGE,TIPOT,CLASSES,BIB,ATTRS,COND_TR,CURA} from '../data/regras.js';
import {dicaSigla} from '../data/dicas.js';
import {ExecChip} from '../components/Visual.jsx';
import {UI} from '../components/UI.jsx';
import {DB} from '../data/index.js';

export default function renderFeiticos(ctx,...args){
 const {nivel,f,meio,M,fm,set,mostrar,setTab,setFm,setF,rd,atacar,B,PRI,addSp,nf,BTN,setNf,defFe,CARD,campo,uv,setU}=ctx;
 const SEL="bg-fm-sf rounded-lg p-1 min-h-[36px]",NUM="w-12 no-spin !px-1 text-center tabular-nums bg-fm-sf rounded-lg p-1",CALC="bg-fm-sf2 rounded-xl p-3 text-xs",RES="bg-fm-sf rounded-lg p-3",SUM="cursor-pointer min-h-[44px] flex items-center font-semibold text-sm",LB="flex flex-col gap-1",SB=BTN+" min-h-[36px] min-w-[36px]";
 const DOMX={
"Amplificação de Técnica: Aumento de Dano":[["+1 dado e +5 de dano fixo","+2 dados e +5 de dano fixo","+3 dados e +10 de dano fixo","+4 dados e +10 de dano fixo","+5 dados e +15 de dano fixo"],"Vale em todos os feitiços usados dentro da expansão."],
"Amplificação de Técnica: Aumento de CD":[["+2 CD","+4 CD","+6 CD","+8 CD","+10 CD"],"CD dos seus feitiços enquanto dentro da expansão."],
"Amplificação de Técnica: Negação de RD":[["−3 RD","−6 RD","−10 RD","−12 RD e resistentes perdem a resistência","−15 RD e resistentes perdem a resistência"],"Também pode ser usada como efeito corporal, negando RD nos golpes."],
"Amplificação Corporal: Aumento de Dano":[["+2 níveis de dano e +5 fixo","+4 níveis de dano e +5 fixo","+6 níveis de dano e +10 fixo","+8 níveis de dano e +10 fixo","+10 níveis de dano e +15 fixo"],"Vale em todos os ataques armados e desarmados dentro da expansão."],
"Amplificação Corporal: Aumento de Atributo":[["+2 em dois atributos físicos distintos","+4 em dois atributos físicos","+6 em dois atributos físicos","+8 em dois atributos físicos","+10 em dois atributos físicos"],"Até o limite de 30."],
"Amplificação Corporal: Redução de Dano":[["+3 RD contra 3 tipos","+6 RD contra 3 tipos","+9 RD contra 4 tipos","+12 RD contra 4 tipos","+15 RD contra 5 tipos"],"Os tipos são escolhidos na criação da expansão."],
"Amplificação Corporal: Defesa":[["+3 DEF","+5 DEF","+7 DEF","+9 DEF","+12 DEF"],"Enquanto a expansão durar."],
"Efeito Ambiental: Dano":[["1d10 + 10","2d8 + 15","2d10 + 20","2d12 + 25","3d10 + 35"],"O tipo de dano é escolhido pelo jogador e deve vir de algo dentro da área."],
"Efeito Ambiental: Condições":[["condições fracas, 2 dados para distribuir","fracas ou médias, 4 dados","fracas, médias ou fortes, 6 dados","fracas, médias ou fortes, 8 dados","fracas, médias ou fortes, 12 dados"],"Hostil faz TR no começo de cada turno e recebe a condição se falhar; dura 1 rodada. Só pode ser escolhido uma vez."],
"Efeito Ambiental: Lentidão":[["−3 m de movimento","−6 m de movimento","−9 m de movimento","−12 m de movimento","−18 m de movimento"],"Hostis dentro da expansão; movimento 0 impede de se mover."]};
const EFX={
"Aumento de Defesa":["Ação Comum",["+1 DEF|–|–","+2 DEF|+1 DEF|–","+4 DEF|+2 DEF|+1 DEF","+6 DEF|+4 DEF|+2 DEF","+9 DEF|+6 DEF|+4 DEF","Esquiva Garantida|+9 DEF|+7 DEF","2 Esquivas Garantidas|+12 DEF|+10 DEF"],"Imediata dura 1 rodada; como Reação vale ×1,5 em apenas um golpe (Esquiva Garantida é sempre Reação). Como Ação Bônus a Defesa cai metade do nível do feitiço."],
"Redução de Dano":["Ação Comum",["3 RD|2 RD|2 RD","5 RD|4 RD|4 RD","10 RD|8 RD|7 RD","14 RD|11 RD|10 RD","18 RD|14 RD|12 RD","25 RD|20 RD|18 RD","35 RD|27 RD|23 RD"],"Vale para um tipo de dano (exceto alma e energia reversa); cada tipo extra reduz 2. Ação Bônus reduz a RD em um valor igual ao nível; Reação dobra o valor, mas só para um golpe."],
"Aumento de Atributo":["Ação Bônus",["–|–|–","–|–|–","–|6 pontos|4 pontos","–|8 pontos|6 pontos","–|10 pontos|8 pontos","–|14 pontos|12 pontos","–|18 pontos|16 pontos"],"Distribua os pontos entre atributos, no máximo o nível do feitiço em cada um; pode passar do limite natural, nunca de 30. Não afeta Vida, Defesa e valores básicos."],
"Bônus em Teste de Resistência":["Ação Bônus",["+1|–|–","+2|+1|–","+4|+2|+1","+6|+4|+2","+9|+6|+4","+12|+9|+7","Sucesso Crítico|+12|+10"],"O valor vale para um TR e pode ser dividido entre dois. Imediata exige Reação. Como Ação Comum, +nível − 1 no bônus. Técnica Máxima: sucesso crítico em qualquer TR."],
"Bônus em Rolagem (perícia)":["Ação Bônus",["+1|–|–","+2|+1|–","+4|+2|+1","+6|+4|+2","+9|+6|+4","+12|+9|+7","Garantido|+12|+10"],"Para cada ação acima de Bônus, +(nível − 1) no bônus (mínimo 1). Imediata vale só para o próximo teste. Técnica Máxima: sucesso automático."],
"Aumento de Deslocamento":["Ação Bônus",["4,5 m|3 m|3 m","6 m|4,5 m|4,5 m","9 m|7,5 m|6 m","15 m|13,5 m|12 m","18 m|16,5 m|15 m","21 m|19,5 m|18 m","27 m|24 m|21 m"],"Qualquer tipo de deslocamento, exceto Teleporte. Imediata dura uma rodada."],
"Dano Adicional: durante o ataque":["Ação Bônus",["1d8|–|1d6","2d6|–|1d10","3d8|–|2d8","3d10|–|3d8","4d10|–|3d10","5d12|–|4d12","6d12|–|5d12"],"Conta como parte do ataque (multiplica no crítico). Imediata dura uma rodada; para um ataque só, dobra os dados. Ação Comum soma nível ÷ 2 dados (sem bônus de Imediata). Não combina com Após Ataque, Fixo ou Níveis."],
"Dano Adicional: após o ataque":["Ação Bônus",["1d12|–|1d8","2d12|–|2d6","3d12|–|2d12","4d12|–|3d12","5d12|–|4d12","7d12|–|5d12","9d12|–|6d12"],"Instância separada (não multiplica no crítico). Mesmas regras de ação e duração do dano durante o ataque."],
"Dano Adicional: fixo":["Ação Bônus",["+6|–|+4","+12|–|+8","+21|–|+15","+28|–|+21","+35|–|+28","+50|–|+35","+62|–|+42"],"Imediata para um ataque só dobra o total. Ação Comum soma o dobro do nível. Não combina com os outros danos adicionais."],
"Dano Adicional: níveis de dano":["Ação Bônus",["1 nível|–|–","2 níveis|–|1 nível","4 níveis|–|2 níveis","6 níveis|–|3 níveis","8 níveis|–|4 níveis","12 níveis|–|6 níveis","16 níveis|–|8 níveis"],"Imediata para um ataque só aumenta ×1,5. Ação Comum soma níveis igual ao nível do feitiço."],
"Margem de Crítico":["Ação Bônus",["–|–|–","–|–|–","+1|–|–","+2|–|+1","+4|–|+2","+6|–|+3","+8|–|+4"],"Imediata para um ataque só dobra a margem (nível 5: crítico garantido; Técnica Máxima: garantido nos próximos 3 golpes). Não sobe para Ação Comum, só para Completa. Crítico garantido ainda exige acertar."],
"Negação de Redução de Dano":["Ação Comum",["−3 RD|−2 RD|−2 RD","−5 RD|−4 RD|−4 RD","−10 RD|−8 RD|−7 RD","−14 RD|−11 RD|−10 RD","−18 RD|−14 RD|−12 RD","−25 RD|−20 RD|−18 RD","−35 RD|−27 RD|−23 RD"],"Vale para um tipo de dano; cada tipo extra reduz 4. Imediata: o alvo faz TR e, passando, a negação cai pela metade. Ação Bônus reduz a negação em um valor igual ao nível."],
"Aumento de CD":["Ação Bônus",["+1 CD|–|–","+2 CD|+1 CD|–","+4 CD|+2 CD|+1 CD","+6 CD|+4 CD|+2 CD","+8 CD|+6 CD|+4 CD","+12 CD|+9 CD|+7 CD","Falha Garantida|+12 CD|+10 CD"],"Imediata vale só para o próximo feitiço de TR. Ação Comum soma nível − 1."],
"Prejuízo em Rolagem":["Ação Comum",["−1|–|–","−2|−1|–","−4|−2|−1","−6|−4|−2","−8|−6|−4","−12|−9|−7","Falha Garantida|−12|−10"],"Aplica-se a uma rolagem definida na criação (TR de Reflexos, ataque...). Imediata: o alvo faz TR e, passando, o prejuízo cai pela metade; Falha Garantida não permite TR."],
"Bônus em Teste de Ataque":["Ação Bônus",["+1|–|–","+2|+1|–","+4|+2|+1","+6|+4|+2","+9|+6|+4","Garantido|+9|+6","2 Garantidos|+12|+10"],"Imediata dura 1 rodada (um golpe só: ×1,5) e não sobe de ação. Duradoura e Sustentada ganham +2 por ação acima de Bônus. Garantido = acerto garantido em um golpe, sem crítico automático."],
"Alcance Corpo a Corpo":["Ação Bônus",["+3 m|+1,5 m|–","+6 m|+3 m|+1,5 m","+9 m|+4,5 m|+3 m","+12 m|+6 m|+4,5 m","+18 m|+9 m|+7,5 m","Cena|+15 m|+12 m","Global|+19,5 m|+15 m"],"Imediata vale para o próximo golpe. Golpeadores recebem metade. Cena = todo o mapa com linha direta; Global exige bom motivo narrativo."],
"Alcance a Distância":["Ação Bônus",["+6 m|+3 m|+1,5 m","+9 m|+6 m|+3 m","+12 m|+9 m|+6 m","+15 m|+12 m|+9 m","+21 m|+16,5 m|+12 m","Cena|+21 m|+15 m","Global|Mapa|+18 m"],"Imediata vale para o próximo golpe. Feitiços de dano especiais não recebem."]};
const FUND_DEF=[
 {k:"cruel",n:"Feitiço Cruel",d:"1 PE: +2 CD · 2 PE: +4 CD (feitiços com TR)."},
 {k:"distante",n:"Feitiço Distante",d:"2 PE: dobra alcance à distância (ou corpo a corpo → 9 m)."},
 {k:"duplicado",n:"Feitiço Duplicado",d:"2×nível PE (nv 0: 1): 2º alvo em dano de alvo único (1x/rodada)."},
 {k:"expansivo",n:"Feitiço Expansivo",d:"3 PE: área ×1,5 em feitiços de área."},
 {k:"potente",n:"Feitiço Potente",d:"2 PE: rerrola até Mod. atributo-chave dados de dano (mantém melhores)."},
 {k:"preciso",n:"Feitiço Preciso",d:"1 PE: +2 acerto · 2 PE: +4 acerto (feitiços com ataque)."},
 {k:"rapido",n:"Feitiço Rápido",d:"2×nível PE (nv 0: 1): reduz ação em 1 passo (1x/rodada · nv 6+)."}
];
const Feiticos=()=>{
  const ehET=f.esp==="Especialista em Técnica";
  const maxN=ehET?(nivel>=15?5:nivel>=11?4:nivel>=7?3:nivel>=4?2:1):(nivel>=17?5:nivel>=13?4:nivel>=9?3:nivel>=5?2:1),cota=2+(f.origem==="Inato"?1:0)+(ehET?nivel-1:Math.floor(nivel/2))+(nivel>=10?1:0)+(nivel>=20?1:0);
  // Implemento Marcial (Lutador p. 51, Especialista em Combate p. 65): +2 na CD no nível 4, +3 no 8, +4 no 16.
  const implemento=(f.esp==="Especialista em Combate"||f.esp==="Lutador")&&nivel>=4?2+(nivel>=8?1:0)+(nivel>=16?1:0):0;
  const cd=10+meio+B+M(f.chave)+implemento,sb=fm.fs||"bib",cat=fm.fc||"",nl=fm.fl==null?-1:fm.fl,q=(fm.fq||"").toLowerCase(),ft=fm.ft===undefined?({"Clã Gojo":"Ilimitado","Clã Inumaki":"Fala Amaldiçoada","Clã Kamo":"Manipulação Sanguínea (Kamo)","Clã Zenin":"Dez Sombras"}[f.cla]||""):fm.ft,tp=fm.tp||"";
  const fundApr=Array.isArray(f.fundamentos)?f.fundamentos:[];
  const dfLim=nivel>=12?3:2;
  const df=fm.df||{cruel:0,preciso:0,distante:false,duplicado:false,expansivo:false,potente:false,rapido:false};
  const setDf=p=>setFm({...fm,df:{...df,...p}});
  const togFund=k=>{const tem=fundApr.includes(k),nx=tem?fundApr.filter(x=>x!==k):[...fundApr,k];set("fundamentos",nx);if(tem&&df[k])setDf({[k]:k==="cruel"||k==="preciso"?0:false})};
  const bonCA=sp=>{
   if(!ehET||!sp||!sp.dano)return 0;
   const nv=num(sp.nv),m=M(f.chave);
   const base=nv===1||nv===2?m:nv===3?2*m:nv===4?2*m+nivel:nv===5?2*m+2*nivel:nv===6?3*m+3*nivel:0;
   if(!base)return 0;
   return sp.tipo==="alma"?Math.floor(base/2):base;
  };
  const danoComCA=(d,ca)=>ca&&d?String(d).trim()+(ca>0?"+":"")+ca:d;
  // Múltiplos Disparos é reconhecido pela nota que "Personalizar feitiço de dano" grava na descrição (vale para fichas já salvas).
  const multiD=sp=>{
   if(!sp||sp.tipo!=="atq")return null;
   const m=String(sp.d||"").match(/\[Personalização:[^\]]*?Múltiplos Disparos[^\]]*?(\d+) disparos de \d+d\d+[^\]]*?concentrado em um alvo: (\d+d\d+)/);
   if(!m)return null;
   const n=+m[1],x=String(sp.dano||"").trim().match(/^(\d+)d(\d+)$/);
   return {n,conc:x?(+x[1]*n)+"d"+x[2]:m[2]};
  };
  // Feitiço Focado, Foco no Poder do Clã Zenin (p. 31): 1 no nível 1 e mais 1 nos níveis 5, 10, 15 e 20.
  const ehZenin=f.origem==="Herdado"&&/Zenin/.test(f.cla||"");
  const focoMax=ehZenin?1+[5,10,15,20].filter(x=>nivel>=x).length:0;
  const focoUsado=f.spells.filter(x=>x.foco).length;
  const FOCOS={cd:"CD +"+B,dado:"+1 dado de dano",cura:"+1 dado de cura",alcance:"Alcance em dobro"};
  const focoDe=sp=>ehZenin&&sp&&FOCOS[sp.foco]?sp.foco:"";
  const maisUmDado=d=>String(d||"").replace(/(\d+)d(\d+)/,(t,n,l)=>(+n+1)+"d"+l);
  // Estamina e PE saem numa única atualização, calculada sobre o estado mais recente da ficha.
  const gastar=(custoEst,custoPE)=>setF(p=>{
   if((custoEst&&p.est[0]<custoEst)||(custoPE&&p.pe[0]<custoPE))return p;
   return {...p,...(custoEst?{est:[p.est[0]-custoEst,p.est[1]]}:{}),...(custoPE?{pe:[p.pe[0]-custoPE,p.pe[1]]}:{})};
  });
  const escM=(txt,mult)=>{const m=String(txt||"").match(/(\d+(?:[.,]\d+)?)\s*m/i);if(!m)return null;const v=parseFloat(m[1].replace(",","."))*mult;return String(Math.round(v*10)/10).replace(".",",")+" m"};
  const us=(id,pt)=>set("spells",f.spells.map(x=>x.id===id?{...x,...pt}:x));
  
  const marcarAcao=(acao,rapido)=>{
   let a=String(acao||"");
   if(rapido)a=/Completa/i.test(a)?"Comum":"Bônus";
   const ks=/Completa/i.test(a)?["comum","bonus"]:/Comum/i.test(a)?["comum"]:/Bônus/i.test(a)?["bonus"]:/Reação/i.test(a)?["reacao"]:/Movimento/i.test(a)?["mov"]:[];
   if(ks.length)setF(p=>({...p,acoes:{...(p.acoes||{}),...Object.fromEntries(ks.map(k=>[k,true]))}}));
  };
  const conj=(orig)=>{
   const foco=focoDe(orig);
   const sp={...orig};
   if((foco==="dado"&&orig.tipo!=="cura")||(foco==="cura"&&orig.tipo==="cura"))sp.dano=maisUmDado(orig.dano);
   if(foco==="alcance")sp.alcance=escM(orig.alcance,2)||orig.alcance;
   const c=num(sp.custo),pk=sp.rec==="Estamina"?"est":"pe",pool=f[pk],nvSp=num(sp.nv);
   const trmTec=(sp.tipo==="tec"||sp.tipo==="dom")?sp.d.match(/teste de resistência de (\w+)/i):null;
   const atqTec=(sp.tipo==="tec"||sp.tipo==="dom")&&/teste de ataque|rolagem de (?:Luta|Pontaria)|ataque de técnica/i.test(sp.d);
   const ehTR=sp.tipo==="tr"||sp.tipo==="area"||!!trmTec;
   const ehAtq=sp.tipo==="atq"||atqTec;
   const ehDano=["atq","tr","area","alma"].includes(sp.tipo);
   const ehAlvoUnico=["atq","tr","alma"].includes(sp.tipo);
   const dfNotas=[],dfAtivos=[];
   let extraPE=0,cdBon=0,atqBon=0;
   if(df.cruel>0&&ehTR&&fundApr.includes("cruel")){const p=df.cruel===2?2:1;extraPE+=p;cdBon=df.cruel===2?4:2;dfNotas.push("Feitiço Cruel (+"+cdBon+" CD · +"+p+" PE)");dfAtivos.push("cruel")}
   if(df.preciso>0&&ehAtq&&fundApr.includes("preciso")){const p=df.preciso===2?2:1;extraPE+=p;atqBon=df.preciso===2?4:2;dfNotas.push("Feitiço Preciso (+"+atqBon+" acerto · +"+p+" PE)");dfAtivos.push("preciso")}
   if(df.distante&&fundApr.includes("distante")){extraPE+=2;const d2=escM(sp.alcance,2),cac=/corpo|toque/i.test(sp.alcance||"");dfNotas.push("Feitiço Distante ("+(cac?"9 m":d2?"alcance "+d2:"alcance dobrado")+" · +2 PE)");dfAtivos.push("distante")}
   if(df.duplicado&&ehAlvoUnico&&fundApr.includes("duplicado")){const p=nvSp===0?1:2*nvSp;extraPE+=p;dfNotas.push("Feitiço Duplicado (2º alvo · +"+p+" PE · 1x/rodada)");dfAtivos.push("duplicado")}
   if(df.expansivo&&sp.tipo==="area"&&fundApr.includes("expansivo")){extraPE+=3;const a2=escM(sp.area,1.5);dfNotas.push("Feitiço Expansivo ("+(a2?"área "+a2:"área ×1,5")+" · +3 PE)");dfAtivos.push("expansivo")}
   if(df.potente&&ehDano&&fundApr.includes("potente")){extraPE+=2;const qd=Math.max(1,M(f.chave));dfNotas.push("Feitiço Potente (rerrole até "+qd+" dado(s) de dano · +2 PE)");dfAtivos.push("potente")}
   if(df.rapido&&fundApr.includes("rapido")&&nivel>=6&&/Completa|Comum/i.test(sp.acao||"")){const p=nvSp===0?1:2*nvSp;extraPE+=p;const ac2=/Completa/i.test(sp.acao||"")?"Ação Completa → Ação Comum":"Ação Comum → Ação Bônus";dfNotas.push("Feitiço Rápido ("+ac2+" · +"+p+" PE · 1x/rodada)");dfAtivos.push("rapido")}
   if(pk==="pe"){
    if(f.pe[0]<c+extraPE){mostrar({nome:sp.n,semD20:true,semTotal:true,total:0,partes:[],tag:"PE INSUFICIENTE",linhas:["Você tem "+f.pe[0]+" PE e o custo total é "+(c+extraPE)+(extraPE?" ("+c+" + "+extraPE+" de Fundamentos)":"")+". Nada foi gasto."]});return}
    gastar(0,c+extraPE);
   }else{
    if(pool[0]<c){mostrar({nome:sp.n,semD20:true,semTotal:true,total:0,partes:[],tag:"ESTAMINA INSUFICIENTE",linhas:["Você tem "+pool[0]+" e o custo é "+c+". Nada foi gasto."]});return}
    if(extraPE&&f.pe[0]<extraPE){mostrar({nome:sp.n,semD20:true,semTotal:true,total:0,partes:[],tag:"PE INSUFICIENTE",linhas:["Você tem "+f.pe[0]+" PE e o Domínio dos Fundamentos custa "+extraPE+" PE. Nada foi gasto."]});return}
    gastar(c,extraPE);
   }
   marcarAcao(sp.acao,dfAtivos.includes("rapido"));
   if(dfAtivos.length)setFm({...fm,df:{cruel:0,preciso:0,distante:false,duplicado:false,expansivo:false,potente:false,rapido:false}});
   const cdEf=cd+cdBon+(foco==="cd"?B:0);
   const ex=["Custo: "+c+" "+(pk==="est"?"Estamina":"PE")+(extraPE?" + "+extraPE+" PE (Fundamentos)":""),...(foco?["Feitiço Focado: "+FOCOS[foco]+(foco==="alcance"&&sp.alcance?" ("+sp.alcance+")":"")]:[]),...dfNotas];
   if(sp.tipo==="inv"){const x=parseShiki(sp),jaTem=(f.shiki||[]).filter(y=>y.base===sp.n).length;set("shiki",[...(f.shiki||[]),{...x,base:sp.n,n:sp.n+(jaTem?" ("+(jaTem+1)+")":"")}]);setTab("combate");setFm({...fm,cs:"shiki",...(dfAtivos.length?{df:{cruel:0,preciso:0,distante:false,duplicado:false,expansivo:false,potente:false,rapido:false}}:{})});return}
   if(sp.tipo==="tec"||sp.tipo==="dom"){const dd=[...new Set(sp.d.match(/\d+d\d+(?:\s?[+-]\s?\d+)?/g)||[])].slice(0,4).map(x=>{const r=rd(x.replace(/\s/g,""),false);return x+" → "+r.tot+"  "+r.txt.slice(Math.max(0,r.txt.indexOf("[")))});const ex2=[...ex,...(sp.reg?[sp.reg]:[]),...(trmTec?["CD "+cdEf+" — TR de "+trmTec[1]]:[]),...dd];
    if(atqTec)atacar("Técnica: "+sp.n,[["Mod. "+f.chave,M(f.chave)],["½ Nível",meio],["Treinamento",B],...(atqBon?[["Feitiço Preciso",atqBon]]:[])],null,f.margem,ex2);
    else mostrar({nome:"Técnica: "+sp.n,semD20:true,semTotal:true,total:0,partes:[],linhas:ex2.length>1?ex2:[...ex2,"Efeito aplicado. Veja a descrição."]});return}
   const ca=["atq","tr","area","alma"].includes(sp.tipo)?bonCA(sp):0;
   const md=ehET?multiD(sp):null,sCA=ca?(ca>0?"+":"")+ca:"";
   const exCA=md?[...ex,"Múltiplos Disparos: "+md.n+" disparos · esta rolagem vale para 1 disparo",...(ca?["Conjuração Aprimorada: "+sCA+" por disparo","Por disparo: "+danoComCA(sp.dano,ca),"Disparo concentrado (um alvo): "+danoComCA(md.conc,ca)+" — Conjuração Aprimorada "+sCA+" aplicada apenas uma vez"]:[])]
    :ca?[...ex,"Conjuração Aprimorada: "+sCA+(sp.tipo==="alma"?" (metade por Dano na Alma)":"")]:ex;
   if(sp.tipo==="atq")atacar("Feitiço: "+sp.n,[["Mod. "+f.chave,M(f.chave)],["½ Nível",meio],["Treinamento",B],...(atqBon?[["Feitiço Preciso",atqBon]]:[])],danoComCA(sp.dano,ca),f.margem,exCA);
   else if(sp.tipo==="tr"||sp.tipo==="area"){const r=rd(danoComCA(sp.dano,ca),false);mostrar({nome:"Feitiço: "+sp.n,semD20:true,total:r.tot,partes:[],linhas:[...exCA,"CD "+cdEf+" — TR de "+(sp.tr||"Fortitude")+": "+(sp.nv===0?"sucesso anula o dano":"sucesso reduz o dano à metade"),r.txt]})}
   else if(sp.tipo==="alma"&&sp.dano){const r=rd(danoComCA(sp.dano,ca),false);mostrar({nome:"Dano na Alma: "+sp.n,semD20:true,total:r.tot,partes:[],linhas:[...exCA,"Ignora PV temporários e RD; reduz vida máxima, atual e Integridade.",r.txt]})}
   else if(sp.tipo==="cura"){const r=rd(sp.dano,false);mostrar({nome:"Cura: "+sp.n,semD20:true,total:r.tot,partes:[],linhas:[...ex,"Recupera "+r.tot+" PV (sem Energia Reversa, vira PV temporários)",r.txt]})}
   else mostrar({nome:"Feitiço: "+sp.n,semD20:true,semTotal:true,total:0,partes:[],linhas:[...ex,sp.d||"Efeito aplicado.","CD "+cdEf+" (se exigir TR)"]})};
  const Linha=(b,mine)=>{const cl=classeDe(b),rt=b.rec==="Estamina"?"EST":"PE",pas=b.tipo==="passiva",nvT=b.tipo==="inv"?(b.grau||"Invocação"):b.tipo==="dom"?"Expansão":b.nv===6?"Técnica Máxima":"Nível "+(FEIT[b.nv]?FEIT[b.nv][0]:b.nv);
   const ca=["atq","tr","area","alma"].includes(b.tipo)?bonCA(b):0;
   const md=ehET&&ca?multiD(b):null;
   const info=[["Conjuração",b.acao],["Alcance",b.alcance],["Alvo",b.alvo],["Duração",b.dur],["Área",b.area],["Observação",b.reg],["Feitiço Focado",mine&&focoDe(b)?(b.foco==="cd"?"CD "+(cd+B):FOCOS[b.foco]):""]].filter(x=>x[1]);
   return <details key={b.id} className="group bg-fm-sf border border-fm-lin rounded-xl">
   <summary className="cursor-pointer flex items-center justify-between gap-2 p-3 min-h-[44px] list-none">
    <span className="flex items-center gap-2 min-w-0 flex-wrap"><span className="text-fm-acc2 group-open:rotate-180 transition-transform">▾</span><b className="text-white">{b.n}</b><ExecChip v={pas?"Passiva":b.acao}/>{mine&&focoDe(b)&&<span className="px-2 py-0.5 rounded-full bg-fm-acc text-white text-[11px]">Focado{b.foco==="cd"?" · CD "+(cd+B):""}</span>}</span>
    <span className="flex items-center gap-2 shrink-0">{!pas&&<span title={dicaSigla(rt)} className="text-sm font-bold text-fm-acc2 whitespace-nowrap tabular-nums">{b.custo} {rt}</span>}
     {mine&&<button className={"min-h-[44px] min-w-[44px] text-xl "+(b.fav?"text-fm-acc2":"text-gray-500")} aria-pressed={!!b.fav} aria-label={"Favoritar "+b.n} title={b.fav?"Desafixar do topo":"Fixar no topo"} onClick={ev=>{ev.preventDefault();us(b.id,{fav:!b.fav})}}>{b.fav?"★":"☆"}</button>}
     {mine?(pas?<span className="text-xs text-gray-500">sempre ativa</span>:<button className={PRI+" min-h-[44px] px-4"} onClick={ev=>{ev.preventDefault();conj(b)}}>Usar</button>)
      :<button title="Adicionar aos meus Feitiços" aria-label="Adicionar aos meus Feitiços" className="w-11 h-11 rounded-xl bg-fm-acc hover:bg-fm-acc2 text-white text-xl leading-none transition-colors" onClick={ev=>{ev.preventDefault();addSp(b);UI.toast('"'+b.n+'" adicionado a Meus Feitiços.')}}>+</button>}</span></summary>
   <div className="px-3 pb-4 space-y-3 text-sm text-gray-300">
    <div className="flex flex-wrap gap-1">
     <span className={"px-2 py-0.5 rounded-full border text-[11px] font-semibold "+BADGE[cl]}>{cl}</span>
     {b.tec&&<span className="px-2 py-0.5 rounded-full bg-fm-sf2 text-[11px]">{b.tec}</span>}
     <span className="px-2 py-0.5 rounded-full bg-fm-sf2 text-[11px] tabular-nums">{nvT}</span>
     <span className="px-2 py-0.5 rounded-full bg-fm-sf2 text-[11px]">{TIPOT[b.tipo]||b.c}</span>
     {ca!==0&&<span className="px-2 py-0.5 rounded-full bg-fm-sf2 text-[11px] text-fm-acc2 tabular-nums">Conj. Aprimorada {ca>0?"+":""}{ca}{md?" por disparo":""}</span>}
    </div>
    {md&&<div className="bg-fm-sf2 rounded-lg p-3 text-xs text-fm-acc2 space-y-1 tabular-nums">
     <p><b>Por disparo ({md.n} disparos):</b> {danoComCA(b.dano,ca)}</p>
     <p><b>Disparo concentrado (um alvo):</b> {danoComCA(md.conc,ca)}</p>
     <p className="text-gray-400">No disparo concentrado, a Conjuração Aprimorada ({ca>0?"+":""}{ca}) é aplicada apenas uma vez.</p>
    </div>}
    {info.length>0&&<dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs bg-fm-sf2 rounded-lg p-3">{info.map(([a,v])=><div key={a}><dt className="inline text-gray-500">{a}: </dt><dd className="inline text-gray-200">{v}</dd></div>)}</dl>}
    <p className="leading-relaxed whitespace-pre-line">{b.d}</p>
    {mine&&<div className="space-y-3 text-xs text-gray-400 border-t border-fm-lin pt-3">
     <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      <label className={LB}>Classe<select className="w-full" value={cl} onChange={e=>us(b.id,{classe:e.target.value})}>{CLASSES.map(c=><option key={c}>{c}</option>)}</select></label>
      <label className={LB}>Custo<input type="number" className="w-full no-spin text-center tabular-nums" value={b.custo} onChange={e=>us(b.id,{custo:e.target.value})}/></label>
      <label className={LB}>Recurso<select className="w-full" value={b.rec||"PE"} onChange={e=>us(b.id,{rec:e.target.value})}><option>PE</option><option>Estamina</option></select></label>
      <label className={LB}>Conjuração<input className="w-full" value={b.acao||""} onChange={e=>us(b.id,{acao:e.target.value})}/></label>
      <label className={LB}>Alcance<input className="w-full tabular-nums" value={b.alcance||""} onChange={e=>us(b.id,{alcance:e.target.value})}/></label>
      {(b.tipo==="tr"||b.tipo==="atq"||b.tipo==="area"||b.tipo==="alma"||b.tipo==="cura")&&<label className={LB}>Dano/Efeito<input className="w-full tabular-nums" value={b.dano||""} onChange={e=>us(b.id,{dano:e.target.value})}/></label>}
     </div>
     {ehZenin&&<label className={LB}>Feitiço Focado ({focoUsado}/{focoMax})<select className="w-full min-h-[44px]" value={b.foco||""} disabled={!b.foco&&focoUsado>=focoMax} onChange={e=>us(b.id,{foco:e.target.value})}><option value="">Não focado</option>{Object.entries(FOCOS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>}
     <label className={LB}>Descrição<textarea className="w-full bg-fm-sf2 border border-fm-lin rounded-lg p-2 text-sm" rows="3" value={b.d||""} onChange={e=>us(b.id,{d:e.target.value})}/></label>
     <button className="text-red-300 min-h-[44px]" onClick={()=>set("spells",f.spells.filter(x=>x.id!==b.id))}>Remover</button></div>}
   </div></details>};
  const tpOk=b=>!tp||(tp==="pas"?b.tipo==="passiva":tp==="dom"?b.tipo==="dom":tp==="inv"?b.tipo==="inv":b.tipo!=="passiva"&&b.tipo!=="dom"&&b.tipo!=="inv");
  const lista=BIB.filter(b=>(!ft||b.tec===ft)&&tpOk(b)&&(nl<0||b.nv===nl)&&(!q||b.n.toLowerCase().includes(q)||b.d.toLowerCase().includes(q))).sort((a,b)=>a.nv-b.nv);
  const meus=f.spells.filter(b=>(!fm.ft||b.tec===fm.ft)&&tpOk(b)&&(nl<0||b.nv===nl)&&(!q||b.n.toLowerCase().includes(q))).sort((a,b)=>(!!b.fav-!!a.fav)||a.nv-b.nv);
  const Chip=(on,t,fn)=><button key={t} onClick={fn} className={"px-3 min-h-[36px] rounded-full text-xs transition-colors "+(on?"bg-fm-acc text-white":"bg-fm-sf2 text-gray-300 hover:bg-fm-lin")}>{t}</button>;
  const nvv=nf?num(nf.nv):0;
  const dfQtAtivos=Object.values(df).filter(Boolean).length;
  return <div className="space-y-4">
   <div className="grid grid-cols-2 gap-1 p-1 bg-fm-sf border border-fm-lin rounded-full">{[["bib","Biblioteca"],["meus","Meus Feitiços ("+f.spells.length+")"]].map(([k,n])=><button key={k} onClick={()=>setFm({...fm,fs:k})} className={"min-h-[44px] rounded-full text-sm font-semibold transition-colors "+(sb===k?"bg-fm-acc text-white":"text-gray-300 hover:bg-fm-sf2")}>{n}</button>)}</div>
   <div className="flex flex-wrap items-end justify-between gap-3">
    <label className={LB+" text-sm text-gray-300"}>Atributo-chave <select className="min-h-[44px]" value={f.chave} onChange={e=>set("chave",e.target.value)}>{ATTRS.map(([k])=><option key={k}>{k}</option>)}</select><span className="text-xs text-gray-500 tabular-nums">Cota base: {f.spells.length}/{cota} · níveis liberados 0–{maxN}{ehET?" · Conj. Aprimorada ativa":""}</span></label>
    <div className="flex items-center gap-2"><span className="text-xs text-gray-400 font-bold" title={dicaSigla("CD")}>CD DE FEITIÇOS</span><span className="rounded-lg bg-fm-sf2 px-3 py-2 font-bold tabular-nums">{cd}</span><button className={BTN+" min-h-[44px]"} onClick={()=>setNf(nf?null:{classe:"Técnica Inata",n:"",nv:1,tipo:"tr",tr:"Fortitude",d:"",acao:"Ação Comum",dur:"Instantânea",...defFe(1,"tr")})}>{nf?"Cancelar":"Novo Feitiço"}</button></div>
   </div>
   {ctx.controles}
   {(ehET||fundApr.length>0)&&<details className={CARD+" p-3 text-xs"} open={dfQtAtivos>0?true:undefined}>
    <summary className="cursor-pointer min-h-[36px] flex items-center justify-between gap-2 font-semibold text-sm">
     <span>Domínio dos Fundamentos <span className="text-xs font-normal text-gray-400 tabular-nums">({fundApr.length}/{ehET?dfLim:fundApr.length} aprendidos)</span></span>
     {dfQtAtivos>0&&<span className="px-2 py-0.5 rounded-full bg-fm-acc text-white text-[11px] tabular-nums">{dfQtAtivos} ativo(s)</span>}
    </summary>
    <div className="mt-3 space-y-3">
     {fundApr.length>0&&<div className="space-y-2">
      <div className="text-[11px] text-gray-400 font-semibold">Aplicar no próximo "Usar":</div>
      <div className="flex flex-wrap gap-1.5">
       {fundApr.includes("cruel")&&<>{Chip(df.cruel===1,"Cruel +2 CD (1 PE)",()=>setDf({cruel:df.cruel===1?0:1}))}{Chip(df.cruel===2,"Cruel +4 CD (2 PE)",()=>setDf({cruel:df.cruel===2?0:2}))}</>}
       {fundApr.includes("preciso")&&<>{Chip(df.preciso===1,"Preciso +2 acerto (1 PE)",()=>setDf({preciso:df.preciso===1?0:1}))}{Chip(df.preciso===2,"Preciso +4 acerto (2 PE)",()=>setDf({preciso:df.preciso===2?0:2}))}</>}
       {fundApr.includes("distante")&&Chip(df.distante,"Distante (2 PE)",()=>setDf({distante:!df.distante}))}
       {fundApr.includes("duplicado")&&Chip(df.duplicado,"Duplicado (2×nv PE)",()=>setDf({duplicado:!df.duplicado}))}
       {fundApr.includes("expansivo")&&Chip(df.expansivo,"Expansivo ×1,5 (3 PE)",()=>setDf({expansivo:!df.expansivo}))}
       {fundApr.includes("potente")&&Chip(df.potente,"Potente (2 PE)",()=>setDf({potente:!df.potente}))}
       {fundApr.includes("rapido")&&nivel>=6&&Chip(df.rapido,"Rápido (2×nv PE)",()=>setDf({rapido:!df.rapido}))}
       {dfQtAtivos>0&&<button className="px-2 min-h-[36px] text-gray-400 hover:text-white" onClick={()=>setDf({cruel:0,preciso:0,distante:false,duplicado:false,expansivo:false,potente:false,rapido:false})}>Limpar</button>}
      </div>
     </div>}
     <details>
      <summary className="cursor-pointer min-h-[36px] flex items-center text-gray-400">Escolher Mudanças de Fundamento aprendidas (p. 78–79)</summary>
      <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
       {FUND_DEF.map(x=>{const bloq=x.k==="rapido"&&nivel<6&&!fundApr.includes(x.k);return <label key={x.k} className={"flex items-start gap-2 p-2 rounded-lg bg-fm-sf2 "+(bloq?"opacity-50":"")}>
        <input type="checkbox" style={{minWidth:"auto"}} className="mt-0.5" disabled={bloq} checked={fundApr.includes(x.k)} onChange={()=>togFund(x.k)}/>
        <span><b className="text-gray-200">{x.n}</b><span className="block text-[11px] text-gray-400">{x.d}</span></span>
       </label>})}
      </div>
     </details>
    </div>
   </details>}
   {nf&&<section className={CARD+" space-y-3 p-4"}>
    <b>Novo Feitiço</b>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-gray-400">
     <label className={LB+" col-span-2 sm:col-span-3"}>Nome do Feitiço<input className="w-full min-h-[44px] text-base" placeholder="Nome do Feitiço" value={nf.n} onChange={e=>setNf({...nf,n:e.target.value})}/></label>
     <label className={LB}>Nível<select className="w-full" value={nf.nv} onChange={e=>setNf({...nf,nv:e.target.value,...defFe(num(e.target.value),nf.tipo)})}>{FEIT.map((t,i)=><option key={i} value={i}>Nível {t[0]}</option>)}</select></label>
     <label className={LB+" col-span-2 sm:col-span-1"}>Tipo<select className="w-full" value={nf.tipo} onChange={e=>setNf({...nf,tipo:e.target.value,...defFe(nvv,["golp","alma","pass","esp","exp"].includes(e.target.value)?"util":e.target.value)})}><option value="tr">Dano — alvo único (TR)</option><option value="atq">Dano — alvo único (ataque)</option><option value="area">Dano — área</option><option value="cura">Curativo</option><option value="aux">Auxiliar</option><option value="marcial">Técnica Marcial</option><option value="exp">Expansão de Domínio</option><option value="golp">Golpeador</option><option value="alma">Dano na Alma</option><option value="pass">Passivo</option><option value="esp">Especial (item, shikigami, transformação, invisibilidade)</option><option value="util">Outro / utilitário</option></select></label>
     <label className={LB}>Classe<select className="w-full" value={nf.classe} title="Classe do Feitiço" onChange={e=>setNf({...nf,classe:e.target.value})}>{CLASSES.map(c=><option key={c}>{c}</option>)}</select></label>
     {(nf.tipo==="tr"||nf.tipo==="area")&&<label className={LB}>Teste de resistência<select className="w-full" value={nf.tr} onChange={e=>setNf({...nf,tr:e.target.value})}>{COND_TR.map(t=><option key={t}>{t}</option>)}</select></label>}
     <label className={LB}>Custo<input type="number" className="w-full no-spin text-center tabular-nums" value={nf.custo} onChange={e=>setNf({...nf,custo:e.target.value})}/></label>
     <label className={LB}>Recurso<select className="w-full" value={nf.rec} onChange={e=>setNf({...nf,rec:e.target.value})}><option>PE</option><option>Estamina</option></select></label>
     <label className={LB}>Dano/Efeito<input className="w-full tabular-nums" value={nf.dano} onChange={e=>setNf({...nf,dano:e.target.value})}/></label>
     <label className={LB}>Ação<select className="w-full" value={nf.acao} onChange={e=>setNf({...nf,acao:e.target.value})}>{["Ação Comum","Ação Bônus","Reação","Ação Completa","Ação Livre"].map(a=><option key={a}>{a}</option>)}</select></label>
     <label className={LB}>Alcance<input className="w-full tabular-nums" value={nf.alcance} onChange={e=>setNf({...nf,alcance:e.target.value})}/></label>
     <label className={LB}>Duração<input className="w-full" value={nf.dur} onChange={e=>setNf({...nf,dur:e.target.value})}/></label>
    </div>
    <label className={LB+" text-xs text-gray-400"}>Descrição e efeitos<textarea className="w-full bg-fm-sf2 border border-fm-lin rounded-lg p-2 text-sm" rows="3" placeholder="Descrição e efeitos" value={nf.d} onChange={e=>setNf({...nf,d:e.target.value})}/></label>
    {["tr","atq","area"].includes(nf.tipo)&&(()=>{
const nvx=num(nf.nv),bd=defFe(nvx,nf.tipo),mm=(bd.dano||"").match(/^(\d+)d(\d+)/);if(!mm)return null;
const cx=nf.cx||{ac:"Ação Comum",tr:0,c:[0,0,0,0],m:"",sg:-1,emp:0,dis:2,ct:"Sustentado",ig:false,md:false},up=p=>setNf({...nf,cx:{...cx,...p}}),area=nf.tipo==="area",
 fl=v=>parseFloat(String(v).replace(",",".")),fmt=v=>String(Math.round(v*10)/10).replace(".",","),
 NC=["Fraca","Média","Forte","Extrema"],DR=[1,3,5,8],SG=["2d6","3d8","4d10","6d10"],perm=[-1,0,1,2,3,3,3][nvx],maxC=Math.min(nvx,5),
 DUR=[null,["1","-","-","-"],["2","1","-","-"],["3","2","1","-"],["4","3","2","1"],["5","4","3","1"],["Cena","5","4","1"]][nvx]||[],
 m=cx.m||"",dest=m==="Destrutivo",cat=m==="Cataclísmico",cont=m==="Dano Contínuo",mult=m==="Múltiplos Disparos",vamp=m==="Vampírico",ritual=dest||cat,
 totC=cx.c.reduce((a,b)=>a+b,0)+(cx.sg>=0?1:0),
 dAc=ritual||cx.ac==="Ação Completa"?nvx:cx.ac==="Ação Bônus"?-(1+nvx):0,
 dCust=(ritual?0:dAc)+(cat?0:cx.tr),
 dEsp=dest?nvx-(cx.ig?4:0)-(cx.md?2:0):cat?Math.floor(1.5*nvx):cont&&!area?-nvx:vamp?-nvx:0,
 dCond=cat?0:cx.c.reduce((a,n,k)=>a+n*DR[k],0)+(cx.sg>=0?DR[cx.sg]:0)+cx.emp,
 dados=+mm[1]+dAc+(cat?0:cx.tr)+dEsp-dCond,
 alc=fl(bd.alcance)-(cat?0:6*cx.tr),ar=area&&bd.area?(fl(bd.area)-1.5*(cat?0:cx.tr))*(dest?1.5:1):null,
 acao=ritual?"Ritual Estendido":cx.ac,av=[];
if(dest&&(nvx<4||!area))av.push("Destrutivo: só nível 4 ou superior e sempre em área.");
if(cat&&(nvx<5||!area))av.push("Cataclísmico: só nível 5 ou superior e sempre em área.");
if(cont&&nvx<1)av.push("Dano contínuo: nível 1 ou superior.");
if(mult&&nf.tipo!=="atq")av.push("Múltiplos Disparos: sempre teste de ataque e nunca em área.");
if(vamp&&cx.ac==="Ação Bônus")av.push("Vampírico: Ação Comum ou superior.");
if(dest&&cx.md&&nvx<5)av.push("Morte Direta: só nível 5 ou Técnica Máxima.");
if(!dest&&(cx.ig||cx.md))av.push("Ignorar Resistências e Morte Direta são só de feitiços Destrutivos.");
if(Math.abs(dCust)>1+nvx)av.push("Ação e troca de aspectos mudam no máximo "+(1+nvx)+" dado(s) (limite 1 + nível).");
if(dados<1)av.push("O feitiço precisa causar ao menos 1 dado de dano.");
if(alc<1.5&&!cat)av.push("Alcance mínimo de 1,5 m.");
if(area&&ar!=null&&ar<1.5)av.push("Área mínima de 1,5 m.");
if(!cat&&totC>maxC)av.push("No máximo "+maxC+" condição(ões) neste nível.");
if(cx.sg>perm||cx.c.some((n,k)=>n&&k>perm))av.push("Há condição forte demais para o nível do feitiço.");
const cD=Math.floor(dados/2),dis=Math.min(Math.max(2,cx.dis),nvx+1),porTiro=Math.max(1,Math.floor(dados/dis));
if(mult&&dis>nvx+1)av.push("No máximo nível + 1 disparos.");
const ok=!av.length,aplicar=()=>{const ct=[...cx.c.map((n,k)=>n?n+"x "+NC[k]+" ("+(DUR[k]==="-"?"—":DUR[k]==="Cena"?"cena":DUR[k]+" rod.")+")":""),cx.sg>=0?"Sangramento "+NC[cx.sg]+" ("+SG[cx.sg]+" por rodada, até passar no TR"+(cx.sg===3?" com sucesso crítico":"")+")":""].filter(Boolean).join(", ");
const ex=[m?"Feitiço "+m+" de Nível "+nvx:"",dest&&cx.ig?"ignora resistências e RD":"",dest&&cx.md?"Morte Direta":"",dest?"TR com desvantagem; área vira terreno difícil":"",cat?"área: toda a cena; raio de 45 m vira terreno difícil; ignora resistências e RD; 1/3 do dano (≈"+Math.floor(dados*(+mm[2]+1)/2/3)+") vira perda de vida em você; requisito Difícil ou maior":"",cont?"dano contínuo de "+cD+"d"+mm[2]+" por rodada ("+cx.ct+(cx.ct==="Sustentado"?", custo "+nvx+" PE por turno":"")+"); não acumula"+(area?"; área nociva para quem estiver nela no início do turno":""):"",mult?dis+" disparos de "+porTiro+"d"+mm[2]+" (alvos distintos); concentrado em um alvo: "+porTiro*dis+"d"+mm[2]+" sem testes extras; conta como área":"",vamp?"cura 1/3 do dano causado (PV temporários se não tiver Energia Reversa); 1x por rodada":"",cx.tr&&!cat?"alcance "+(cx.tr>0?"−":"+")+Math.abs(cx.tr*6)+" m por "+(cx.tr>0?"+":"")+cx.tr+" dado(s)":"",cx.emp?"empurra "+6*cx.emp+" m (TR reduz à metade)":"",ct?"condições: "+ct+". TR na mesma CD ao fim de cada turno do alvo para se livrar":""].filter(Boolean).join("; ");
setNf({...nf,dano:(mult?porTiro:dados)+"d"+mm[2],alcance:cat?"Cena":fmt(alc)+" m",area:cat?"Toda a cena":area&&ar!=null?fmt(ar)+" m":nf.area,acao:acao==="Ritual Estendido"?"Ritual Estendido":cx.ac,d:(nf.d||"").replace(/\n?\[Personalização:[^\]]*\]/,"")+"\n[Personalização: "+acao+(ex?"; "+ex:"")+"]"})};
return <details className={CALC}><summary className={SUM}>Personalizar feitiço de dano (p. 207 a 215)</summary>
<div className="space-y-3 mt-2"><div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end"><label className={LB}>Tipo especial <select className={SEL} value={m} onChange={e=>up({m:e.target.value})}>{["","Destrutivo","Cataclísmico","Dano Contínuo","Múltiplos Disparos","Vampírico"].map(x=><option key={x} value={x}>{x||"Comum"}</option>)}</select></label>
{!ritual&&<label className={LB}>Ação <select className={SEL} value={cx.ac} onChange={e=>up({ac:e.target.value})}>{["Ação Comum","Ação Completa","Ação Bônus"].map(a=><option key={a}>{a}</option>)}</select></label>}
{cont&&<label className={LB}>Duração <select className={SEL} value={cx.ct} onChange={e=>up({ct:e.target.value})}><option>Sustentado</option><option>Concentrado</option></select></label>}
{mult&&<label className={LB}>Disparos <input type="number" min="2" max={nvx+1} className={NUM} value={cx.dis} onChange={e=>up({dis:num(e.target.value)})}/></label>}</div>
{dest&&<div className="flex flex-wrap gap-4"><label className="flex items-center gap-2"><input type="checkbox" style={{minWidth:"auto"}} checked={cx.ig} onChange={e=>up({ig:e.target.checked})}/> Ignorar Resistências (−4 dados)</label><label className="flex items-center gap-2"><input type="checkbox" style={{minWidth:"auto"}} checked={cx.md} onChange={e=>up({md:e.target.checked})}/> Morte Direta (−2 dados)</label></div>}
{!cat&&<><div className="flex flex-wrap items-center gap-2"><span>Trocar alcance{area?" e área":""} por dano:</span><button className={SB} onClick={()=>up({tr:cx.tr-1})}>−</button><b className="tabular-nums">{cx.tr>0?"+":""}{cx.tr} dado(s)</b><button className={SB} onClick={()=>up({tr:cx.tr+1})}>+</button></div>
<div className="space-y-1"><span>Condições (reduzem 1, 3, 5 e 8 dados):</span><div className="grid grid-cols-4 gap-2">{NC.map((n,k)=><label key={k} className={LB+" items-center "+(k>perm?"opacity-40":"")}>{n} <input type="number" min="0" className={NUM} disabled={k>perm} value={cx.c[k]} onChange={e=>up({c:cx.c.map((v,i)=>i===k?Math.max(0,num(e.target.value)):v)})}/></label>)}</div></div>
<div className="grid grid-cols-2 gap-3 items-end"><label className={LB}>Sangramento <select className={SEL} value={cx.sg} onChange={e=>up({sg:+e.target.value})}><option value={-1}>nenhum</option>{NC.map((n,k)=><option key={k} value={k} disabled={k>perm}>{n} ({SG[k]})</option>)}</select></label><label className={LB}>Empurrar (dados reduzidos): <span className="flex items-center gap-2"><input type="number" min="0" className={NUM} value={cx.emp} onChange={e=>up({emp:Math.max(0,num(e.target.value))})}/> <span className="tabular-nums">= {6*cx.emp} m</span></span></label></div></>}
<p className="text-gray-400">1 dado = +2 de acerto = 6 m de alcance = +1 CD. Duração padrão das condições: {DUR.length?NC.map((n,k)=>DUR[k]!=="-"?n+" "+DUR[k]:"").filter(Boolean).join(" · "):"nível 0 não aplica condições"}. Sangramento só termina com sucesso no TR (crítico no extremo). Feitiços especiais não se combinam entre si.</p>
<div className={RES+" tabular-nums"}>Resultado: <b>{mult?porTiro:dados}d{mm[2]}</b>{mult&&<> por disparo ({dis} alvos; concentrado {porTiro*dis}d{mm[2]})</>}{cont&&<> + {cD}d{mm[2]}/rodada</>} · alcance <b>{cat?"Cena":fmt(alc)+" m"}</b>{area&&ar!=null&&<> · área <b>{cat?"toda a cena":fmt(ar)+" m"}</b></>} · {acao}{totC>0&&!cat&&<> · {totC} condição(ões)</>}</div>
{av.map((x,i)=><p key={i} className="text-red-300">{x}</p>)}
<button className={PRI+" min-h-[44px] w-full sm:w-auto"} disabled={!ok} onClick={aplicar}>Aplicar ao feitiço</button></div></details>})()}
{nf.tipo==="aux"&&(()=>{const nvx=num(nf.nv),cx=nf.ax||{e:"Aumento de Defesa",du:0,ac:null,ex:0},ef=EFX[cx.e],row=(ef[1][nvx]||"–|–|–").split("|"),v=row[cx.du]||"–",up=p=>setNf({...nf,ax:{...cx,...p}}),
DU=["Imediata","Duradoura","Sustentada"],sus=nvx<=2?1:2,ok=v!=="–"&&!(nvx===0&&cx.du>0),conc=Math.ceil(nvx/2);
const aplicar=()=>setNf({...nf,dano:v,acao:ef[0],dur:cx.du===1?"Até "+(1+nvx)+" rodada(s)":cx.du===2?"Sustentada ("+sus+" PE por rodada)":"Imediata",d:(nf.d||"").replace(/\n?\[Auxiliar:[^\]]*\]/,"")+"\n[Auxiliar: "+cx.e+" ("+DU[cx.du]+") = "+v+"; conjuração padrão: "+ef[0]+"]"});
return <details className={CALC}><summary className={SUM}>Calculadora de feitiço auxiliar (p. 216 a 227)</summary><div className="space-y-3 mt-2">
<div className="grid sm:grid-cols-2 gap-3"><label className={LB}>Efeito<select className={SEL} value={cx.e} onChange={e=>up({e:e.target.value})}>{Object.keys(EFX).map(k=><option key={k}>{k}</option>)}</select></label><label className={LB}>Duração<select className={SEL} value={cx.du} onChange={e=>up({du:+e.target.value})}>{DU.map((d,i)=><option key={i} value={i}>{d}</option>)}</select></label></div>
<div className={RES}>Nível {FEIT[nvx][0]} · {DU[cx.du]}: <b>{v}</b> · conjuração padrão {ef[0]}{cx.du===1&&<> · dura até {1+nvx} rodada(s)</>}{cx.du===2&&<> · custo de sustentação {sus} PE por rodada (só um sustentado por vez)</>}</div>
{!ok&&<p className="text-red-300">Esta combinação de nível e duração não existe na tabela do livro.</p>}
<p className="text-gray-400">{ef[2]}</p>
<p className="text-gray-400">Duradoura: o bônus é ajustado pela fórmula do livro, bônus ÷ (rodadas − metade do nível arredondada para cima). Mais de um alvo divide o bônus; o requisito de Concentração acrescenta {conc} alvo(s) (metade do nível) ou um efeito extra do mesmo nível. Alcance Próprio, ou Ação Completa sem outros aumentos, dá PE extra para montar efeitos (nível, ou o dobro do nível). Vários efeitos: some os níveis até o custo do feitiço ({FEIT[nvx][1]} PE); nível 0 conta como 1 PE. Permutativos: reduzir um aspecto até o bônus original (−2 em perícia = +1 em outra; −2 Defesa = +1 RD; −3 de acerto = +1 de margem).</p>
<button className={PRI+" min-h-[44px] w-full sm:w-auto"} disabled={!ok} onClick={aplicar}>Aplicar ao feitiço</button></div></details>})()}
{nf.tipo==="cura"&&(()=>{const nvx=num(nf.nv),cx=nf.cu||{ar:false,tr:0,c:[0,0,0,0]},up=p=>setNf({...nf,cu:{...cx,...p}}),b=CURA[nvx],m=b&&b[cx.ar?1:0]?b[cx.ar?1:0].match(/^(\d+)d(\d+)/):null;if(!m)return <p className="text-xs text-gray-400">Feitiços de nível 0 não curam por padrão.</p>;
const DR=[1,3,5,8],NC=["Fraca","Média","Forte","Extrema"],perm=[-1,0,1,2,3,3,3][nvx],dCond=cx.c.reduce((a,n,k)=>a+n*DR[k],0),dados=+m[1]+cx.tr-dCond,alc=parseFloat(String(nf.alcance||"0").replace(",","."))-6*cx.tr,av=[];
if(dados<1)av.push("A cura precisa ter ao menos 1 dado.");if(cx.c.some((n,k)=>n&&k>perm))av.push("Há condição forte demais para o nível do feitiço.");
const aplicar=()=>setNf({...nf,dano:dados+"d"+m[2],d:(nf.d||"").replace(/\n?\[Cura:[^\]]*\]/,"")+"\n[Cura: "+(cx.ar?"área/múltiplos alvos":"alvo único")+(cx.tr?"; alcance "+(cx.tr>0?"−":"+")+Math.abs(6*cx.tr)+" m por "+(cx.tr>0?"+":"")+cx.tr+" dado(s)":"")+(cx.c.some(Boolean)?"; remove condições: "+cx.c.map((n,k)=>n?n+"x "+NC[k]:"").filter(Boolean).join(", "):"")+"]"});
return <details className={CALC}><summary className={SUM}>Calculadora de feitiço curativo (p. 228)</summary><div className="space-y-3 mt-2">
<div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-2"><input type="checkbox" style={{minWidth:"auto"}} checked={cx.ar} onChange={e=>up({ar:e.target.checked})}/> Área / vários alvos</label><span>Trocar alcance por cura:</span><button className={SB} onClick={()=>up({tr:cx.tr-1})}>−</button><b className="tabular-nums">{cx.tr>0?"+":""}{cx.tr} dado(s)</b><button className={SB} onClick={()=>up({tr:cx.tr+1})}>+</button></div>
<div className="space-y-1"><span>Condições removidas (reduzem 1, 3, 5 e 8 dados):</span><div className="grid grid-cols-4 gap-2">{NC.map((n,k)=><label key={k} className={LB+" items-center "+(k>perm?"opacity-40":"")}>{n} <input type="number" min="0" className={NUM} disabled={k>perm} value={cx.c[k]} onChange={e=>up({c:cx.c.map((v,i)=>i===k?Math.max(0,num(e.target.value)):v)})}/></label>)}</div></div>
<div className={RES+" tabular-nums"}>Cura: <b>{dados}d{m[2]}</b> · alcance {Math.round(alc*10)/10} m · Ação Comum</div>
<p className="text-gray-400">Só cura PV quem tem a aptidão Energia Reversa; sem ela a cura vira PV temporários acumuláveis. 1 dado = 6 m de alcance, como nos feitiços ofensivos.</p>
{av.map((x,i)=><p key={i} className="text-red-300">{x}</p>)}<button className={PRI+" min-h-[44px] w-full sm:w-auto"} disabled={av.length>0} onClick={aplicar}>Aplicar ao feitiço</button></div></details>})()}
{["golp","alma","pass","esp"].includes(nf.tipo)&&(()=>{const nvx=num(nf.nv),sx=nf.sx||{p:0,s:0,g:1},up=p=>setNf({...nf,sx:{...sx,...p}}),fl=v=>parseFloat(String(v).replace(",",".")),fmt=v=>String(Math.round(v*10)/10).replace(".",","),
TX=nvx>5?"Técnica Máxima":"Nível "+nvx,nota=(k,t)=>(nf.d||"").replace(new RegExp("\\n?\\["+k+":[^\\]]*\\]"),"")+"\n["+k+": "+t+"]";let body=null,res="",av=[];
if(nf.tipo==="golp"){const D=["1d4","2d6","5d6","7d8","10d10","14d12","18d12"][nvx],mm=D.match(/^(\d+)d(\d+)/),gmax=nvx>=3?Math.min(nvx-1,4):1,g=Math.min(Math.max(1,sx.g),gmax),por=Math.max(1,Math.floor(+mm[1]/g)),pre=nvx>5?2:3,alc="Restante do Movimento + "+fmt(1.5*nvx)+" m";
res=g+" golpe(s) de "+por+"d"+mm[2]+" adicional (Após Ataque, não multiplica no crítico) · alcance "+alc+(g>1?" · acerto −"+pre+" cumulativo por golpe após o primeiro":"");
body=<><p>Dano adicional total: <b>{D}</b>. Sempre teste de ataque (ação Atacar, com golpe desarmado ou arma). Ação Comum ou Completa, 1x por rodada. Não reduz alcance, mas pode trocar dados por CD. Acumula com auxiliares de dano adicional.</p>{gmax>1&&<label className={LB}>Golpes (máx. {gmax}) <input type="number" min="1" max={gmax} className={NUM} value={g} onChange={e=>up({g:num(e.target.value)})}/></label>}</>;
var ap=()=>setNf({...nf,dano:por+"d"+mm[2],alcance:alc,acao:"Ação Comum",d:nota("Golpeador",res)})}
else if(nf.tipo==="alma"){const D=["1d6","2d6","4d8","7d8","8d10","12d10","16d12"][nvx],al=fl(defFe(nvx,"tr").alcance)/2;res=D+" de dano na alma · alcance "+fmt(al)+" m · alvo único";
body=<><p>Dano na alma: <b>{D}</b>. Ignora PV temporários, RD e outros efeitos e reduz vida máxima, vida atual e Integridade. Nunca em área. Trabalha como feitiço de dano na criação (Ação Completa +dados, alcance por dados), mas aumentos que não venham da criação valem pela metade. Alcance base é metade do alvo único.</p>{nvx===1&&<p className="text-amber-300">Atenção: no livro o nível 1 aparece como "2d6 (Média 14)"; a média 14 corresponderia a 4d6. Confirme com o texto oficial.</p>}<p className="text-gray-400">A técnica precisa permitir dano na alma, e o Narrador deve evitar mais de um personagem com essa capacidade.</p></>;
var ap=()=>setNf({...nf,dano:D,alcance:fmt(al)+" m",d:nota("Dano na Alma",res)})}
else if(nf.tipo==="pass"){const PS=[["Dano adicional durante o ataque",["1d2","1d4","1d8","1d12","1d12+1d4","2d12"]],["Dano adicional após o ataque",["1d4","1d6","1d12","1d12+1d4","2d12","2d12+1d6"]],["Dano adicional fixo",["2","4","7","10","14","17"]],["Níveis de dano",[null,null,"+1","+2","+3","+4"]],["Aumento de atributo (um atributo)",[null,null,"+2","+3","+4","+6"]],["Regeneração de PV por rodada",[null,"1d6","2d6","2d8","3d10","5d10"]]],p=PS[Math.min(sx.p,PS.length-1)],v=nvx>5?null:p[1][nvx];
if(nvx>5)av.push("Não existe Técnica Máxima passiva.");else if(!v)av.push("Este efeito passivo não existe neste nível.");
res="Passivo nível "+nvx+": "+p[0]+" = "+v+" · reduz o máximo de PE em "+2*nvx;
body=<><label className={LB}>Efeito passivo<select className={SEL} value={sx.p} onChange={e=>up({p:+e.target.value})}>{PS.map((x,i)=><option key={i} value={i}>{x[0]}</option>)}</select></label><p>Valor: <b className="tabular-nums">{v||"—"}</b> · redução permanente do máximo de PE: <b className="tabular-nums">{2*nvx}</b></p><p className="text-gray-400">Outros efeitos usam metade do valor de um auxiliar Sustentado do mesmo nível. Dano adicional passivo não acumula entre si (escolha um no começo do combate); níveis de dano acumulam. Atributo não passa do limite, só abrindo mão de parte do bônus. Regeneração só funciona em combate, vira PV temporários sem Energia Reversa e nunca regenera PE. O efeito precisa fazer sentido com a técnica.</p></>;
var ap=()=>setNf({...nf,dano:v||"",acao:"Passivo",custo:0,d:nota("Passivo",res)})}
else{const SB2=["Criação de itens de custo","Criação de shikigami","Transformação","Invisibilidade"],s=Math.min(sx.s,3);
const IT=[null,"1 item de custo 1","1 item de custo 2","1 item de custo 3","1 item de custo 4","2 itens de custo 4"],SH=["Quarto Grau, −1 ações/características","Quarto Grau","Terceiro Grau","Segundo Grau","Primeiro Grau","Grau Especial","Grau Especial, +2 ações/características"],TF=[null,"2 efeitos auxiliares Duradouros de nível 0","3 efeitos auxiliares Duradouros de nível 1","1 efeito Duradouro de nível 2 e 2 de nível 1","3 efeitos Duradouros de nível 2","3 efeitos Duradouros de nível 3","3 efeitos Duradouros de nível 4"];
if(s===0){const v=IT[Math.min(nvx,5)];if(nvx<1||nvx>5)av.push("Criação de itens: níveis 1 a 5.");res=v;body=<p>Cria <b>{v||"—"}</b>. Ação Bônus. Até o nível do feitiço, você troca quantidade por grau de um equipamento. Consumíveis só 1x por descanso longo; os itens não entram no seu limite de custo. Nível 4 pode criar 4 de custo 1 ou 3 de custo 2. Técnicas focadas em criação criam um nível mais cedo.</p>}
if(s===1){res=SH[nvx]+" · reduz PE máximo em "+(nvx>5?12:2*nvx)+" enquanto existir";body=<p>Shikigami: <b>{SH[nvx]}</b>. Invocar é Ação Comum (ação Conjurar) e custa o custo do feitiço; reduz o PE máximo em <b className="tabular-nums">{nvx>5?12:2*nvx}</b> enquanto existir. Age com Ação Complexa ou Simples e Movimento sem gastar suas ações. Sem Liberação Máxima nem Ritual; o grau só sobe com o nível do feitiço.</p>}
if(s===2){const v=TF[nvx];if(!v)av.push("Transformação: nível 1 ou superior.");res=(v||"—")+" · sustentada (custo = nível)";body=<p>Transformação: <b>{v||"—"}</b>. Ação Comum, normalmente Sustentada com custo igual ao nível. Ação Bônus: −1 efeito; Ação Completa: +1 efeito de nível inferior. Trocar 1 efeito por +1 nível nos outros (máx. 5). Custo de vida: 5 × custo por rodada. Duradoura: {Math.ceil(nvx/2)} rodada(s), +1 efeito e exaustão ao acabar; a cada 2 rodadas sustentando, +1 exaustão. Cena inteira: exaustão ao fim (5 na Técnica Máxima).</p>}
if(s===3){if(nvx<1)av.push("Invisibilidade: nível 1 ou superior (nível 0 só se a técnica for invisibilidade).");res="Invisibilidade: sempre Sustentada com Concentração";body=<p>Sempre Sustentada e com Concentração, nunca Imediata ou Duradoura. Nível 1: é levado por um meio (ex.: sombra) e precisa de uma forma de anular. Nível 2: forma mais difícil de anular. Nível 5: invisibilidade perfeita (ex.: vapor que dispersa a luz).</p>}
body=<><label className={LB}>Tipo especial<select className={SEL} value={s} onChange={e=>up({s:+e.target.value})}>{SB2.map((x,i)=><option key={i} value={i}>{x}</option>)}</select></label>{body}</>;
var ap=()=>setNf({...nf,acao:s===1?"Ação Comum":s===0?"Ação Bônus":s===2?"Ação Comum":nf.acao,d:nota("Especial",SB2[s]+": "+res)})}
return <details className={CALC}><summary className={SUM}>Calculadora: {{golp:"Golpeador",alma:"Dano na Alma",pass:"Passivo",esp:"Especial"}[nf.tipo]} (p. 229 a 238) — {TX}</summary><div className="space-y-3 mt-2">{body}<div className={RES}>{res||"—"}</div>{av.map((x,i)=><p key={i} className="text-red-300">{x}</p>)}<button className={PRI+" min-h-[44px] w-full sm:w-auto"} disabled={av.length>0} onClick={ap}>Aplicar ao feitiço</button></div></details>})()}
{nf.tipo==="exp"&&(()=>{const dx=nf.dx||{n:Math.min(5,Math.max(1,num((f.aptN||{})["Domínio"]||(f.aptN||{})["Domínios"]||1))),tp:"Completa",ef:[],ag:false,agt:"",agl:true},up=p=>setNf({...nf,dx:{...dx,...p}}),
n=dx.n,ne=dx.tp==="Incompleta"?Math.min(n,3):n,maxE=n<=2?1:n<=4?2:3,efs=dx.ef||[],av=[];
if(efs.length>maxE)av.push("Com Nível de Aptidão em Domínio "+n+" a expansão tem no máximo "+maxE+" efeito(s) (o Acerto Garantido não conta).");
if(new Set(efs.map(x=>x.k)).size<efs.length)av.push("Os efeitos do mesmo tipo precisam ser diferentes entre si.");
if(dx.ag&&!dx.agt.trim())av.push("Descreva o Acerto Garantido (um único efeito, definido antecipadamente).");
const val=x=>x.k.startsWith("Efeito Especial")?x.k.replace("Efeito Especial: ",""):DOMX[x.k][0][ne-1],
txt=efs.map(x=>x.k.startsWith("Efeito Especial")?x.k:x.k+" = "+val(x)+(x.f?" (fortalecido: +½ do valor como bônus adicional)":"")).join("; ");
const aplicar=()=>setNf({...nf,acao:"Ação Comum",d:(nf.d||"").replace(/\n?\[Expansão:[^\]]*\]/,"")+"\n[Expansão: "+dx.tp+(dx.tp==="Incompleta"&&n>3?" (efeitos limitados ao nível 3)":"")+", Aptidão em Domínio "+n+(txt?"; efeitos: "+txt:"")+(dx.ag?"; Acerto Garantido: "+dx.agt.trim()+(dx.agl?"":" (não letal: Abertura de 0,2 segundos)"):"")+"]"});
return <details className={CALC}><summary className={SUM}>Construtor de Expansão de Domínio (p. 239 a 246)</summary><div className="space-y-3 mt-2">
<div className="grid grid-cols-2 gap-3 items-end"><label className={LB}>Nível de Aptidão em Domínio <select className={SEL} value={n} onChange={e=>up({n:+e.target.value})}>{[1,2,3,4,5].map(k=><option key={k}>{k}</option>)}</select></label>
<label className={LB}>Tipo de expansão<select className={SEL} value={dx.tp} onChange={e=>up({tp:e.target.value})}>{["Incompleta","Completa","Sem Barreiras"].map(k=><option key={k}>{k}</option>)}</select></label></div>
<b className="tabular-nums block">{efs.length}/{maxE} efeitos</b>
{dx.tp==="Incompleta"&&n>3&&<p className="text-amber-300">Expansão Incompleta não recebe benefícios acima do nível 3: os valores abaixo usam o nível 3.</p>}
<div className="flex flex-col sm:flex-row gap-2 sm:items-end"><label className={LB+" flex-1"}>Efeito<select id="dxSel" {...campo("dxSel",Object.keys(DOMX)[0])} className={SEL+" max-w-full"}>{Object.keys(DOMX).map(k=><option key={k}>{k}</option>)}</select></label><button className={BTN+" min-h-[44px]"} onClick={()=>{const k=uv("dxSel",Object.keys(DOMX)[0]);up({ef:[...efs,{k,f:false}]})}}>Adicionar efeito</button></div>
<div className="flex flex-col sm:flex-row gap-2 sm:items-end"><label className={LB+" flex-1"}>Efeito especial<input id="dxEsp" {...campo("dxEsp")} placeholder="Mecânica única combinada com o Narrador" className="w-full bg-fm-sf rounded-lg p-2"/></label><button className={BTN+" min-h-[44px]"} onClick={()=>{const t=uv("dxEsp").trim();if(t){up({ef:[...efs,{k:"Efeito Especial: "+t,f:false}]});setU("dxEsp","")}}}>Adicionar especial</button></div>
{efs.map((x,i)=><div key={i} className={RES+" space-y-1"}><div className="flex justify-between gap-2"><b>{x.k.startsWith("Efeito Especial")?x.k:x.k}</b><button aria-label="Remover efeito" className="min-h-[36px] min-w-[36px]" onClick={()=>up({ef:efs.filter((_,j)=>j!==i)})}>✕</button></div>
{!x.k.startsWith("Efeito Especial")&&<><div>Nível <span className="tabular-nums">{ne}</span>: <b>{val(x)}</b></div><p className="text-gray-400">{DOMX[x.k][1]}</p><label className="flex items-start gap-2"><input type="checkbox" style={{minWidth:"auto"}} checked={x.f} onChange={e=>up({ef:efs.map((y,j)=>j===i?{...y,f:e.target.checked}:y)})}/> Fortalecer (em vez de criar outro efeito): soma metade do valor como bônus adicional</label></>}</div>)}
<div className={RES+" space-y-2"}><label className="flex items-start gap-2"><input type="checkbox" style={{minWidth:"auto"}} checked={dx.ag} onChange={e=>up({ag:e.target.checked})}/> Acerto Garantido (exige a aptidão de mesmo nome; não conta no limite de efeitos)</label>
{dx.ag&&<><label className={LB}>Efeito garantido<input className="w-full bg-fm-sf2 rounded-lg p-2" placeholder="Ex.: apenas feitiços copiados, ataques desarmados, condição Paralisia" value={dx.agt} onChange={e=>up({agt:e.target.value})}/></label><label className="flex items-start gap-2"><input type="checkbox" style={{minWidth:"auto"}} checked={dx.agl} onChange={e=>up({agl:e.target.checked})}/> Efeito letal (se não for letal, ganha Abertura de 0,2 segundos)</label>
<p className="text-gray-400">Aplica-se no início de todo turno contra todos os alvos legíveis, uma vez por rodada por personagem. Ataques sempre acertam (no alcance) e TRs sempre falham. Condições duram 1 rodada, nunca extremas (sem Desmembramento). Após 2 rodadas com condição de Incapacitação, o alvo recupera uma ação e metade do movimento. Abertura de 0,2 s: teste de Feitiçaria contra a Atenção de todos; se passar, ninguém reage à expansão.</p></>}</div>
<div className={RES}><b>Ao abrir a expansão:</b> Ação Comum, duas mãos livres e fala · +2 em todos os níveis de aptidão (exceto Barreira e Domínio, e só se já tiver 1 nível), podendo passar do limite · +2 em Confrontos de Domínio · movimento dobrado dentro dela · feitiços custam <span className="tabular-nums">{n}</span> PE a menos (nível de DOM) · benefício de ritual para feitiços de dano, especiais, auxiliares e de cura. Inimigos ao alcance podem reagir com Golpe de Oportunidade; se você for acertado, faz teste de concentração, e falhando perde a ação (sem Exaustão de Técnica). Nada disso vale durante um Confronto de Domínio. A barreira não pode ser alvo por dentro; só área nível 3+ ou feitiços destrutivos a atingem.</div>
{av.map((x,i)=><p key={i} className="text-red-300">{x}</p>)}
<button className={PRI+" min-h-[44px] w-full sm:w-auto"} disabled={av.length>0} onClick={aplicar}>Aplicar ao feitiço</button>
<details><summary className="cursor-pointer min-h-[44px] flex items-center text-gray-300">Como se defender de expansões (anti-domínios)</summary><ul className="list-disc pl-5 mt-1 text-gray-400 space-y-1"><li><b>Domínio Simples:</b> anula todos os efeitos e o acerto garantido na própria área. Fortalecimentos corporais e de técnica ainda valem se o expansor estiver fora do alcance, e efeitos do lado de fora ainda podem prejudicar.</li><li><b>Cesta Oca de Vime:</b> anula só o acerto garantido, e exige manter o símbolo com as duas mãos.</li><li><b>Emoção da Pétala Decadente:</b> defende de acerto garantido e efeitos que tenham contato físico; é inútil contra efeitos intangíveis.</li><li><b>Revestimento de Domínio:</b> anula todos os efeitos, mas só protege o usuário, e o custo de sustentação sobe a cada rodada depois da primeira.</li></ul></details>
</div></details>})()}
<p className="text-xs text-gray-500">Custo, dano, alcance e área já vêm preenchidos pelas tabelas do livro e podem ser ajustados por habilidades.</p>
    <button className={PRI+" min-h-[44px] w-full sm:w-auto font-semibold"} onClick={()=>{if(!nf.n.trim())return;addSp({...nf,nv:num(nf.nv),c:{tr:"Dano",atq:"Dano",area:"Dano",cura:"Curativo",aux:"Auxiliar",marcial:"Marcial",util:"Própria"}[nf.tipo],fonte:"própria"});setNf(null);setFm({...fm,fs:"meus"})}}>Criar Feitiço</button>
   </section>}
   <div className="flex flex-wrap gap-2 items-center"><select className="max-w-full min-h-[44px]" aria-label="Técnica" value={sb==="bib"?ft:(fm.ft||"")} onChange={e=>setFm({...fm,ft:e.target.value})}><option value="">Todas as técnicas</option>{DB.TEC.map(t=><option key={t.n} value={t.n}>{t.n} — {t.dono}</option>)}</select>
    {[["","Todas"],["hab","Habilidades"],["pas","Passivas"],["dom","Domínios"],["inv","Invocações"]].map(([k,n])=>Chip(tp===k,n,()=>setFm({...fm,tp:k})))}</div>
   {sb==="bib"&&ft&&(()=>{const T=DB.TEC.find(t=>t.n===ft);return T&&<details className={CARD+" text-sm p-4"}><summary className="cursor-pointer min-h-[28px] font-semibold">{T.n} <span className="text-xs text-gray-400 font-normal">— {T.dono}{T.tipo&&T.tipo!=="Técnica"?" · técnica "+T.tipo.toLowerCase():""} · toque para ver como funciona</span></summary>
    <div className="mt-3 space-y-3">
     {T.res&&<div className="bg-fm-sf2 rounded-lg p-3 space-y-1"><b className="text-fm-acc2 text-xs">COMO FUNCIONA (RESUMO)</b>{T.res.map((r,i)=><p key={i} className="text-xs text-gray-200 leading-relaxed">• {r}</p>)}</div>}
     {T.intro&&<details><summary className="cursor-pointer min-h-[36px] flex items-center text-xs text-gray-400">Sobre a técnica</summary><p className="mt-1 text-xs text-gray-300 whitespace-pre-line leading-relaxed">{T.intro}</p></details>}
     {T.f&&<details><summary className="cursor-pointer min-h-[36px] flex items-center text-xs text-gray-400">Funcionamento básico (texto completo do livro)</summary><p className="mt-1 text-xs text-gray-300 whitespace-pre-line leading-relaxed">{T.f}</p></details>}
    </div></details>})()}
   <div className="flex flex-wrap gap-1.5">{[-1,0,1,2,3,4,5,6].map(n=>Chip(nl===n,n<0?"Todos":n===6?"Téc. Máxima":"Nível "+n,()=>setFm({...fm,fl:n})))}</div>
   <input className="w-full min-h-[44px] text-base" aria-label="Buscar" placeholder="Buscar..." value={fm.fq||""} onChange={e=>setFm({...fm,fq:e.target.value})}/>
   <div className="space-y-2">
    {sb==="bib"?lista.map(b=>Linha(b,false)):meus.length?meus.map(b=>Linha(b,true)):<p className="text-center text-gray-400 py-8">Você ainda não possui Feitiços. Adicione da Biblioteca ou crie um novo.</p>}
   </div>
   <section data-tour="tecnica" className={CARD+" space-y-3 p-4"}>
    <b>Técnica Amaldiçoada</b>
    <label className={LB+" text-xs text-gray-400"}>Nome da técnica<input className="w-full min-h-[44px] text-base" placeholder="Nome da técnica" value={f.tecnica} onChange={e=>set("tecnica",e.target.value)}/></label>
    <label className={LB+" text-xs text-gray-400"}>Funcionamento básico<textarea className="w-full bg-fm-sf2 border border-fm-lin rounded-lg p-2 text-sm" rows="2" placeholder="Funcionamento básico da técnica" value={f.tecDesc} onChange={e=>set("tecDesc",e.target.value)}/></label>
    <p className="text-xs text-gray-500">A Biblioteca traz as técnicas da Enciclopédia Amaldiçoada v0.9. Escolha a sua técnica no filtro e adicione as habilidades que o seu personagem possui, ou crie as suas em "Novo Feitiço".</p>
    <div className="space-y-1"><span className="text-xs text-gray-400">Níveis de Aptidão (0–5)</span><div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs text-gray-400">{["Aura","Controle e Leitura","Domínio","Barreira","Energia Reversa"].map(k=><label key={k} className={LB}>{k} <input type="number" min="0" max="5" className="w-full no-spin text-center tabular-nums" value={(f.aptN||{})[k]||0} onChange={e=>set("aptN",{...(f.aptN||{}),[k]:Math.max(0,Math.min(5,num(e.target.value)))})}/></label>)}</div></div>
   </section>
  </div>};
 return Feiticos(...args);
}