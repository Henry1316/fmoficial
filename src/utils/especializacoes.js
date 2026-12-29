// Tabelas puras das habilidades base de especialização.
const ate=(niveis,n)=>niveis.filter(x=>n>=x).length;
export const danoDesarmado=n=>n>=17?"2d12":n>=13?"2d8":n>=9?"1d12":n>=5?"1d10":"1d8";
export const curaSuporte=n=>n>=16?"6d10":n>=12?"6d8":n>=8?"3d12":n>=4?"2d12":"2d6";
export const controleInvocacoes=n=>({cota:2+ate([3,6,9,10,12,15,18],n),ativasExtra:1,comandos:1+ate([6,12,18],n)});
// PP pode ter sido salvo como número ou como [atual,máx] em fichas antigas.
export const lerPP=(v,max)=>v===undefined||v===null?max:Math.max(0,Math.min(max,Number(Array.isArray(v)?v[0]:v)||0));
