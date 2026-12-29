import {MBEST,MPAT,MREG,MSUBT,MFR,MCAR,MPRE,MCONDLV,MALC,MPECOND,MTRS,MARQ,MCAP,MTAMS,MATEN,mquota,MCAT} from '../data/mestre.js';
import {num,bt,mod} from './calc.js';

export function mfix(f){if(MBEST[f.pat][f.nd])return f;for(const p of MPAT)if(MBEST[p][f.nd])return {...f,pat:p};return f}
export const MR=a=>a[Math.floor(Math.random()*a.length)];
export const MCH=(on,off)=>"px-3 py-1.5 rounded-lg text-sm font-semibold border "+(off?"opacity-30 cursor-not-allowed ":"")+(on?"bg-violet-600 border-violet-400 text-white":"bg-[#1b1b30] border-[#2d2d4a] text-gray-300");
export function morigem(s,f){const t=[],bt=s.bt,sp=f.ori==="Espírito Amaldiçoado",nao=f.ori==="Não-Feiticeiro",restrito=nao&&!!f.restrito;let pe=s.pe,est=0,regen=0;
 if(sp){regen=(MREG[s.pat]||{})[bt]||0;
  t.push(f.sub+": "+MSUBT[f.sub],"Imaterialidade: atravessa estruturas sem energia, não respira e só é visto por feiticeiros (ou se estiver com emoções à flor da pele).","Imunidades Espirituais: imune a doenças e venenos mundanos; não é finalizado por objetos/equipamentos sem energia nem por dano de queda.",regen?"Regeneração: Ação Comum ou Rápida, 4 PE, cura Mod CON × "+regen+" (Ferida Interna 8 PE; membro 10 PE).":"Regeneração: este Patamar/BT não recebe.","Pontos fracos: vulnerável a energia reversa, não é curada por energia reversa nem itens de ofício, só usa armas, armaduras e escudos.");
  if(f.ae&&s.pat!=="Lacaio"){pe+=s.nd;t.push("Aumento de Energia: +"+s.nd+" PE.")}}
 else if(nao){if(restrito){est=pe;pe=0;t.push("Restrição Celestial: Restringido. Não possui Pontos de Energia; utiliza Pontos de Estamina no lugar.","Estamina: reserva física usada para habilidades e técnicas marciais.")}else{pe=0;t.push("Humano comum: não possui Pontos de Energia nem Pontos de Estamina.")}t.push("Artimanhas: "+bt+".","Necessidade de Agir: +"+bt+" perícias dominadas.","Preparo: "+bt+" itens consumíveis.")}
 else{t.push("Treinamento Evidente: +"+bt+" perícias dominadas.","Frutos da Experiência: "+f.fr+(f.fr===MFR[1]?" (+"+Math.floor(s.nd/4)+")":"")+".")}
 t.push("Características recomendadas: "+MCAR[s.pat]+".");
 return {...s,ori:f.ori,sub:f.sub,pe,est,restrito,recLabel:restrito?"Estamina":"PE",recMax:restrito?est:pe,regen,traits:t}}
// Ações que faltam para fechar a cota (comuns e bônus). Conta como o cartão da mesa conta.
export function mdefault(s,atuais=[]){const q=mquota(s),nao=s.ori==="Não-Feiticeiro",so=s.ori==="Feiticeiro Jujutsu"||s.ori==="Usuário de Maldição",fisico=s.ch==="FOR"||s.ch==="DES";
 const ids=(nao?["arma","golpe"]:fisico?[so?"arma":"golpe","impacto","rajada","explosao"]:["rajada","explosao","impacto",so?"arma":"golpe"]).filter(i=>MPRE[i]);
 let com=q.com-atuais.reduce((t,a)=>t+(a.rap?0:1)+(a.vs?1:0),0),rap=q.rap-atuais.filter(a=>a.rap).length;
 const nomes=new Set(atuais.map(a=>a.n)),L=[];
 const nova=(id,bonus)=>{const b=MPRE[id];let n=b.n;for(let k=2;nomes.has(n);k++)n=b.n+" "+k;nomes.add(n);
  const a={...b,n};if(bonus)a.rap=true;L.push(a)};
 const max=!nao&&MPRE.maxima&&((s.pat==="Desafio"&&s.nd>=15)||(s.pat==="Calamidade"&&s.nd>=10))&&!atuais.some(a=>a.max);
 if(max&&com>0){nova("maxima");com--}
 for(let i=0;ids.length&&i<com;i++)nova(ids[i%ids.length]);
 const leves=ids.filter(i=>MPRE[i].tipo!=="trarea"),pool=leves.length?leves:ids;
 for(let i=0;pool.length&&i<rap;i++)nova(pool[i%pool.length],true);
 return L}
// Ordem de escolha por arquétipo. Só entra sozinho o que está nestas listas; o resto do catálogo fica para escolha manual.
const MAUTO={
 car:{Lutador:["Ímpeto Gradual","Fluxo","Pavio Curto","Ignorar Terreno Difícil","Marca"],Velocista:["Ímpeto Gradual","Deslocamento Aéreo","Ignorar Terreno Difícil","Fluxo","Marca"],Conjurador:["Aura","Demolição","Marca","Rastro Amaldiçoado","Ímpeto Gradual"],Manipulador:["Aura","Marca","Rastro Amaldiçoado","Terreno Favorito","Ímpeto Gradual"],resto:["Terreno Favorito","Ignorar Terreno Difícil","Pavio Curto","Fluxo"]},
 dot:{Lutador:["Aparar Ataque","Atração em Combate","Destruindo Tudo","Fúria Berserker","Bela Tentativa","Última Investida"],Velocista:["Sentidos Atentos","Assumir Postura","Aparar Ataque","Reação Necessária","Bela Tentativa"],Conjurador:["Domínio dos Fundamentos","Explosão em Cadeia","Sentidos Afiados","Estudo Amaldiçoado","Membro Fantasma"],Manipulador:["Domínio dos Fundamentos","Presença Aterrorizante","Posicionamento Ameaçador","Sentidos Afiados","Voto Malevolente"],resto:["Mente e Corpo em Equilíbrio","Abençoado pela Sorte","Sentidos Atentos","Última Investida","Posicionamento Ameaçador","Aparar Ataque","Reação Necessária","Explosão em Cadeia","Purificação da Alma","Atração em Combate"]},
 trn:{Lutador:["Luta","Resistência","Potencial Físico","Manejo de Arma"],Velocista:["Agilidade","Luta","Potencial Físico","Manejo de Arma"],Conjurador:["Energia","Compreensão","Barreira","Inteligência"],Manipulador:["Presença","Energia","Vontade","Compreensão"],resto:["Resistência","Agilidade","Vontade","Inteligência","Perícia","Presença","Luta","Manejo de Arma"]}};
// Pré-requisitos lidos das descrições do catálogo.
const energia=s=>s.ori!=="Não-Feiticeiro",MREQ={"Aura":energia,"Rastro Amaldiçoado":energia,"Deslocamento Aéreo":energia,
 "Domínio dos Fundamentos":energia,"Estudo Amaldiçoado":s=>energia(s)&&s.nd>=10,"Voto Malevolente":s=>energia(s)&&s.nd>=8,
 "Membro Fantasma":s=>s.nd>=10&&(s.pat==="Desafio"||s.pat==="Calamidade"),"Presença Aterrorizante":s=>s.pat==="Calamidade"&&s.nd>=13,
 "Reação Necessária":s=>energia(s)||s.restrito,"Energia":energia,"Compreensão":energia,"Barreira":energia,"Potencial Físico":s=>!!s.restrito};
// Completa características, dotes e treinamentos até a cota.
export function mhabs(s,atuais=[]){const q=mquota(s),nomes=new Set(atuais.map(h=>h.n)),L=[];
 for(const [k,max,conta] of [["car",q.car,["car","esp"]],["dot",q.dot,["dot"]],["trn",q.trn,["trn"]]]){
  let falta=max-atuais.filter(h=>conta.includes(h.k)).length;
  for(const nome of [...(MAUTO[k][s.arq]||[]),...MAUTO[k].resto]){if(falta<=0)break;
   const it=MCAT[k].find(x=>x[0]===nome);if(!it||nomes.has(nome)||(MREQ[nome]&&!MREQ[nome](s)))continue;
   L.push({k,n:it[0],d:(it[2]?it[2]+" · ":"")+it[1]});nomes.add(nome);falta--}}
 return L}
// Vida temp. por ataque sugerida (critério provisório, não vem das regras do projeto).
export const mvta=s=>s.pat==="Calamidade"?2*s.bt:s.pat==="Desafio"?s.bt:0;
// Só acrescenta: não altera nome, imagem, notas, nem ações e habilidades já existentes.
export function mpreencher(m){const acoes=m.acoes||[],habs=m.habs||[];
 return {acoes:[...acoes,...mdefault(m.s,acoes)],habs:[...habs,...mhabs(m.s,habs)],vta:m.vta||mvta(m.s)}}

export function macao(s,a){const B=MBEST[s.pat],mn=Math.min(...Object.keys(B).map(Number)),lv=a.cn&&MCONDLV[a.cn]||0,pg=lv>0&&a.pe;
 let nd=s.nd-(a.tipo==="trind"?1:0)-(lv&&!pg?lv:0),falta=0;if(nd<mn){falta=mn-nd;nd=mn}
 const m=/(\d+)d(\d+)\+(\d+)/.exec(B[nd].dado)||[0,0,0,0];let n=+m[1],f=+m[2],z=+m[3]-(falta&&s.pat==="Calamidade"?4*falta:0);
 if(a.tipo==="trarea"){n=Math.floor(n/2);z=Math.floor(z/2)}
 if(a.tipo==="fisica")n=Math.max(0,n-2);
 let ac=s.ac,cd=s.cd;const k=MALC[s.bt][2],cac=a.tipo==="fisica"||a.tipo==="arma"||a.cac;
 if(a.cac&&a.tipo!=="fisica"&&a.tipo!=="arma"){n=Math.max(0,n-k);ac+=2*k;cd+=k}
 if(a.max)n+=s.pat==="Calamidade"?7:5;
 if(a.vs==="Aumento de Dano")z+=4*s.bt;if(a.vs==="Aumento de Precisão")ac+=2;if(a.vs==="Potencialização de Dificuldade")cd+=2;
 n=Math.max(1,n);f=f||4;
 return {dado:n+"d"+f+"+"+Math.max(0,z),ac,cd,pe:(pg?MPECOND[lv]:0)+(a.max?20:0),alc:cac?"Corpo a corpo":"até "+MALC[s.bt][0]+" m"+(a.tipo==="trarea"?" · área "+MALC[s.bt][1]+" m":"")}}

export const muid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
export const d20m=()=>1+Math.floor(Math.random()*20);
export const d20v=(modo)=>{const a=d20m();if(modo!=="v"&&modo!=="d")return {r:a,t:""};const b=d20m();return {r:modo==="v"?Math.max(a,b):Math.min(a,b),t:" ["+a+","+b+"]"+(modo==="v"?" vantagem":" desvantagem")}};
export const malma=f=>{const mx=f.pv[1],at=Math.min(mx,f.alma??mx),pc=mx?at/mx:1,est=at<=0?"Destruída":pc>=.75?"Estável":pc>=.5?"Danificado":pc>=.25?"Instável":"Crítico";return {at,mx,est,pen:{"Estável":0,"Danificado":3,"Instável":6,"Crítico":8,"Destruída":8}[est]}};
export const mtr=(f,nome)=>{const n=Math.max(1,Math.min(20,num(f.nivel)||1)),B=bt(n),g=(f.graus||{})["TR:"+nome]||0,a=(MTRS.find(x=>x[0]===nome)||["","CON"])[1];return mod(f.attrs[a])+Math.floor(n/2)+(g===2?B+Math.floor(B/2):g===1?B:0)+num((f.outros||{})["TR:"+nome])-malma(f).pen-num(f.exaust)};
export function rolaExpr(e,crit){let t=0,p=[];String(e).replace(/\s/g,"").replace(/([+-]?)(?:(\d+)d(\d+)|(\d+))/g,(m,sn,n,f,k)=>{const sg2=sn==="-"?-1:1;if(n){const c=num(n)*(crit&&sg2>0?2:1),rs=[];for(let i=0;i<c;i++)rs.push(1+Math.floor(Math.random()*num(f)));t+=sg2*rs.reduce((a,b)=>a+b,0);p.push((sg2<0?"−":"")+c+"d"+f+"["+rs.join(",")+"]")}else{t+=sg2*num(k);p.push((sg2<0?"−":"+")+k)}return m});return {t,txt:p.join(" ")}}
export function mdistAttr(bud,cap,w){const a={FOR:10,DES:10,CON:10,INT:10,SAB:10,PRE:10};let r=bud;const ks=Object.keys(w).sort((x,y)=>w[y]-w[x]),S=ks.reduce((s,k)=>s+w[k],0);
 ks.forEach(k=>{const g=Math.min(cap-10,Math.floor(bud*w[k]/S));a[k]+=g;r-=g});
 const all=[...ks,...Object.keys(a).filter(x=>!ks.includes(x))];for(let i=0;r>0&&i<600;i++){const pool=ks.some(x=>a[x]<cap)?ks:all,k=pool[i%pool.length];if(a[k]<cap){a[k]++;r--}else if(all.every(x=>a[x]>=cap))break}return a}
export function mgerar(pat,nd,di,arq,tam){const v=MBEST[pat][nd];if(!v)return null;const n=+nd,[ch,w]=MARQ[arq],a=mdistAttr(v.atr,MCAP[pat],w),M=k=>mod(a[k]),mc=M(ch),simp=v.modo==="simples";
 const s={pat,nd:n,di,arq,ch,a,bt:bt(n),pvMax:v.vida+v.conm*a.CON,rd:v.rd,ig:v.ig,pe:v.pe,guarda:v.guarda||0,
  def:(simp?10:v.def_base[di])+M("DES"),ac:(simp?n:v.ac_b[di])+mc,cd:(simp?n:v.cd_b[di])+(di===0?Math.floor(mc/2):mc),
  dano:v.dano,dado:v.dado,tam,desl:MTAMS[tam]*v.desl,tr:Object.fromEntries(MTRS.map(([x,k])=>[x,(simp?n:v.tr_b[di])+M(k)])),
  perc:v.per[1]+M("SAB"),ini:pat==="Lacaio"?M("DES"):(pat==="Calamidade"?Math.min(n,20):n)+Math.floor(M("DES")/2),
  rp:v.rp?2+Math.floor(n/v.rp):0,rt:v.rt?2+Math.floor(n/v.rt):0,dotes:v.dotes||0};
 s.aten=s.perc+MATEN[pat]+(pat==="Calamidade"&&n>=20?5:0);
 s.acoes=pat==="Comum"?1+Math.floor(n/5):pat==="Desafio"?2+Math.floor(n/8):pat==="Calamidade"?3+Math.floor(n/10):1;
 return s}
export function mpdados(f){const n=Math.max(1,Math.min(20,num(f.nivel)||1)),B=bt(n),m=k=>mod(f.attrs[k]),bg=g=>g===2?B+Math.floor(B/2):g===1?B:0;
 const uni=(f.itens||[]).filter(i=>i.t==="uniforme"&&i.eq).reduce((t,i)=>t+num(i.def),0);
 return {n,m,def:10+m("DES")+Math.floor(n/2)+num(f.defOutros)+uni,aten:10+m("SAB")+Math.floor(n/2)+bg((f.graus||{})["Percepção"])+num((f.outros||{})["Percepção"]),ini:m("DES")+num(f.iniOutros)}}
