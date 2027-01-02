// Redes sociais: rascunhos automáticos, imagem e texto prontos a publicar.
// Nada sai sozinho: o Rui revê, guarda a imagem, copia o texto e publica.
const REDES=({$,E,M,D,hoje,iso,P,PROVAS,NOT,CURSOS,H,DATAS,ROM,num,podio})=>{
const TAG='#ClubeDeVelaDeLagos #Lagos #Algarve #Vela',SITE='www.cvlagos.com',CONT='282 762 256 ou clubevelalagos@gmail.com',HORIZ=120;
// fotografias que podem ir para as redes: [ficheiro, nome, crédito, enquadramento 0 a 100]
// Ficam de fora as da GC32 (falta autorização) e a dos Moth (falta saber o autor).
const FT=[['largada','Largada de Lagos, 2026','Rui Raimundo',50],['falesia','Balão azul junto às falésias','Rui Raimundo',42],['azul','Balão azul ao largo','Rui Raimundo',72],['p16-1','A frota na baía, 2016','Rui Raimundo',55],['p16-5','Duelo na largada, 2016','Rui Raimundo',62],['p16-2','A frota antes da travessia, 2016','Rui Raimundo',30],['p16-4','A frota ao largo das falésias, 2016','Rui Raimundo',68]];
let S={e:{},t:{},c:[]};try{S=Object.assign(S,JSON.parse(localStorage.getItem('cvl-redes')||'{}'))}catch{}
for(const k in S.t)if(S.t[k]&&S.t[k].f=='laranja')S.t[k].f='largada';
const grava=()=>{try{localStorage.setItem('cvl-redes',JSON.stringify(S))}catch{}};
const mais=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),dm=d=>d.getDate()+' de '+M[d.getMonth()],faltam=d=>Math.round((d-hoje)/864e5);
const ext=(a,b)=>{const x=D(a),y=D(b);return +x==+y?dm(x):x.getMonth()!=y.getMonth()?dm(x)+' a '+dm(y):x.getDate()+(y-x<1.5*864e5?' e ':' a ')+dm(y)};
const liga=u=>u&&u.startsWith('http')?u:SITE,id=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36)},portos=t=>/Portos dos Descobrimentos/.test(t)?' #PortosDosDescobrimentos':'';
const frase=s=>/[.!?]$/.test(s)?s:s+'.';
// cada item: {id, g: grupo, n: nome na lista, q: data de saída, fim, k: etiqueta, t: título, s: linha, x: texto, u: ligação, h: etiquetas, f: fotografia}
function itens(){const r=[],a=hoje.getFullYear();
 const pr=[...PROVAS,...P.filter(p=>p.k=='p'&&p.da).map(p=>({i:p.da,f:p.df||p.da,t:p.t,s:p.x}))];
 pr.forEach((p,j)=>{const i=D(p.i),f=D(p.f),z=p.i+id(p.t),q=ext(p.i,p.f),s=p.s?frase(p.s):'';if(f>=hoje){
  r.push({id:'s'+z,g:'Provas',n:'7 dias antes: '+p.t,q:mais(i,-7),fim:mais(i,-2),k:'Próxima prova',t:p.t,s:q,x:`${p.t}: ${q}.${s?'\n'+s:''}`,u:'Informações: '+liga(p.u),h:portos(p.t),f:j%2?'p16-1':'falesia'},
   {id:'v'+z,g:'Provas',n:'Véspera: '+p.t,q:mais(i,-1),fim:mais(i,-1),k:'É amanhã',t:p.t,s:q,x:`É já amanhã: ${p.t}.${s?'\n'+s:''}\n\nBons ventos a todos os participantes!`,u:'Informações: '+liga(p.u),h:portos(p.t),f:j%2?'p16-5':'azul'})}
  if(faltam(f)>-22)r.push({id:'r'+z,g:'Resultados',n:'Resultados: '+p.t,q:mais(f,1),fim:mais(f,21),k:'Resultados',t:p.t,s:'Vitória de [vencedor]',x:`${p.t}, ${q}.\n\nVitória de [vencedor]. Participaram [número] barcos.\n\nParabéns a todos e obrigado a quem ajudou a organizar.`,u:'Classificações: '+liga(p.u),h:portos(p.t),f:'largada'})});
 P.filter(p=>p.k=='n').forEach(p=>{const q=p.dq?D(p.dq):hoje;r.push({id:'n'+id(p.t+p.q),g:'Notícias',n:'Notícia: '+p.t,q,fim:mais(q,14),k:'Notícia',t:p.t,s:'',x:p.t+(p.x?'\n\n'+(p.r||p.x):''),u:SITE,h:portos(p.t),f:p.g?'data':'largada',img:p.g})});
 NOT.filter(p=>!p.so).forEach(p=>r.push({id:'n'+id(p.t+p.d),g:'Notícias',n:p.t,k:'Notícia',t:p.t,s:p.d,x:p.t+'\n\n'+p.x,u:SITE,h:portos(p.t),f:'largada'}));
 Object.keys(H).sort((x,y)=>y-x).forEach(y=>{const h=H[y];r.push({id:'h'+y,g:'Resultados',n:'Portos dos Descobrimentos '+y,k:'Resultados '+y,t:'Regata dos Portos dos Descobrimentos',s:Object.entries(podio(+y)).filter(l=>l[1].length).map(([k,l])=>k+': '+l[0]).join(' · '),x:`${ROM(num(+y))} Regata dos Portos dos Descobrimentos, ${h.data} de ${y}.\n${h.txt}\n\n${Object.entries(podio(+y)).filter(l=>l[1].length).map(([k,l])=>k+'\n'+l.map((b,i)=>`${i+1}.º ${b}`).join('\n')).join('\n\n')}`,u:SITE,h:' #PortosDosDescobrimentos',f:y==2016?'p16-5':'largada'})});
 const cs=(c,q,ini)=>{const s=c[2].split(/(?<=\.) /).filter(x=>!x.includes('€')).join(' ');return{id:'c'+id(c[0])+(q?iso(q)+(ini||''):''),man:!!q,g:'Cursos',n:'Curso de '+c[0],q,fim:q&&mais(q,14),k:'Navegadores de Recreio',t:'Curso de '+c[0],s:ini?'Começa a '+dm(D(ini)):s,x:`Quer obter a carta de ${c[0].replace(' direto','')}? Aprenda na Escola de Formação de Navegadores de Recreio do clube, no Cais da Solaria.\n${s}\n\n${ini?'Começa a '+dm(D(ini))+'. Inscrições abertas.':'O curso abre quando houver o número mínimo de inscritos.'}`,u:'Informações: '+CONT,h:' #CartaDeNavegador',f:['azul','falesia','p16-2','p16-4','p16-2'][CURSOS.indexOf(c)]}};
 // cursos: só os que o clube agendar à mão
 S.c.forEach(k=>CURSOS[k.c]&&r.push(cs(CURSOS[k.c],D(k.q),k.i)));
 CURSOS.forEach(c=>r.push(cs(c)));
 // neste dia: só factos com dia certo
 const nd=[{y:1950,m:3,d:20,t:'Nasce o Clube de Vela de Lagos',x:'nascia o Clube de Vela de Lagos'}],reg={1992:'16 de julho'};
 for(const y in DATAS)reg[y]=DATAS[y][0];for(const y in H)reg[y]=H[y].data;
 for(const y in reg)nd.push({y:+y,m:6,d:parseInt(reg[y]),r:1,c:!!H[y],t:`Começa a ${ROM(num(+y))} Regata dos Portos dos Descobrimentos`,x:`começava a ${ROM(num(+y))} Regata dos Portos dos Descobrimentos.${H[y]?' '+H[y].txt:''}`});
 const porDia={};for(const n of nd){let q=new Date(a,n.m,n.d);if(q<hoje)q=new Date(a+1,n.m,n.d);const anos=q.getFullYear()-n.y;if(anos<1)continue;const v=(n.c?100:0)+(anos%5?0:50)+anos/10,k=iso(q);if(!porDia[k]||porDia[k].v<v)porDia[k]={...n,q,anos,v}}
 for(const[k,n]of Object.entries(porDia)){if(pr.some(p=>k>=iso(mais(D(p.i),-1))&&k<=iso(mais(D(p.f),1))))continue;
  r.push({id:'d'+k,g:'Neste dia',n:`Neste dia, em ${n.y}`,q:n.q,fim:n.q,k:'Neste dia, em '+n.y,t:n.t,s:n.anos==1?'Há um ano':`Há ${n.anos} anos`,x:`Neste dia, em ${n.y}, ${frase(n.x)}`,u:SITE,h:n.r?' #PortosDosDescobrimentos':'',f:n.r?(n.y==2016?'p16-1':'p16-4'):'falesia'})}
 return r}
let IT=[],AT=null,propria=null,pedido=0;
const porId=i=>IT.find(x=>x.id==i),quando=x=>{const n=faltam(x.q);return n<0?'Desde '+dm(x.q):n==0?'Hoje':n==1?'Amanhã':dm(x.q)};
function lista(){IT=itens();
 const v=IT.filter(x=>x.q&&(x.man||faltam(x.q)<=HORIZ)&&x.fim>=hoje).sort((a,b)=>a.q-b.q),ab=v.filter(x=>!S.e[x.id]),fe=v.filter(x=>S.e[x.id]);
 const li=x=>{const n=faltam(x.q),e=S.e[x.id];return`<li><b>${quando(x)}<small>${e?{p:'Publicado',i:'Ignorado'}[e]:n<=0?'Para sair já':n<30?'Já pode agendar':'Agendar a partir de '+dm(mais(x.q,-29))}</small></b><span><h3>${E(x.n)}</h3></span><span class="fila">${e?`<button class="bt b2" data-ab="${x.id}">Voltar a abrir</button>`:`<button class="bt" data-pr="${x.id}">Preparar</button><button class="bt b2" ${x.man?'data-ap':'data-ig'}="${x.id}">${x.man?'Apagar':'Ignorar'}</button>`}</span></li>`};
 $('rl').innerHTML=ab.map(li).join('')||'<li style="display:block;padding:18px">Nada por aprovar.</li>';
 $('rh').hidden=!fe.length;$('rhl').innerHTML=fe.map(li).join('');$('rhn').textContent=`Já tratados (${fe.length})`;
 const at=$('rs').value,g={};for(const x of IT)(g[x.g]??=[]).push(x);
 $('rs').innerHTML='<option value="">Em branco</option>'+Object.entries(g).map(([k,l])=>`<optgroup label="${k}">${l.map(x=>`<option value="${x.id}">${E(x.n)}${x.q&&x.g!='Notícias'?', '+dm(x.q):''}</option>`).join('')}</optgroup>`).join('');
 $('rs').value=porId(at)?at:'';if(at&&!porId(at))abre('')}
// ---- composição ----
const CAMPOS=['rk','rt2','ru','rfb','rig'];
function abre(i,limpo){const x=porId(i)||{id:'',k:'',t:'',s:'',x:'',u:SITE,h:'',f:'largada'};AT=x;if(limpo)delete S.t[x.id];
 const base=[x.k,x.t,x.s,(x.x?x.x+'\n\n':'')+x.u,(x.x?x.x+'\n\n':'')+(x.u.includes('http')?'Informações na página do clube: '+SITE:x.u)+'\n\n'+TAG+x.h],g=S.t[x.id]||base;
 CAMPOS.forEach((c,j)=>$(c).value=g[j]);
 $('rp').innerHTML=(x.img?'<option value="data">A fotografia da notícia</option>':'')+FT.map(f=>`<option value="${f[0]}">${f[1]}</option>`).join('')+'<option value="minha">Outra, deste aparelho</option>';
 $('rp').value=x.f;$('ren').textContent=i?x.n:'Nova publicação';$('rpub').hidden=!x.q;diz('');fotografia()}
function fotografia(){const v=$('rp').value,f=FT.find(f=>f[0]==v);$('rfi').hidden=v!='minha';$('raw').hidden=!!f;$('rau').checked=false;$('rcr').value=f?f[2]:'';$('rcw').hidden=!!f;$('ren2').value=f?f[3]:50;desenha()}
const IM={},carrega=u=>IM[u]??=(async()=>{let o=u;if(!u.startsWith('data:')&&!u.startsWith('blob:'))o=URL.createObjectURL(await(await fetch(u)).blob());const i=new Image;i.src=o;await i.decode();return i})().catch(e=>{delete IM[u];throw e});
const linhas=(c,t,w)=>{const r=[];for(const p of t.split('\n')){let l='';for(const s of p.split(/\s+/)){if(l&&c.measureText(l+' '+s).width>w){r.push(l);l=s}else l=l?l+' '+s:s}r.push(l)}return r.filter(Boolean)};
function pinta(cv,im,em){const c=cv.getContext('2d'),W=cv.width,A=cv.height,mg=64,C='"Barlow Condensed","Arial Narrow",sans-serif',B='Barlow,sans-serif';
 c.shadowColor='transparent';c.fillStyle='#0a2351';c.fillRect(0,0,W,A);
 if(im){const k=Math.max(W/im.width,A/im.height),w=im.width*k,h=im.height*k,z=$('ren2').value/100;c.drawImage(im,(W-w)*z,(A-h)*z,w,h)}
 // texto medido de baixo para cima
 const t=$('rt2').value.trim(),s=$('ru').value.trim(),k=$('rk').value.trim();let y=A-150,px=128,tl=[],sl=[];
 c.font='600 42px '+B;if(s)sl=linhas(c,s,W-2*mg).slice(0,3);
 if(t)for(;px>54;px-=4){c.font=`italic 800 ${px}px ${C}`;tl=linhas(c,t,W-2*mg);if(tl.length<=(px>84?3:4)&&tl.every(l=>c.measureText(l).width<=W-2*mg))break}
 const alt=sl.length*52+tl.length*px*.95+(k?92:0),topo=Math.max(0,y-alt-190);
 let g=c.createLinearGradient(0,topo,0,A);g.addColorStop(0,'#0a235100');g.addColorStop(.3,'#0a235148');g.addColorStop(.55,'#0a2351a6');g.addColorStop(.85,'#0a2351e6');g.addColorStop(1,'#0a2351');c.fillStyle=g;c.fillRect(0,topo,W,A-topo);
 g=c.createLinearGradient(0,0,0,230);g.addColorStop(0,'#0a235166');g.addColorStop(1,'#0a235100');c.fillStyle=g;c.fillRect(0,0,W,230);
 c.textBaseline='alphabetic';c.fillStyle='#fff';c.font='600 42px '+B;for(const l of sl.reverse()){c.fillText(l,mg,y);y-=52}
 if(sl.length)y-=24;c.font=`italic 800 ${px}px ${C}`;for(const l of[...tl].reverse()){c.fillText(l,mg-4,y);y-=px*.95}
 if(k){c.font='700 40px '+C;const w=c.measureText(k).width,b=(tl.length?y+px*.95-px*.74:y)-28;c.fillStyle='#f07a22';c.fillRect(mg,b-58,w+44,58);c.fillStyle='#1d0f02';c.fillText(k,mg+22,b-16)}
 // rodapé: onda e nome da conta
 const o=A-92;c.fillStyle='#1c4fa0';c.beginPath();c.moveTo(0,o);for(let x=0;x<W;x+=180){c.quadraticCurveTo(x+45,o-20,x+90,o);c.quadraticCurveTo(x+135,o+20,x+180,o)}c.lineTo(W,A);c.lineTo(0,A);c.fill();
 c.fillStyle='#fff';c.font='600 32px '+B;c.fillText('Clube de Vela de Lagos',mg,A-28);c.textAlign='right';c.fillText('@clubevelalagos',W-mg,A-28);
 const cr=$('rcr').value.trim();if(cr){c.font='500 25px '+B;c.shadowColor='#000';c.shadowBlur=8;c.fillText('Foto: '+cr,W-30,50)}
 c.textAlign='left';if(em){c.shadowColor='#0008';c.shadowBlur=16;c.shadowOffsetY=6;c.drawImage(em,44,36,230,230*em.height/em.width)}c.shadowBlur=0;c.shadowOffsetY=0;c.shadowColor='transparent'}
addEventListener('cvl-pub',()=>desenha());
async function desenha(){if(document.querySelector('[data-v=publicar]').hidden)return;const n=++pedido,v=$('rp').value,u=v=='data'?AT.img:v=='minha'?propria:`img/${v}.jpg`;let im=null,em=null;
 try{await Promise.all(['italic 800 90px "Barlow Condensed"','700 40px "Barlow Condensed"','600 40px Barlow','500 25px Barlow'].map(f=>document.fonts.load(f,'Regatação')))}catch{}
 try{em=await carrega('img/emblema.png')}catch{}
 if(u)try{im=await carrega(u)}catch{if(n==pedido)diz('Não consegui abrir a fotografia. Tente outra, em JPG ou PNG.')}
 if(n!=pedido)return;pinta($('rq'),im,em);pinta($('rv2'),im,em);estado()}
function estado(){const fal=CAMPOS.some(c=>/\[[^\]]+\]/.test($(c).value)),v=$('rp').value,sf=v=='minha'&&!propria,au=!$('raw').hidden&&!$('rau').checked;
 $('raviso').textContent=fal?'Falta completar o que está entre parênteses retos.':sf?'Escolha a fotografia.':au?'Confirme a autorização da fotografia para poder guardar a imagem.':'';
 document.querySelectorAll('[data-gi]').forEach(b=>b.disabled=fal||sf||au);document.querySelectorAll('[data-co]').forEach(b=>b.disabled=fal)}
const diz=s=>$('rm').textContent=s;
let dl;try{dl=window.claude?.use?.('downloads')}catch{}
async function guardaImg(c,nome){const b=await new Promise(r=>$(c).toBlob(r,'image/jpeg',.93));diz('A preparar a imagem…');
 try{const d=await Promise.race([Promise.resolve(dl).catch(()=>null),new Promise(r=>setTimeout(r,9000))]);
  if(d){await d.save({filename:nome,data:b});diz('Imagem guardada: '+nome);return}
  if(window.claude){diz('Aqui não é possível guardar a imagem. Abra o protótipo no claude.ai, com a sua conta.');return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nome;a.click();diz('A imagem foi para as transferências: '+nome)}catch{diz('A imagem não foi guardada. Carregue outra vez e aceite o pedido que aparece.')}}
// ---- botões ----
$('redes').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.pr)prepara(d.pr);else if(d.ig){S.e[d.ig]='i';grava();lista()}else if(d.ap){S.c=S.c.filter(k=>cid(k)!=d.ap);delete S.t[d.ap];grava();lista()}else if(d.ab){delete S.e[d.ab];grava();lista()}
 else if(d.gi)guardaImg(d.gi,`cvl-${iso(hoje)}-${d.gi=='rq'?'quadrada':'vertical'}.jpg`);
 else if(d.co){const t=$(d.co);try{await navigator.clipboard.writeText(t.value);diz(d.co=='rfb'?'Texto do Facebook copiado.':'Texto do Instagram copiado.')}catch{t.focus();t.select();diz('Não consegui copiar. O texto está selecionado: use Ctrl+C.')}}
 else if(b.id=='rre')abre(AT.id,1),grava();
 else if(b.id=='rpub'){S.e[AT.id]='p';grava();lista();diz('Marcado como publicado.')}});
const cid=k=>'c'+id(CURSOS[k.c][0])+k.q+(k.i||'');
$('kc').innerHTML=CURSOS.map((c,i)=>`<option value="${i}">${E(c[0])}</option>`).join('');$('kq').min=iso(hoje);
$('kf').onsubmit=e=>{e.preventDefault();const k={c:+$('kc').value,q:$('kq').value,i:$('ki').value};
 if(k.i&&k.i<k.q){$('km').textContent='A publicação tem de sair antes de o curso começar.';return}
 if(S.c.some(x=>cid(x)==cid(k))){$('km').textContent='Esse curso já está agendado para esse dia.';return}
 S.c.push(k);grava();lista();$('kf').reset();$('km').textContent=`Curso de ${CURSOS[k.c][0]} acrescentado à lista, para ${dm(D(k.q))}.`};
function prepara(i,quieto){$('rs').value=i;$('rs').dispatchEvent(new Event('input',{bubbles:true}));abre(i);if(!quieto){if($('redes').hidden){location.hash='publicar-redes';setTimeout(()=>$('rcomp').scrollIntoView(),80)}else $('rcomp').scrollIntoView()}}
$('rs').onchange=()=>abre($('rs').value);$('rp').onchange=fotografia;$('ren2').oninput=desenha;$('rcr').oninput=desenha;$('rau').onchange=estado;
$('rfo').onchange=()=>{const f=$('rfo').files[0];if(propria)URL.revokeObjectURL(propria);propria=f?URL.createObjectURL(f):null;$('rau').checked=false;diz('');desenha()};
CAMPOS.forEach(c=>$(c).oninput=()=>{S.t[AT.id]=CAMPOS.map(c=>$(c).value);grava();desenha()});
lista();{const p=IT.filter(x=>x.q&&x.fim>=hoje&&!S.e[x.id]).sort((a,b)=>a.q-b.q)[0];$('rs').value=p?p.id:'';abre($('rs').value)}
return{lista,prepara,idNoticia:p=>'n'+id(p.t+p.q)}};
