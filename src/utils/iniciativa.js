// Versão pública da iniciativa: é a única coisa do combate que os jogadores recebem.
// Cada item é montado campo a campo, para que nada do estado do Mestre vá junto.
const LIMITE=60;

// Nomes automáticos trazem grau ou patamar/ND ("X (Grau 2)", "X Desafio ND5"): isso não vai para os jogadores.
const semFicha=(nome,graus,patamares)=>{
 let n=String(nome||"");
 graus.forEach(g=>{n=n.split(" ("+g+")").join("")});
 patamares.forEach(p=>{n=n.replace(new RegExp(" "+p+" ND ?\\d+","g"),"")});
 return n.trim();
};

// Devolve null quando não há combate para mostrar (nenhum inimigo com iniciativa).
export function montarIniciativa(st,{graus=[],patamares=[]}={}){
 const mesa=st.mesa||[],jog=st.jog||[];
 if(!mesa.some(m=>m.ini!=null))return null;
 const inimigos=mesa.map((m,i)=>({k:String(m.id),nome:(st.revelar&&semFicha(m.nome,graus,patamares))||"Inimigo "+(i+1),tipo:"inimigo",ini:m.ini,ativo:m.pv>0||!!m.dmOn}));
 // Jogador com conta usa o uid como chave, para a tela dele reconhecer "sua vez".
 const jogadores=jog.map(j=>({k:String(j.uid||j.id),nome:(j.f&&j.f.nome)||"Jogador",tipo:"jog",ini:j.ini,ativo:true}));
 // Mesma ordem da tela do Mestre: inimigos, depois jogadores, por iniciativa decrescente.
 const fila=[...inimigos,...jogadores].filter(x=>x.ini!=null).sort((a,b)=>b.ini-a.ini).slice(0,LIMITE);
 const vez=jog.find(j=>j.id===st.turno),chave=st.turno==null?null:String((vez&&vez.uid)||st.turno);
 return {rodada:Number(st.rod)||1,turnoAtual:fila.some(x=>x.k===chave)?chave:null,fila};
}

// Decide o que gravar. "anterior" é a campanha onde este navegador publicou por último.
// Sem combate e sem publicação anterior, nada é gravado.
export function planoIniciativa(dados,campanha,anterior){
 const gravar=[];
 if(anterior&&anterior!==campanha)gravar.push([anterior,null]);
 if(dados)gravar.push([campanha,dados]);
 else if(anterior===campanha)gravar.push([campanha,null]);
 return {gravar,publicada:dados?campanha:""};
}
