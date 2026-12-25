// As cores vêm das variáveis CSS, para acompanharem o tema; <alpha-value> mantém classes como bg-fm-bg/95.
const v=(cor)=>`color-mix(in srgb, ${cor} calc(<alpha-value> * 100%), transparent)`;
const acc=v('var(--acc)'),claro=v('var(--accl)'),forte=v('color-mix(in srgb, var(--acc) 82%, #000)');
// indigo/violet/purple seguem o tema também.
const tema={50:'#fef2f2',100:'#fee2e2',200:claro,300:claro,400:claro,500:acc,600:acc,700:forte,800:v('color-mix(in srgb, var(--acc) 60%, #000)'),900:v('color-mix(in srgb, var(--acc) 45%, #000)'),950:v('color-mix(in srgb, var(--acc) 30%, #000)')};

export default {content:['./index.html','./src/**/*.{js,jsx}'],theme:{extend:{fontFamily:{sans:['Inter','system-ui','-apple-system','"Segoe UI"','sans-serif']},colors:{fm:{bg:v('var(--bg)'),sf:v('var(--sf)'),sf2:v('var(--sf2)'),lin:v('var(--lin)'),acc,acc2:v('var(--acc2)')}, indigo:tema,violet:tema,purple:tema}}},plugins:[]};
