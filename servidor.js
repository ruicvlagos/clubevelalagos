// Ligação às publicações do clube (Apps Script «Publicar no site do clube», código em servidor/Publicar.gs).
// Só funciona na página do clube. No protótipo, dentro do Claude, tudo continua a ficar só no aparelho.
{const URLS='https://script.google.com/macros/s/AKfycbyMwp0BX5GxNaM-jhr7CkGvY_iXCTKcPv9AINeJunojCkUGm7YXeFFI7Rep6sfBSjOO/exec',on=!!URLS&&/(^ruicvlagos\.github\.io|(^|\.)cvlagos\.com)$/.test(location.hostname);
const ss={get:()=>{try{const s=JSON.parse(sessionStorage.getItem('cvl-ses'));return s&&s.ate>Date.now()?s:null}catch{return null}},set:s=>{try{s?sessionStorage.setItem('cvl-ses',JSON.stringify(s)):sessionStorage.removeItem('cvl-ses')}catch{}}};
const MSG={sessao:'A entrada expirou. Entre outra vez: o que escreveu na Notícia rápida ficou guardado.',palavra:'Palavra-passe errada.',bloqueado:'Demasiadas tentativas falhadas. Espere 15 minutos.',semPalavra:'O servidor ainda não tem palavra-passe definida.',curta:'A palavra-passe definida no servidor tem menos de 10 letras.',campos:'Faltam dados para publicar.',foto:'A fotografia é demasiado grande. Tente outra.',endereco:'Os endereços têm de começar por https://',preco:'Nos preços escreva só números, por exemplo 25 ou 12,50.',apagada:'Esta publicação já tinha sido apagada.',grande:'O texto é demasiado grande.'};
const rede=async(u,o,t=30000)=>{const a=new AbortController(),x=setTimeout(()=>a.abort(),t);try{const r=await fetch(u,{credentials:'omit',...o,signal:a.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(x)}};
self.SRV={on,ses:ss.get,MSG,
 // devolve sempre um objeto: {ok:1,…} ou {erro,msg}
 async pede(acao,d={}){let j;try{j=await rede(URLS,{method:'POST',body:JSON.stringify({acao,chave:(ss.get()||{}).chave,...d})},60000)}catch{return{erro:'rede',msg:'Não consegui ligar ao servidor. Veja a internet e tente outra vez.'}}
  if(j.ok&&acao=='entrar')ss.set({chave:j.chave,ate:j.ate});if(j.erro=='sessao'||acao=='sair')ss.set(null);if(j.ok&&j.textos)j.textos=j.textos.map(x=>x.replace(/(^|[.!?]\s+)The Clube de Vela/g,'$1Clube de Vela').replace(/\bthe Clube de Vela/g,'Clube de Vela').replace(/\b(organi|recogni|reali|finali|summari)z(e|ed|er|ers|es|ing|ation)\b/gi,'$1s$2'));return j.ok?j:{...j,msg:MSG[j.erro]||'O servidor não aceitou o pedido. Tente outra vez.'}},
 copia(){try{return JSON.parse(localStorage.getItem('cvl-srv'))}catch{return null}},
 async ler(){const j=await rede(URLS,{cache:'no-store'});if(!j.ok)throw 0;try{localStorage.setItem('cvl-srv',JSON.stringify(j))}catch{}return j},
 F:{},async foto(id){if(this.F[id])return this.F[id];const k=location.origin+'/cvl-foto/'+id;let c;try{c=await caches.open('cvl-fotos');const r=await c.match(k);if(r)return this.F[id]=await r.text()}catch{}
  const j=await rede(URLS+'?foto='+id);if(!/^data:image\/jpeg;base64,[\w+/=]+$/.test(j.d||''))throw 0;try{await c.put(k,new Response(j.d))}catch{}return this.F[id]=j.d}};
if(on)document.documentElement.classList.add('srv')}
