// Notícia rápida: de campos curtos sai um texto pronto. Só escreve o que foi preenchido, nunca inventa.
const NOTICIAS=({$,E,M,D,iso,PROVAS,publica})=>{
const juntar=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l.at(-1),frase=s=>/[.!?»]$/.test(s)?s:s+'.',v=i=>$(i).value.trim(),cap=s=>s[0].toUpperCase()+s.slice(1);
// artigo certo para o nome da prova: a Regata, o Troféu, as 3 Horas
const arte=n=>/^\d+ (Horas|Milhas)/i.test(n)?'as ':/^\d+ Dias/i.test(n)?'os ':/^(Regata|Taça|Volta|Semana|Travessia|Copa|Etapa|Liga|Final|Prova)\b/i.test(n)?'a ':/^(Troféu|Trofeu|Campeonato|Open|Torneio|Encontro|Dia|Grande|Festival|Circuito|Memorial|Meeting|Europeu|Mundial|Nacional|Ranking)\b/i.test(n)?'o ':'a prova ';
const ext=n=>['','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez'][n]||n;
const de=a=>'d'+a,em=a=>'n'+a,meio=n=>n.includes(': ')?n.replace(': ',', '):n;
const datas=(a,b)=>{const x=D(a),y=D(b||a),m=d=>M[d.getMonth()],an=' de '+y.getFullYear();if(y<=x)return`a ${x.getDate()} de ${m(x)} de ${x.getFullYear()}`;
 if(x.getMonth()!=y.getMonth())return`de ${x.getDate()} de ${m(x)}${x.getFullYear()!=y.getFullYear()?' de '+x.getFullYear():''} a ${y.getDate()} de ${m(y)}${an}`;
 return y-x<1.5*864e5?`nos dias ${x.getDate()} e ${y.getDate()} de ${m(y)}${an}`:`de ${x.getDate()} a ${y.getDate()} de ${m(y)}${an}`};
const TX=['nqp','nqi','nqf','nql','nqe','nqb','nqa','nqs','nqr','nqv1','nqv2','nqvd','nqo1','nqo2','nqo3','nqh','nqc','nqca','nqap'];
let L=[],m='c',mt=0,mx=0;// L: linhas de resultados; mt e mx: título e texto mexidos à mão
const linha=(r,i)=>m=='c'?`<div class="nl"><div><label for="nc${i}">Classe</label><input id="nc${i}" data-l="${i}" data-c="0" value="${E(r[0])}" placeholder="ORC" maxlength="40"></div><div><label for="n1${i}">1.º lugar</label><input id="n1${i}" data-l="${i}" data-c="1" value="${E(r[1])}" maxlength="70"></div><div><label for="n2${i}">2.º lugar</label><input id="n2${i}" data-l="${i}" data-c="2" value="${E(r[2])}" maxlength="70"></div><div><label for="n3${i}">3.º lugar</label><input id="n3${i}" data-l="${i}" data-c="3" value="${E(r[3])}" maxlength="70"></div></div>`
 :`<div class="nl"><div><label for="nc${i}">Atleta</label><input id="nc${i}" data-l="${i}" data-c="0" value="${E(r[0])}" maxlength="70"></div><div><label for="n1${i}">Classe ou escalão</label><input id="n1${i}" data-l="${i}" data-c="1" value="${E(r[1])}" placeholder="ILCA 4" maxlength="40"></div><div><label for="n2${i}">Lugar</label><input id="n2${i}" data-l="${i}" data-c="2" value="${E(r[2])}" inputmode="numeric" maxlength="3"></div><div><label for="n3${i}">Entre quantos</label><input id="n3${i}" data-l="${i}" data-c="3" value="${E(r[3])}" inputmode="numeric" maxlength="4"></div></div>`;
const linhas=()=>{if(!L.length)L=[['','','','']];$('nqls').innerHTML=L.map(linha).join('');$('nqm').textContent=m=='c'?'Juntar classe':'Juntar atleta';$('nqlt').textContent=m=='c'?'Resultados':'Atletas do clube';
 document.querySelectorAll('[data-nq]').forEach(x=>x.hidden=x.dataset.nq!=m);autoriza()};
const autoriza=()=>{const f=$('nqfo').files.length;$('nqau').closest('label').hidden=m=='c'&&!f;$('nqau').required=m=='a'||!!f};
function escreve(){const n=v('nqp'),i=v('nqi');if(!n||!i)return{t:'',x:'',r:''};
 const a=arte(n),ed=+v('nqe'),nm=meio(n),pl=/s $/.test(a),vir=nm!=n?',':'',f=v('nqf'),loc=v('nql')||'Lagos',par=[],R=L.map(r=>r.map(s=>s.trim()));
 const nome=ed&&!pl&&a!='a prova '?`${a}${ed}.${a=='o '?'º':'ª'} ${nm}`:a+nm,suj=ed?`a ${ed}.ª edição ${de(a)}${nm}`:a+nm,plv=pl&&!ed;let t='',res='';
 if(m=='c'){let p=`${cap(suj)}${vir} ${plv?'decorreram':'decorreu'} ${datas(i,f)}, em ${loc}, com organização do Clube de Vela de Lagos.`;
  if(v('nqo1')&&v('nqo2'))p+=` Os barcos largaram de ${v('nqo1')} com destino a ${v('nqo2')}${v('nqo3')?`, num percurso de ${v('nqo3')} milhas`:''}.`;par.push(p);
  const b=v('nqb'),at=v('nqa'),q=[b&&`${b} ${b=='1'?'barco':'barcos'}`,at&&`${at} ${at=='1'?'atleta':'atletas'}`].filter(Boolean),c=R.map(r=>r[0]).filter(Boolean);
  p=q.length?`${q.length==1&&/^1 /.test(q[0])?'Participou':'Participaram'} ${juntar(q)}${v('nqs')?', de '+v('nqs'):''}${c.length>1?', nas classes '+juntar(c):''}.`:'';p=[p,vento()].filter(Boolean).join(' ');if(p)par.push(p);
  const w=R.filter(r=>r[1]);res=w.map(r=>`${r[0]?`Em ${r[0]}, a`:'A'} vitória foi para ${r[1]}.${r[2]?` Em 2.º lugar ficou ${r[2]}${r[3]?` e em 3.º ${r[3]}`:''}.`:''}`).join('\n');if(res)par.push(res);
  const g=[...new Set(w.map(r=>r[1]))];t=g.length==1?`${g[0]} vence ${nome}`:g.length&&g.length<4?`${juntar(g)} vencem ${nome}`:g.length?`${cap(nome)}: os vencedores`:b&&b!='1'?`${cap(nome)} ${plv?'reuniram':'reuniu'} ${b} barcos`:`${cap(nome)} em ${loc}`}
 else{const w=R.filter(r=>r[0]).sort((x,y)=>(+x[2]||999)-(+y[2]||999)),k=w.length;
  par.push(`O Clube de Vela de Lagos ${k?`participou com ${k==1?'um atleta':ext(k)+' atletas'}`:'participou'} ${em(ed?'a ':a)}${ed?`${ed}.ª edição ${de(a)}`:''}${nm}, que ${plv?'decorreram':'decorreu'} ${datas(i,f)}, em ${loc}.`);
  res=w.map(r=>{const l=parseInt(r[2]);return l?`${r[0]} ficou em ${l}.º lugar${r[1]?' em '+r[1]:''}${r[3]?`, entre ${r[3]} participantes`:''}.`:`${r[0]} competiu${r[1]?' em '+r[1]:''}.`}).join('\n');if(res)par.push(res);if(vento())par.push(vento());
  const po=w.filter(r=>+r[2]>0&&+r[2]<4),em1=em(a)+nm;t=po.length>1?`${cap(String(ext(po.length)))} pódios do Clube de Vela de Lagos ${em1}`:po.length?+po[0][2]==1?`${po[0][0]} vence${po[0][1]?' em '+po[0][1]:''} ${em1}`:`${po[0][0]} em ${+po[0][2]}.º lugar ${em1}`:k==1?`${w[0][0]} ${em1}`:`${k>1?cap(String(ext(k)))+' atletas do clube':'O clube'} ${em1}`}
 if(v('nqh'))par.push(cap(frase(v('nqh'))));if(v('nqc'))par.push(`«${v('nqc').replace(/[.«»"]+$|^[«"]/g,'')}»${v('nqca')?`, afirma ${v('nqca')}`:''}.`);
 if(m=='a')par.push('O clube dá os parabéns a todos os atletas e treinadores.');
 if(m=='c'&&v('nqap'))par.push('Apoios: '+frase(v('nqap')));
 if($('nqn').checked){const s=PROVAS.filter(p=>D(p.i)>D(f||i)&&p.t!=n).sort((x,y)=>D(x.i)-D(y.i))[0];if(s)par.push(`A próxima prova do calendário do clube é ${arte(s.t)}${meio(s.t)}, ${datas(s.i,s.f)}.`)}
 return{t:t.slice(0,140),x:par.join('\n\n'),r:[par[0],res].filter(Boolean).join('\n\n')}}
function vento(){const a=v('nqv1'),b=v('nqv2'),d=v('nqvd'),r=v('nqr'),o=[];const q=a&&b?`entre ${a} e ${b} nós`:b?`até ${b} nós`:a?`com cerca de ${a} nós`:'';
 if(d||q)o.push(d=='variável'?`O vento foi variável${q?', '+q:''}.`:`O vento soprou${d?' de '+d:''}${q?(d?', ':' ')+q:''}.`);if(r)o.push(r=='1'?'Completou-se 1 regata.':`Completaram-se ${r} regatas.`);return o.join(' ')}
let U={};
function faz(){U=escreve();if(!mt)$('nqt').value=U.t;if(!mx)$('nqx').value=U.x;$('nqrf').hidden=!(mt||mx);$('nqex').hidden=!!v('nqp');grava();const h=new Date;h.setHours(0,0,0,0);$('nqd').textContent=v('nqi')&&D(v('nqf')||v('nqi'))>h?'Atenção: por estas datas, a prova ainda não acabou.':''}
const grava=()=>{try{localStorage.setItem('cvl-not',JSON.stringify({m,L,mt,mx,n:$('nqn').checked,t:$('nqt').value,x:$('nqx').value,c:Object.fromEntries(TX.map(i=>[i,$(i).value]))}));}catch{}};
function repoe(s){m=s.m;L=s.L;mt=s.mt;mx=s.mx;$('nqn').checked=s.n;TX.forEach(i=>$(i).value=s.c[i]||'');$('nqk'+m).checked=true;linhas();$('nqt').value=s.t||'';$('nqx').value=s.x||'';faz()}
function limpa(){let ap='Município de Lagos, Marina de Lagos e Sopromar';try{ap=localStorage.getItem('cvl-apoios')||ap}catch{}$('nqfm').reset();repoe({m,L:[],mt:0,mx:0,n:false,c:{nqap:ap,nqi:iso(new Date),nql:m=='c'?'Lagos':''}})}
const nota=()=>{const h=new Date;return[`Nota de imprensa`,$('nqt').value.trim(),`Lagos, ${h.getDate()} de ${M[h.getMonth()]} de ${h.getFullYear()}`,$('nqx').value.trim(),'Clube de Vela de Lagos\nCais da Solaria, 8600 Lagos\n282 762 256 · 914 857 273 · clubevelalagos@gmail.com']};
async function copia(){const n=nota(),tx=n.join('\n\n'),ht=`<p>${n[0]}</p><h1>${E(n[1])}</h1><p>${n[2]}</p>${n.slice(3).join('\n\n').split('\n\n').map(p=>`<p>${E(p).replace(/\n/g,'<br>')}</p>`).join('')}`;
 try{await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([tx],{type:'text/plain'}),'text/html':new Blob([ht],{type:'text/html'})})]);return 1}catch{}try{await navigator.clipboard.writeText(tx);return 1}catch{$('nqx').focus();$('nqx').select();return 0}}
$('nqp').setAttribute('list','nqpl');$('nqpl').innerHTML=PROVAS.filter(p=>!/Alqueva/.test(p.s)).map(p=>`<option value="${E(p.t)}">`).join('');
$('nqp').onchange=()=>{const p=m=='c'&&PROVAS.find(p=>p.t==v('nqp'));if(p){$('nqi').value=p.i;$('nqf').value=p.f==p.i?'':p.f;const e=/(\d+)\.ª edição/.exec(p.s||'');$('nqe').value=e?e[1]:'';faz()}};
$('nqfm').oninput=e=>{const d=e.target.dataset;if(d.l)L[d.l][d.c]=e.target.value;if(e.target.id=='nqt')mt=1;if(e.target.id=='nqx')mx=1;if(e.target.name=='nqk'){const ap=v('nqap'),lo=v('nql');m=e.target.value;L=[];linhas();if(m=='a'&&lo=='Lagos')$('nql').value='';if(m=='c'&&!lo)$('nql').value='Lagos';$('nqap').value=ap}if(e.target.id=='nqfo')autoriza();faz()};
$('nqm').onclick=()=>{L.push(['','','','']);linhas();$('nc'+(L.length-1)).focus();grava()};
$('nqrf').onclick=()=>{mt=mx=0;faz()};$('nqlp').onclick=limpa;
$('nqex').onclick=()=>repoe({m:'c',mt:0,mx:0,n:false,L:[['ORC','Firefly','',''],['NHC','Marmeu','','']],c:{nqp:'Regata dos Portos dos Descobrimentos',nqe:'32',nqi:'2023-07-07',nqf:'2023-07-09',nql:'Lagos',nqb:'19',nqa:'mais de 100',nqs:'Portugal, Espanha e Inglaterra',nqv2:'20',nqvd:'norte',nqo1:'Mazagón',nqo2:'Lagos',nqo3:'90',nqh:'O primeiro barco a chegar a Lagos foi o Sayonara Light, de Espanha, pela 01h25 de dia 9. Em NHC, o Marmeu ganhou por apenas 3 minutos.',nqap:'Município de Lagos, Ayuntamiento de Palos de la Frontera, Marina de Lagos, Sopromar, Capitania do Porto de Lagos, Puerto Deportivo de Mazagón e Fundación Cepsa'}});
$('nqcp').onclick=async()=>{$('nqd').textContent=await copia()?'Nota de imprensa copiada. Cole-a no Word ou no e-mail.':'Não consegui copiar. O texto está selecionado: use Ctrl+C.'};
$('nqem').onclick=async()=>{const ok=await copia();$('nqd').textContent=ok?'Texto copiado. Cole-o no e-mail que abriu e junte a fotografia.':'Copie o texto e cole-o no e-mail que abriu.';location.href='mailto:?subject='+encodeURIComponent('Nota de imprensa: '+$('nqt').value.trim())};
$('nqfm').onsubmit=async e=>{e.preventDefault();const t=$('nqt').value.trim(),x=$('nqx').value.trim();if(await publica({t,x,r:mx?x.split('\n\n').slice(0,3).join('\n\n'):U.r},$('nqfo').files[0],$('nqd'))){try{if(m=='c'&&v('nqap'))localStorage.setItem('cvl-apoios',v('nqap'))}catch{}limpaDepois()}};
const limpaDepois=()=>{const s=$('nqd').innerHTML;limpa();$('nqd').innerHTML=s};
let s=null;try{s=JSON.parse(localStorage.getItem('cvl-not'))}catch{}s&&s.c?repoe(s):limpa()};
