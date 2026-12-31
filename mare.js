// Maré em Lagos, calculada no aparelho de quem visita (não vai buscar nada a outros sites).
// Constantes do marégrafo de Lagos: TICON-4 (Hart-Davis, Dettmering e Seitz, 2025), CC BY 4.0, https://doi.org/10.17882/109129
// Cada linha: [componente, amplitude em metros, fase em graus]. Alturas acima do zero hidrográfico: somar ZH.
{const MARES=[['M2',1.0105,57.5],['S2',0.3640,83.3],['N2',0.2157,41.4],['K2',0.1030,80.3],['K1',0.0699,49.1],['O1',0.0614,309.1],['SA',0.0433,173.6],['NU2',0.0419,44.5],['MU2',0.0400,17.9],['SSA',0.0341,121.4],['2N2',0.0311,25.8],['P1',0.0220,39.2],['T2',0.0218,82.3],['L2',0.0214,65.6],['Q1',0.0182,259.3],['M4',0.0150,163.2],['MS4',0.0090,249.2],['EP2',0.0088,356.8],['MN4',0.0069,110.0],['LAMBDA2',0.0064,50.2],['S1',0.0058,10.8],['MSF',0.0057,348.8],['MF',0.0056,228.6],['MKS2',0.0047,36.6],['M3',0.0043,244.4],['MM',0.0040,201.1],['RHO1',0.0040,268.0],['2Q1',0.0040,209.1],['M1',0.0035,318.4],['SGM',0.0035,48.1],['MTM',0.0035,186.8],['2MS6',0.0033,168.6],['R2',0.0031,93.9],['MB2',0.0030,65.7],['MSQM',0.0029,220.7],['M6',0.0027,105.0],['J1',0.0022,97.9],['3L2',0.0020,218.8],['S3',0.0018,15.1],['N4',0.0018,51.0],['2SM2',0.0018,210.9],['R3',0.0017,244.6],['T3',0.0017,48.0],['S4',0.0016,330.5]],ZH=2;
const cx=document.getElementById('mare');
if(cx&&self.PREV_MARE)try{
 const P=self.PREV_MARE(MARES.map(([name,amplitude,phase])=>({name,amplitude,phase}))),MIN=6e4,H=36e5;
 const hf=new Intl.DateTimeFormat('pt-PT',{timeZone:'Europe/Lisbon',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),df=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Lisbon'});
 const hora=t=>hf.format(new Date(Math.round(t/(5*MIN))*5*MIN)).replace(':','h'),m=x=>(x+ZH).toFixed(1).replace('.',',')+' m';
 const dia=(t,a)=>{const d=Math.round((Date.parse(df.format(t))-Date.parse(df.format(a)))/864e5);return d<0?'ontem ':d>0?'amanhã ':''};
 const falta=ms=>{const n=Math.max(0,Math.round(ms/MIN)),h=Math.floor(n/60);return n<1?'agora':'daqui a '+(h?h+' h ':'')+(n%60||!h?n%60+' min':'')};
 const nome=e=>e.high?'Preia-mar':'Baixa-mar',$=i=>document.getElementById(i);
 const altura=t=>P.getTimelinePrediction({start:new Date(t),end:new Date(t+10*MIN),timeFidelity:600})[0].level;
 const pinta=(a=Date.now())=>{
  const ex=P.getExtremesPrediction({start:new Date(a-15*H),end:new Date(a+27*H)}),k=ex.findIndex(e=>e.time>a),an=ex[k-1],pr=ex[k],sobe=pr.high;
  $('mrs').innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${sobe?'M12 3l8 9h-5v9H9v-9H4z':'M12 21l-8-9h5V3h6v9h5z'}"/></svg>${sobe?'A subir':'A descer'}<small>Cerca de ${m(altura(a))} agora</small>`;
  $('mra').innerHTML=`<dt>Anterior: ${nome(an).toLowerCase()}</dt><dd>${dia(an.time,a)}${hora(an.time)}<small>${m(an.level)}</small></dd>`;
  $('mrx').innerHTML=`<dt>Próxima: ${nome(pr).toLowerCase()}</dt><dd>${dia(pr.time,a)}${hora(pr.time)}<small>${m(pr.level)}, ${falta(pr.time-a)}</small></dd>`;
  const tx=`Maré ${sobe?'a subir':'a descer'}, ${m(altura(a))}. Próxima ${nome(pr).toLowerCase()} às ${hora(pr.time)}`;
  $('mrl2').innerHTML=`<svg class="tr" viewBox="0 0 24 24" aria-hidden="true"><path class="agf" d="M2 15.5c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2V22H2Z"/><path class="agl" d="M2 15.5c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="${sobe?'M12 10V2M8.5 5.5 12 2l3.5 3.5':'M12 2v8M8.5 6.8 12 10.3l3.5-3.5'}"/></svg><strong aria-hidden="true">${m(altura(a))}</strong><span class="so">${tx}</span>`;$('mrl2').title=tx;
  // curva: das 7 horas anteriores às 17 seguintes
  const s=$('mrc'),W=Math.max(260,s.clientWidth),A=176,i=a-7*H,f=a+17*H,L=P.getTimelinePrediction({start:new Date(i),end:new Date(f),timeFidelity:600}),n=L.map(p=>p.level),lo=Math.min(...n),hi=Math.max(...n);
  const x=t=>(t-i)/(f-i)*W,y=l=>A-44-(l-lo)/(hi-lo||1)*(A-100),c=L.map((p,j)=>(j?'L':'M')+x(+p.time).toFixed(1)+' '+y(p.level).toFixed(1)).join(''),ya=y(altura(a));
  s.setAttribute('viewBox',`0 0 ${W} ${A}`);
  s.innerHTML=`<path class="ag" d="${c}V${A}H${x(+L[0].time).toFixed(1)}Z"/><path class="ln" d="${c}"/><path class="ja" d="M${x(a)} 20V${A}"/>`+ex.filter(e=>x(+e.time)>=0&&x(+e.time)<=W).map(e=>{const X=x(+e.time),tx=Math.min(W-26,Math.max(26,X));Y=y(e.level),h=e.high?Y-27:Y+20;return`<circle class="pt" cx="${X}" cy="${Y}" r="3.5"/><text x="${tx}" y="${h}">${hora(e.time)}</text><text class="al" x="${tx}" y="${h+16}">${m(e.level)}</text>`}).join('')+`<circle class="nw" cx="${x(a)}" cy="${ya}" r="7"/>`+(ex.some(e=>e.high&&Math.abs(x(+e.time)-x(a))<46)?'':`<text class="jt" x="${x(a)}" y="13">agora</text>`);
  s.setAttribute('aria-label',`Curva da maré. ${nome(an)} ${dia(an.time,a)}às ${hora(an.time)}, ${nome(pr).toLowerCase()} ${dia(pr.time,a)}às ${hora(pr.time)}.`)};
 self.MARE_PINTA=pinta;cx.hidden=false;pinta();
 setInterval(()=>document.hidden||pinta(),MIN);document.addEventListener('visibilitychange',()=>document.hidden||pinta());
 const ro=new ResizeObserver(()=>pinta());ro.observe($('mrc'));
}catch(e){cx.hidden=true;console.warn('maré',e)}}
