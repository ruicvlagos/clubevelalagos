// Fases da lua, calculadas no aparelho de quem visita (fórmulas de Jean Meeus, Astronomical Algorithms, cap. 48 e 49).
{const R=Math.PI/180,sn=g=>Math.sin(g*R),cs=g=>Math.cos(g*R),DIA=864e5,J2=Date.UTC(2000,0,1,12);
// instante da fase k: inteiro lua nova, +0,25 quarto crescente, +0,5 lua cheia, +0,75 quarto minguante
const fase=k=>{const T=k/1236.85,q=((k%1)+1)%1,E=1-.002516*T-.0000074*T*T,
 M=2.5534+29.1053567*k-.0000014*T*T,L=201.5643+385.81693528*k+.0107582*T*T,F=160.7108+390.67050284*k-.0016118*T*T,O=124.7746-1.56375588*k+.0020672*T*T;
 let j=2451550.09766+29.530588861*k+.00015437*T*T;
 if(q==0||q==.5){const n=q==0;
  j+=(n?-.4072:-.40614)*sn(L)+(n?.17241:.17302)*E*sn(M)+(n?.01608:.01614)*sn(2*L)+(n?.01039:.01043)*sn(2*F)+(n?.00739:.00734)*E*sn(L-M)-(n?.00514:.00515)*E*sn(L+M)+(n?.00208:.00209)*E*E*sn(2*M)-.00111*sn(L-2*F)-.00057*sn(L+2*F)+.00056*E*sn(2*L+M)-.00042*sn(3*L)+.00042*E*sn(M+2*F)+.00038*E*sn(M-2*F)-.00024*E*sn(2*L-M)-.00017*sn(O)
 }else{const W=.00306-.00038*E*cs(M)+.00026*cs(L)-.00002*cs(L-M)+.00002*cs(L+M)+.00002*cs(2*F);
  j+=-.62801*sn(L)+.17172*E*sn(M)-.01183*E*sn(L+M)+.00862*sn(2*L)+.00804*sn(2*F)+.00454*E*sn(L-M)+.00204*E*E*sn(2*M)-.0018*sn(L-2*F)-.0007*sn(L+2*F)-.0004*sn(3*L)-.00034*E*sn(2*L-M)+.00032*E*sn(M+2*F)+.00032*E*sn(M-2*F)-.00028*E*E*sn(L+2*M)+.00027*E*sn(2*L+M)-.00017*sn(O)+(q==.25?W:-W)}
 return(j-2440587.5)*DIA-69e3};// menos o ΔT (cerca de 69 s)
// parte iluminada, de 0 a 1
const luz=t=>{const T=(t+69e3-J2)/DIA/36525,D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,L=134.9633964+477198.8675055*T;
 return(1+cs(180-D-6.289*sn(L)+2.1*sn(M)-1.274*sn(2*D-L)-.658*sn(2*D)-.214*sn(2*L)-.11*sn(D)))/2};
const NOME=['Lua nova','Quarto crescente','Lua cheia','Quarto minguante'],seg=(t,n)=>{let k=Math.floor((t-J2)/DIA/29.530588861*4)/4-.5;const r=[];for(;r.length<n;k+=.25){const f=fase(k);if(f>t)r.push({t:f,n:Math.round((((k%1)+1)%1)*4)%4})}return r};
// desenho: k é a parte iluminada; a crescer ilumina a direita, a minguar a esquerda (hemisfério norte)
const des=(k,cresce)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="ls" cx="12" cy="12" r="10.5"/><path class="ll" ${cresce?'':'transform="matrix(-1 0 0 1 24 0)"'} d="M12 1.5A10.5 10.5 0 0 1 12 22.5A${(Math.abs(1-2*k)*10.5).toFixed(2)} 10.5 0 0 ${k<.5?0:1} 12 1.5Z"/></svg>`;
const cx=document.getElementById('lua');
if(cx)try{
 const df=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Lisbon'}),dt=new Intl.DateTimeFormat('pt-PT',{timeZone:'Europe/Lisbon',day:'numeric',month:'long'});
 const pinta=(a=Date.now())=>{const h=df.format(a),p=seg(a-DIA*1.5,6),hoje=p.find(x=>df.format(x.t)==h),pr=p.filter(x=>df.format(x.t)>h).slice(0,4),k=luz(a),cresce=[1,2].includes(seg(a,1)[0].n);
  document.getElementById('luh').innerHTML=des(k,cresce)+`<div><b>${hoje?NOME[hoje.n]:cresce?'A crescer':'A minguar'}</b><small>${Math.round(k*100)}% iluminada</small></div>`;
  const s5=document.getElementById('mrl5'),nm=hoje?NOME[hoje.n]:'Lua '+(cresce?'a crescer':'a minguar'),tx=`${nm}, ${Math.round(k*100)}% iluminada`;s5.title=tx;s5.innerHTML=des(k,cresce)+`<strong aria-hidden="true">${Math.round(k*100)}%</strong><span class="so">${tx}</span>`;
  document.getElementById('lup').innerHTML=pr.map(x=>`<li>${des([0,.5,1,.5][x.n],x.n<2)}<span>${NOME[x.n]}<small>${dt.format(x.t)}</small></span></li>`).join('')};
 self.LUA_PINTA=pinta;self.LUA_CALC={fase,luz,seg};cx.hidden=false;pinta();setInterval(()=>document.hidden||pinta(),6e5);document.addEventListener('visibilitychange',()=>document.hidden||pinta());
}catch(e){cx.hidden=true;console.warn('lua',e)}}
