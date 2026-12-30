// GERADO por motor/gera.mjs a partir das páginas do Campeonato do Algarve (vela ligeira e cruzeiros) e da AFWP. Não alterar à mão.
// São as mesmas funções de classificação dessas páginas, para os lugares serem iguais. Se as regras lá mudarem, gerar outra vez.
const MOTOR={
lig:S=>{const CRU=null,MOD='lig',V={},CAP={};
const modDe = x => x&&x.mod==='cru'?'cru':'lig';
const CLS_ORC='cru-orc';
const cruDe = clsId => CRU&&clsId===CLS_ORC?CRU:null;
function partirMod(T){
  const O={}, stM={}, clM={[CLS_ORC]:'cru'};
  /* Cruzeiros: classe única ORC (os subgrupos são calculados a partir de cada barco, não são classes). */
  if(MOD==='cru'){ if(!(T.classes||[]).some(c=>c&&c.id===CLS_ORC)) (T.classes||(T.classes=[])).push({id:CLS_ORC,name:'ORC',cats:[],mod:'cru'});
    T.entries=T.entries||{}; T.entries[CLS_ORC]=T.entries[CLS_ORC]||[]; }
  (T.stages||[]).forEach(x=>{ if(x&&x.id!=null) stM[x.id]=modDe(x); }); (T.classes||[]).forEach(x=>{ if(x&&x.id!=null) clM[x.id]=modDe(x); });
  const daSt=id=>(stM[id]||'lig')===MOD, daCl=id=>(clM[id]||'lig')===MOD, daItem=x=>x&&x.stage&&stM[x.stage]?stM[x.stage]===MOD:modDe(x)===MOD;
  const arr=(k,f)=>{ if(!Array.isArray(T[k])) return; const a=[],b=[]; T[k].forEach(x=>(f(x)?a:b).push(x)); T[k]=a; if(b.length) O[k]=b; };
  const obj=(k,f)=>{ const v=T[k]; if(!v||typeof v!=='object'||Array.isArray(v)) return; const b={}; let n=0; Object.keys(v).forEach(id=>{ if(!f(id)){ b[id]=v[id]; delete v[id]; n++; } }); if(n) O[k]=b; };
  ['stages','classes','rankings'].forEach(k=>arr(k,x=>modDe(x)===MOD));
  arr('races',r=>daSt(r&&r.stage)); ['notices','docs','sinais'].forEach(k=>arr(k,daItem));
  obj('entries',daCl); obj('present',daSt); obj('out',daSt);
  if(MOD==='cru'){ O.__season=T.season; T.season=T.seasonCru||T.season;   // nos cruzeiros, a época à vista é a dos cruzeiros
    O.__rules=T.rules; T.rules=regrasCru(T.rulesCru); }   // e os descartes também são os deles (rulesCru)
  return O; }
function regrasCru(r){ const de=l=>Array.isArray(l)&&l.length?l.slice():[0,0,0,1]; return {etapa:de(r&&r.etapa), ranking:de(r&&r.ranking)}; }
const cls = id => S.classes.find(c=>c.id===id);
const stage = id => S.stages.find(s=>s.id===id);
const pontua = st => !!st && !st.prova;
const ehOrg = (st,c) => !!st && !!c && (st.club===c || st.club2===c);
const etapas = () => S.stages.filter(pontua);
const nEtapa = st => pontua(st)?etapas().indexOf(st)+1:0;
const clsCampeonato = () => S.classes.filter(c=>!c.prova);
function classesDe(st){ if(typeof st==='string') st=stage(st); return st&&st.prova?(st.classes||[]).map(cls).filter(Boolean):clsCampeonato(); }
const PEN_RACE=new Set(['DNF','DNS','OCS','UFD','BFD','DSQ','RET','DNE','DGM']), FIN_CODES=new Set(['SCP','ZFP']), NO_DISC=new Set(['DNE','DGM']);
function discardsFor(list,n){ if(!n||!list||!list.length) return 0; return list[Math.min(n,list.length)-1]||0; }
const scpPct = x => { const v=parseFloat(String(x?.pct??'').replace(',','.')); return x?.code==='SCP'&&v>0&&v<=100?v:20; };
const dec1 = v => Math.floor(v*10+0.5+1e-9)/10;
const penPontos = (x,dnf) => dec1(scpPct(x)/100*dnf);
const chegou = x => !x.code||FIN_CODES.has(x.code);
function chegadas(L,f){ let g=0; const A=[]; (L||[]).forEach(x=>{ if(!x.tie) g++; if(chegou(x)&&(!f||f(x))) A.push({x,g}); });
  A.forEach((a,i)=>{ a.lugar=i&&A[i-1].g===a.g?A[i-1].lugar:i+1; }); return A; }
function scoreSeries(entries,races,discList,porEtapa=false){
  const N=entries.length, ids=new Set(entries), T={}, redress=[];
  entries.forEach(e=>T[e]={id:e,pts:[],codes:[]});
  /* Ranking (porEtapa): quem não tem nenhum resultado numa etapa leva DNC = atletas do ranking + 1;
     quem tem pelo menos 1 resultado na etapa e falha/não termina uma regata leva DNF = atletas da etapa + 1. */
  const naEtapa={};
  if(porEtapa) races.forEach(r=>{ const set=naEtapa[r.stage]||(naEtapa[r.stage]=new Set()); (r.results||[]).forEach(x=>{ if(ids.has(x.e)&&x.code!=='DNC') set.add(x.e); }); });
  races.forEach((r,ri)=>{
    const P=porEtapa?naEtapa[r.stage]:null;
    const res=(r.results||[]).filter(x=>ids.has(x.e)&&(!P||P.has(x.e)));
    const boats=P?P.size:new Set(res.filter(x=>x.code!=='DNC').map(x=>x.e)).size;
    const got={}; let place=0,i=0; const fin=chegadas(r.results,x=>ids.has(x.e)&&(!P||P.has(x.e)));
    while(i<fin.length){ let j=i+1; while(j<fin.length&&fin[j].g===fin[i].g) j++;
      const avg=(place+1+place+(j-i))/2;
      for(let k=i;k<j;k++){ const x=fin[k].x; if(got[x.e]) continue; got[x.e]={p:FIN_CODES.has(x.code)?Math.min(dec1(avg+penPontos(x,boats+1)),boats+1):avg,c:x.code||''}; }
      place+=j-i; i=j; }
    for(const x of res){ if(got[x.e]) continue;
      if(x.code==='DNC') got[x.e]=P?{p:boats+1,c:'DNF'}:{p:N+1,c:'DNC'};
      else if(x.code==='RDG') got[x.e]={p:+x.pts||N+1,c:'RDG'};
      else if(x.code==='RDGa'||x.code==='RDGb'){ got[x.e]={p:null,c:x.code}; redress.push([x.e,ri,x.code]); }
      else got[x.e]={p:boats+1,c:x.code}; }
    for(const e of entries){ const g=got[e]||(P&&P.has(e)?{p:boats+1,c:'DNF'}:{p:N+1,c:'DNC'}); T[e].pts.push(g.p); T[e].codes.push(g.c); }
  });
  for(const [e,ri,c] of redress){ const t=T[e], pool=t.pts.filter((p,i)=>i!==ri&&p!=null&&(c==='RDGa'||i<ri));
    t.pts[ri]=pool.length?Math.round(10*pool.reduce((a,b)=>a+b,0)/pool.length)/10:N+1; }
  const nd=discardsFor(discList,races.length);
  const rows=Object.values(T).map(t=>{ const idx=t.pts.map((p,i)=>i).filter(i=>!NO_DISC.has(t.codes[i])).sort((a,b)=>t.pts[b]-t.pts[a]||a-b);
    const ds=new Set(idx.slice(0,nd)); t.disc=t.pts.map((p,i)=>ds.has(i));
    t.total=t.pts.reduce((a,b)=>a+b,0); t.nett=t.pts.reduce((a,p,i)=>a+(ds.has(i)?0:p),0);
    t.kept=t.pts.filter((p,i)=>!ds.has(i)).sort((a,b)=>a-b); return t; });
  const cmp=(a,b)=>{ if(Math.abs(a.nett-b.nett)>1e-9) return a.nett-b.nett;
    for(let i=0;i<Math.min(a.kept.length,b.kept.length);i++) if(a.kept[i]!==b.kept[i]) return a.kept[i]-b.kept[i];
    for(let i=a.pts.length-1;i>=0;i--) if(a.pts[i]!==b.pts[i]) return a.pts[i]-b.pts[i]; return 0; };
  rows.sort(cmp); rows.forEach((r,i)=>r.rank=(i&&cmp(rows[i-1],r)===0)?rows[i-1].rank:i+1);
  return {rows,discards:nd};
}
const stageOrder = id => S.stages.findIndex(s=>s.id===id);
function racesOf(clsId, stageId){
  return S.races.filter(r=>r.cls===clsId && (!stageId||r.stage===stageId)).sort((a,b)=>stageOrder(a.stage)-stageOrder(b.stage)||a.n-b.n);
}
function entriesWithResult(rs){ const s=new Set(); rs.forEach(r=>r.results.forEach(x=>{ if(x.e&&x.code!=='DNC') s.add(x.e); })); return s; }
function etapaTable(clsId, stageId, grupo){
  if(cruDe(clsId)) return CRU.etapa(stageId,grupo);
  const rs=racesOf(clsId,stageId); if(!rs.length) return null;
  const ids=entriesWithResult(rs); const pres=S.present[stageId]||{};
  S.entries[clsId].forEach(e=>{ if(pres[e.id]) ids.add(e.id); });
  return {races:rs, ...scoreSeries([...ids], rs, S.rules.etapa, true)};
}
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function diasEtapa(st){ const txt=String(st.dates||'').toLowerCase().replace(/20\d\d/g,' '), y0=stageYear(st), ini=+String(S.season).slice(0,4)||y0, L=[]; let pend=[];
  (txt.match(/\d{1,2}|[a-zç]{3,}/g)||[]).forEach(t=>{ if(/^\d/.test(t)){ pend.push(+t); return; } const m=MESES.indexOf(t.slice(0,3)); if(m<0) return;
    const y=yearIn(st.dates)||(/\//.test(String(S.season))?(m>=8?ini:ini+1):y0);
    pend.forEach(d=>L.push(y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'))); pend=[]; });
  return L; }
const yearIn = t => { const m=String(t||'').match(/(20\d\d)/); return m?+m[1]:null; };
function stageYear(st){ if(!st) return null; const i=S.stages.indexOf(st);
  for(let k=i;k>=0;k--){ const y=yearIn(S.stages[k].dates); if(y) return y; }
  for(let k=i+1;k<S.stages.length;k++){ const y=yearIn(S.stages[k].dates); if(y) return y; }
  return +String(S.season).slice(0,4)||new Date().getFullYear(); }
const norm = t => String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function clsId(name){ const n=norm(name); if(!n) return '';
  const c=clsCampeonato().find(k=>norm(k.name)===n||norm(k.id)===n); if(c) return c.id;
  if(/inf/.test(n)) return 'oinf'; if(/juv/.test(n)) return 'ojuv'; if(/(ilca|laser)?4/.test(n)&&/4/.test(n)) return 'ilca4'; if(/6/.test(n)) return 'ilca6'; if(/pico/.test(n)) return 'pico'; return ''; }
partirMod(S);return{etapaTable,diasEtapa,nEtapa,pontua,classesDe,ehOrg}},
cru:S=>{let CRU=null;const MOD='cru',V={},CAP={},esc=String,fmt=String;
/* Só da página dos cruzeiros: classe ORC e subgrupos (regulamento 7.1.3 e 7.1.4).
   O app.js (comum) chama estas funções quando existem. Barco (em S.entries['cru-orc']):
   {id, name (nome do barco), sail (facultativo), marca, modelo, skipper (timoneiro), club, anoC (ano de construção), cdl, sb (cumpre ORC Sportboat), open (sem certificado válido: «ORC Open»)} */
const CRUZEIROS = function (A) {
  const { S, esc, fmt } = A, CLS = 'cru-orc', MIN = 4;
  const NOMES = { '': 'Geral ORC', sb: 'Sportboat', cla: 'Clássicos', cdlb: 'CDL < 9,00', cdla: 'CDL ≥ 9,00', cert: 'ORC só com certificado', open: 'ORC Open' };
  const SUB = ['sb', 'cla', 'cdlb', 'cdla']; /* subgrupos do regulamento: só se formam com 4 ou mais barcos na prova */
  const grupo = g => (g && NOMES[g] ? g : '');
  const barcos = () => S.entries[CLS] || [];
  const barco = id => barcos().find(e => e.id === id) || { name: '?', sail: '', club: '' };
  const cdlDe = e => { const v = parseFloat(String(e.cdl == null ? '' : e.cdl).replace(',', '.')); return v > 0 ? v : null; };
  const classico = (e, ano) => !!ano && +e.anoC > 1800 && ano - +e.anoC >= 30;

  /* Distribuição dos barcos de uma prova (ids) pelos subgrupos. Sportboat ou Clássico fica só nesse grupo se houver 4;
     senão conta no CDL. Quem cumpre os dois vai primeiro para Sportboat. Devolve {sb:[],cla:[],cdlb:[],cdla:[],de:{id:grupo}}. */
  function distribui(ids, ano) {
    const G = { sb: [], cla: [], cdlb: [], cdla: [], de: {} };
    let resto = ids.slice();
    const tira = (k, f) => { const L = resto.filter(id => f(barco(id))); if (L.length < MIN) return; G[k] = L; resto = resto.filter(id => !L.includes(id)); };
    tira('sb', e => !!e.sb);
    tira('cla', e => classico(e, ano));
    tira('cdlb', e => cdlDe(e) != null && cdlDe(e) < 9);
    tira('cdla', e => cdlDe(e) != null && cdlDe(e) >= 9);
    SUB.forEach(k => G[k].forEach(id => G.de[id] = k));
    return G;
  }
  const membros = (ids, g, ano) => !g ? ids : g === 'cert' ? ids.filter(id => !barco(id).open) : g === 'open' ? ids.filter(id => barco(id).open) : distribui(ids, ano)[g];

  /* Os lugares contam só entre os barcos incluídos: tira os outros das regatas sem estragar os empates. */
  function soEstes(races, ids) {
    const set = new Set(ids);
    return races.map(r => {
      let bloco = 0, ultimo = null;
      const results = [];
      (r.results || []).forEach(x => {
        const chegou = !x.code || x.code === 'SCP' || x.code === 'ZFP';
        if (!x.tie) bloco++; /* também com quem não conta: desclassificado o 1.º de dois empatados, o 2.º não empata com o anterior */
        if (!set.has(x.e)) return;
        if (!chegou) return results.push(x);
        results.push(Object.assign({}, x, { tie: ultimo === bloco })); ultimo = bloco;
      });
      return Object.assign({}, r, { results });
    });
  }

  /* Barcos de uma prova: com pelo menos um resultado que não seja DNC, ou marcados presentes (como na vela ligeira). */
  function daProva(stId) {
    const races = A.racesOf(CLS, stId); if (!races.length) return null;
    const ids = A.entriesWithResult(races), pres = S.present[stId] || {};
    barcos().forEach(e => { if (pres[e.id]) ids.add(e.id); });
    const st = A.stage(stId);
    return { races, ids: barcos().map(e => e.id).filter(id => ids.has(id)), ano: A.stageYear(st) };
  }
  function pontua(P, ids) {
    const races = soEstes(P.races, ids);
    return { races, ...A.scoreSeries(ids, races, S.rules.etapa, true) };
  }

  /* Classificação de uma prova, geral ou de um grupo. null = sem resultados ou grupo não formado. */
  function etapa(stId, g) {
    g = grupo(g);
    const P = daProva(stId); if (!P) return null;
    const L = membros(P.ids, g, P.ano); if (!L.length) return null;
    return Object.assign(pontua(P, L), { grupo: g, de: distribui(P.ids, P.ano).de });
  }

  /* Ranking do Campeonato: um resultado por prova. Os ORC Open contam para formar os grupos, mas não pontuam:
     cada prova é recalculada sem eles. DNC = barcos (com certificado) deste ranking com pelo menos uma prova + 1. */
  function ranking(g) {
    g = grupo(g); if (g === 'open') return null; if (g === 'cert') g = '';
    const races = [];
    A.etapas().forEach(st => {
      const P = daProva(st.id); if (!P) return;
      const L = membros(P.ids, g, P.ano).filter(id => !barco(id).open); if (!L.length) return;
      const T = pontua(P, L), com = A.entriesWithResult(T.races); let ant = null;
      const results = T.rows.filter(x => com.has(x.id)).map(x => { const tie = ant === x.rank; ant = x.rank; return { e: x.id, tie }; });
      if (results.length) races.push({ stage: st.id, cls: CLS, n: 1, prova: true, status: P.races.every(r => r.status === 'confirmada') ? 'confirmada' : 'provisoria', results });
    });
    if (!races.length) return null;
    return Object.assign({ races }, A.scoreSeries([...A.entriesWithResult(races)], races, S.rules.ranking), { grupo: g });
  }

  function chips(cur, noRanking) {
    let c = grupo(cur); if (noRanking && (c === 'cert' || c === 'open')) c = '';
    const L = ['', ...SUB, ...(noRanking ? [] : ['cert', 'open'])];
    return `<div class="tabs" role="group" aria-label="Grupo">${L.map(k => `<button class="chip" data-cat="${k}" aria-pressed="${k === c}">${NOMES[k]}</button>`).join('')}</div>`;
  }

  function tabela(T, labelFn) {
    const mostraGrupo = !!T.de && !SUB.includes(T.grupo);
    const heads = T.races.map(r => `<th class="n" title="${esc((A.stage(r.stage) || {}).name)}${r.prova ? '' : ' · regata ' + r.n}${r.status !== 'confirmada' ? ' · provisória' : ''}">${esc(labelFn(r))}${r.status !== 'confirmada' ? '*' : ''}</th>`).join('');
    return `<div class="scroll"><table><thead><tr><th class="n">Pos.</th><th class="stick">Embarcação</th><th>Vela</th><th>Clube</th><th>Classe</th>${mostraGrupo ? '<th>Grupo</th>' : ''}${heads}<th class="n">Total</th><th class="n">Líq.</th></tr></thead><tbody>
   ${T.rows.map(r => { const e = barco(r.id); return `<tr class="${r.rank <= 3 ? 'top3' : ''}"><td class="n pos">${r.rank}</td><td class="stick big">${esc(e.name)}</td><td>${esc(e.sail)}</td><td>${esc(e.club)}</td><td>${e.open ? 'ORC Open' : 'ORC'}</td>${mostraGrupo ? `<td>${T.de[r.id] ? NOMES[T.de[r.id]] : '—'}</td>` : ''}
     ${r.pts.map((p, k) => `<td class="r ${r.disc[k] ? 'd' : ''}">${r.disc[k] ? '(' + fmt(p) + ')' : fmt(p)}${r.codes[k] ? `<span class="c">${esc(r.codes[k])}</span>` : ''}</td>`).join('')}<td class="n">${fmt(r.total)}</td><td class="n big">${fmt(r.nett)}</td></tr>`; }).join('')}
   </tbody></table></div>`;
  }

  /* Texto quando não há classificação para mostrar numa prova que já tem resultados (grupo não formado ou vazio). */
  function semGrupo(stId, g) {
    g = grupo(g); const P = daProva(stId); if (!P || !g) return '';
    if (!SUB.includes(g)) return `Nesta prova não há barcos em «${NOMES[g]}».`;
    return `Nesta prova o grupo «${NOMES[g]}» não se forma (menos de ${MIN} barcos). Os barcos estão na Geral ORC${g === 'sb' || g === 'cla' ? ' e no grupo do seu CDL, se este se formar' : ''}.`;
  }

  const emPreparacao = '<div class="empty">A inscrição de barcos está em preparação.</div>';
  const rat = v => { const x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return x > 0 ? String(x).replace('.', ',') : '—'; };
  /* Barcos inscritos numa etapa (S.present) ou, sem etapa, todos os da base. */
  /* Antes de haver resultados: barcos inscritos que cumprem o critério do grupo (o mínimo de 4 só decide se o grupo se forma). */
  const criterio = (e, g, ano) => !g ? true : g === 'cert' ? !e.open : g === 'open' ? !!e.open : g === 'sb' ? !!e.sb : g === 'cla' ? classico(e, ano) : g === 'cdlb' ? (cdlDe(e) != null && cdlDe(e) < 9) : g === 'cdla' ? (cdlDe(e) != null && cdlDe(e) >= 9) : true;
  function lista(stId, g) {
    g = grupo(g); let L = barcos(), nota = '';
    const ano = stId ? A.stageYear(A.stage(stId)) : null;
    if (stId) { const p = S.present[stId] || {}; L = L.filter(e => p[e.id]); }
    const total = L.length; L = L.filter(e => criterio(e, g, ano));
    if (g && total && !L.length) return '<div class="empty">Ainda não há barcos inscritos em «' + NOMES[g] + '».</div>';
    if (SUB.includes(g) && L.length < MIN) nota = `<p class="note">Neste momento há ${L.length} barco(s) inscrito(s) em «${esc(NOMES[g])}». O grupo só se forma com ${MIN} ou mais barcos na prova; senão os barcos ficam só na Geral ORC${g === 'sb' || g === 'cla' ? ' e no grupo do seu CDL, se este se formar' : ''}.</p>`;
    L = L.slice().sort((a, b) => String(a.club).localeCompare(String(b.club)) || String(a.name).localeCompare(String(b.name), 'pt'));
    if (!L.length) return '<div class="empty">Ainda não há barcos inscritos' + (stId ? ' nesta etapa' : '') + '.</div>';
    return nota + `<div class="scroll"><table><thead><tr><th class="n">#</th><th class="stick">Embarcação</th><th>Vela</th><th>Marca</th><th>Modelo</th><th>Timoneiro</th><th>Clube</th><th>Classe</th><th class="n">CDL</th><th class="n">ToT</th><th class="n">ToD</th></tr></thead><tbody>${L.map((e, i) => `<tr><td class="n">${i + 1}</td><td class="stick big">${esc(e.name)}</td><td>${esc(e.sail)}</td><td>${esc(e.marca || '')}</td><td>${esc(e.modelo || '')}</td><td>${esc(e.skipper || '')}</td><td>${esc(e.club)}</td><td>${e.open ? 'ORC Open' : 'ORC'}</td><td class="n">${rat(e.cdl)}</td><td class="n">${rat(e.tot)}</td><td class="n">${rat(e.tod)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  return { CLS, grupo, nome: g => NOMES[grupo(g)], chips, etapa, ranking, tabela, semGrupo, lista, emPreparacao, distribui };
};

const modDe = x => x&&x.mod==='cru'?'cru':'lig';
const CLS_ORC='cru-orc';
const cruDe = clsId => CRU&&clsId===CLS_ORC?CRU:null;
function partirMod(T){
  const O={}, stM={}, clM={[CLS_ORC]:'cru'};
  /* Cruzeiros: classe única ORC (os subgrupos são calculados a partir de cada barco, não são classes). */
  if(MOD==='cru'){ if(!(T.classes||[]).some(c=>c&&c.id===CLS_ORC)) (T.classes||(T.classes=[])).push({id:CLS_ORC,name:'ORC',cats:[],mod:'cru'});
    T.entries=T.entries||{}; T.entries[CLS_ORC]=T.entries[CLS_ORC]||[]; }
  (T.stages||[]).forEach(x=>{ if(x&&x.id!=null) stM[x.id]=modDe(x); }); (T.classes||[]).forEach(x=>{ if(x&&x.id!=null) clM[x.id]=modDe(x); });
  const daSt=id=>(stM[id]||'lig')===MOD, daCl=id=>(clM[id]||'lig')===MOD, daItem=x=>x&&x.stage&&stM[x.stage]?stM[x.stage]===MOD:modDe(x)===MOD;
  const arr=(k,f)=>{ if(!Array.isArray(T[k])) return; const a=[],b=[]; T[k].forEach(x=>(f(x)?a:b).push(x)); T[k]=a; if(b.length) O[k]=b; };
  const obj=(k,f)=>{ const v=T[k]; if(!v||typeof v!=='object'||Array.isArray(v)) return; const b={}; let n=0; Object.keys(v).forEach(id=>{ if(!f(id)){ b[id]=v[id]; delete v[id]; n++; } }); if(n) O[k]=b; };
  ['stages','classes','rankings'].forEach(k=>arr(k,x=>modDe(x)===MOD));
  arr('races',r=>daSt(r&&r.stage)); ['notices','docs','sinais'].forEach(k=>arr(k,daItem));
  obj('entries',daCl); obj('present',daSt); obj('out',daSt);
  if(MOD==='cru'){ O.__season=T.season; T.season=T.seasonCru||T.season;   // nos cruzeiros, a época à vista é a dos cruzeiros
    O.__rules=T.rules; T.rules=regrasCru(T.rulesCru); }   // e os descartes também são os deles (rulesCru)
  return O; }
function regrasCru(r){ const de=l=>Array.isArray(l)&&l.length?l.slice():[0,0,0,1]; return {etapa:de(r&&r.etapa), ranking:de(r&&r.ranking)}; }
const cls = id => S.classes.find(c=>c.id===id);
const stage = id => S.stages.find(s=>s.id===id);
const pontua = st => !!st && !st.prova;
const ehOrg = (st,c) => !!st && !!c && (st.club===c || st.club2===c) && !(CAP.provas && c===V.club && !CAP.provas.includes(st.id));
const etapas = () => S.stages.filter(pontua);
const nEtapa = st => pontua(st)?etapas().indexOf(st)+1:0;
const clsCampeonato = () => S.classes.filter(c=>!c.prova);
function classesDe(st){ if(typeof st==='string') st=stage(st); return st&&st.prova?(st.classes||[]).map(cls).filter(Boolean):clsCampeonato(); }
const PEN_RACE=new Set(['DNF','DNS','OCS','UFD','BFD','DSQ','RET','DNE','DGM']), FIN_CODES=new Set(['SCP','ZFP']), NO_DISC=new Set(['DNE','DGM']);
function discardsFor(list,n){ if(!n||!list||!list.length) return 0; return list[Math.min(n,list.length)-1]||0; }
const scpPct = x => { const v=parseFloat(String(x?.pct??'').replace(',','.')); return x?.code==='SCP'&&v>0&&v<=100?v:20; };
const dec1 = v => Math.floor(v*10+0.5+1e-9)/10;
const penPontos = (x,dnf) => dec1(scpPct(x)/100*dnf);
const chegou = x => !x.code||FIN_CODES.has(x.code);
function chegadas(L,f){ let g=0; const A=[]; (L||[]).forEach(x=>{ if(!x.tie) g++; if(chegou(x)&&(!f||f(x))) A.push({x,g}); });
  A.forEach((a,i)=>{ a.lugar=i&&A[i-1].g===a.g?A[i-1].lugar:i+1; }); return A; }
function scoreSeries(entries,races,discList,porEtapa=false){
  const N=entries.length, ids=new Set(entries), T={}, redress=[];
  entries.forEach(e=>T[e]={id:e,pts:[],codes:[]});
  /* Ranking (porEtapa): quem não tem nenhum resultado numa etapa leva DNC = atletas do ranking + 1;
     quem tem pelo menos 1 resultado na etapa e falha/não termina uma regata leva DNF = atletas da etapa + 1. */
  const naEtapa={};
  if(porEtapa) races.forEach(r=>{ const set=naEtapa[r.stage]||(naEtapa[r.stage]=new Set()); (r.results||[]).forEach(x=>{ if(ids.has(x.e)&&x.code!=='DNC') set.add(x.e); }); });
  races.forEach((r,ri)=>{
    const P=porEtapa?naEtapa[r.stage]:null;
    const res=(r.results||[]).filter(x=>ids.has(x.e)&&(!P||P.has(x.e)));
    const boats=P?P.size:new Set(res.filter(x=>x.code!=='DNC').map(x=>x.e)).size;
    const got={}; let place=0,i=0; const fin=chegadas(r.results,x=>ids.has(x.e)&&(!P||P.has(x.e)));
    while(i<fin.length){ let j=i+1; while(j<fin.length&&fin[j].g===fin[i].g) j++;
      const avg=(place+1+place+(j-i))/2;
      for(let k=i;k<j;k++){ const x=fin[k].x; if(got[x.e]) continue; got[x.e]={p:FIN_CODES.has(x.code)?Math.min(dec1(avg+penPontos(x,boats+1)),boats+1):avg,c:x.code||''}; }
      place+=j-i; i=j; }
    for(const x of res){ if(got[x.e]) continue;
      if(x.code==='DNC') got[x.e]=P?{p:boats+1,c:'DNF'}:{p:N+1,c:'DNC'};
      else if(x.code==='RDG') got[x.e]={p:+x.pts||N+1,c:'RDG'};
      else if(x.code==='RDGa'||x.code==='RDGb'){ got[x.e]={p:null,c:x.code}; redress.push([x.e,ri,x.code]); }
      else got[x.e]={p:boats+1,c:x.code}; }
    for(const e of entries){ const g=got[e]||(P&&P.has(e)?{p:boats+1,c:'DNF'}:{p:N+1,c:'DNC'}); T[e].pts.push(g.p); T[e].codes.push(g.c); }
  });
  for(const [e,ri,c] of redress){ const t=T[e], pool=t.pts.filter((p,i)=>i!==ri&&p!=null&&(c==='RDGa'||i<ri));
    t.pts[ri]=pool.length?Math.round(10*pool.reduce((a,b)=>a+b,0)/pool.length)/10:N+1; }
  const nd=discardsFor(discList,races.length);
  const rows=Object.values(T).map(t=>{ const idx=t.pts.map((p,i)=>i).filter(i=>!NO_DISC.has(t.codes[i])).sort((a,b)=>t.pts[b]-t.pts[a]||a-b);
    const ds=new Set(idx.slice(0,nd)); t.disc=t.pts.map((p,i)=>ds.has(i));
    t.total=t.pts.reduce((a,b)=>a+b,0); t.nett=t.pts.reduce((a,p,i)=>a+(ds.has(i)?0:p),0);
    t.kept=t.pts.filter((p,i)=>!ds.has(i)).sort((a,b)=>a-b); return t; });
  const cmp=(a,b)=>{ if(Math.abs(a.nett-b.nett)>1e-9) return a.nett-b.nett;
    for(let i=0;i<Math.min(a.kept.length,b.kept.length);i++) if(a.kept[i]!==b.kept[i]) return a.kept[i]-b.kept[i];
    for(let i=a.pts.length-1;i>=0;i--) if(a.pts[i]!==b.pts[i]) return a.pts[i]-b.pts[i]; return 0; };
  rows.sort(cmp); rows.forEach((r,i)=>r.rank=(i&&cmp(rows[i-1],r)===0)?rows[i-1].rank:i+1);
  return {rows,discards:nd};
}
const stageOrder = id => S.stages.findIndex(s=>s.id===id);
function racesOf(clsId, stageId){
  return S.races.filter(r=>r.cls===clsId && (!stageId||r.stage===stageId)).sort((a,b)=>stageOrder(a.stage)-stageOrder(b.stage)||a.n-b.n);
}
function entriesWithResult(rs){ const s=new Set(); rs.forEach(r=>r.results.forEach(x=>{ if(x.e&&x.code!=='DNC') s.add(x.e); })); return s; }
function etapaTable(clsId, stageId, grupo){
  if(cruDe(clsId)) return CRU.etapa(stageId,grupo);
  const rs=racesOf(clsId,stageId); if(!rs.length) return null;
  const ids=entriesWithResult(rs); const pres=S.present[stageId]||{};
  S.entries[clsId].forEach(e=>{ if(pres[e.id]) ids.add(e.id); });
  return {races:rs, ...scoreSeries([...ids], rs, S.rules.etapa, true)};
}
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function diasEtapa(st){ const txt=String(st.dates||'').toLowerCase().replace(/20\d\d/g,' '), y0=stageYear(st), ini=+String(S.season).slice(0,4)||y0, L=[]; let pend=[];
  (txt.match(/\d{1,2}|[a-zç]{3,}/g)||[]).forEach(t=>{ if(/^\d/.test(t)){ pend.push(+t); return; } const m=MESES.indexOf(t.slice(0,3)); if(m<0) return;
    const y=yearIn(st.dates)||(/\//.test(String(S.season))?(m>=8?ini:ini+1):y0);
    pend.forEach(d=>L.push(y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'))); pend=[]; });
  return L; }
const yearIn = t => { const m=String(t||'').match(/(20\d\d)/); return m?+m[1]:null; };
function stageYear(st){ if(!st) return null; const i=S.stages.indexOf(st);
  for(let k=i;k>=0;k--){ const y=yearIn(S.stages[k].dates); if(y) return y; }
  for(let k=i+1;k<S.stages.length;k++){ const y=yearIn(S.stages[k].dates); if(y) return y; }
  return +String(S.season).slice(0,4)||new Date().getFullYear(); }
const norm = t => String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function clsId(name){ const n=norm(name); if(!n) return '';
  const c=clsCampeonato().find(k=>norm(k.name)===n||norm(k.id)===n); if(c) return c.id;
  if(/inf/.test(n)) return 'oinf'; if(/juv/.test(n)) return 'ojuv'; if(/(ilca|laser)?4/.test(n)&&/4/.test(n)) return 'ilca4'; if(/6/.test(n)) return 'ilca6'; if(/pico/.test(n)) return 'pico'; return ''; }
partirMod(S);CRU=CRUZEIROS({S,esc,fmt,stage,stageYear,etapas,racesOf,entriesWithResult,scoreSeries});return{etapaTable,diasEtapa,nEtapa,pontua,classesDe,ehOrg}},
afw:S=>{const CRU=null,V={},CAP={};
const CLS_ORC='cru-orc';
const cruDe = clsId => CRU&&clsId===CLS_ORC?CRU:null;
const cls = id => S.classes.find(c=>c.id===id);
const stage = id => S.stages.find(s=>s.id===id);
const pontua = st => !!st && !st.prova;
const ehOrg = (st,c) => !!st && !!c && (st.club===c || st.club2===c);
const etapas = () => S.stages.filter(pontua);
const nEtapa = st => pontua(st)?etapas().indexOf(st)+1:0;
const clsCampeonato = () => S.classes.filter(c=>!c.prova);
function classesDe(st){ if(typeof st==='string') st=stage(st); if(st&&st.prova) return (st.classes||[]).map(cls).filter(Boolean);
  const L=clsCampeonato(), t=st&&st.clsT; if(!t) return L; return L.filter(c=>t[c.id]&&t[c.id]!=='C').concat(L.filter(c=>t[c.id]==='C')); }
const chaveCls = c => { const n=norm(c.name); return /wing/.test(n)?'wing':/iq/.test(n)?'iqfoil':/foil/.test(n)?'foil':/fin$/.test(n)?'fin':/raceboard/.test(n)?'raceboard':/^windsurfer$/.test(n)?'windsurfer':/techno/.test(n)?'techno':/divis/.test(n)?'divisao':''; };
const frotaHabitual = st => { const F=classesDe(st).filter(c=>['foil','iqfoil'].includes(chaveCls(c))).map(c=>c.id), o=S.classes.map(c=>c.id).filter(k=>F.includes(k)); return o.length>1?[o]:[]; };
const frotasDe = st => !st?[]:((st.pont||{}).frotas||frotaHabitual(st));
function frotaDe(st,c){ if(typeof st==='string') st=stage(st); const F=frotasDe(st).find(f=>f.includes(c)); if(!F) return [c];
  const tem=classesDe(st), L=F.filter(k=>tem.some(x=>x.id===k)); return L.length>1&&L.includes(c)?L:[c]; }
const nomeFrota = (st,c) => frotaDe(st,c).map(k=>(cls(k)||{}).name||k).join(' + ');
function clsJuntas(st){ const visto=new Set(); return classesDe(st).flatMap(c=>{ if(visto.has(c.id)) return []; const F=frotaDe(st,c.id); F.forEach(k=>visto.add(k));
  return F.length>1?[Object.assign({},cls(F[0]),{name:nomeFrota(st,c.id)})]:[c]; }); }
function regatasDe(clsId,stId){ const F=frotaDe(stId,clsId); if(F.length<2) return racesOf(clsId,stId);
  const R=F.map(c=>racesOf(c,stId)), N=[...new Set(R.flat().map(r=>+r.n))].sort((a,b)=>a-b), o=x=>x.o==null?1e9:x.o;
  return N.map(n=>{ const L=R.map(x=>x.find(r=>+r.n===n)).filter(Boolean); return Object.assign({},L[0],{cls:F[0],status:L.every(r=>r.status==='confirmada')?'confirmada':'provisoria',results:L.flatMap(r=>r.results||[]).sort((a,b)=>o(a)-o(b))}); }); }
const inscCls = (stId,c) => { const r=racesOf(c,stId).find(x=>x.ins), tem=new Set((S.entries[c]||[]).map(e=>e.id)); return r?r.ins.filter(x=>tem.has(x)):stageList(stId,c).map(e=>e.id); };
const comResultado = (clsId,stId) => new Set(regatasDe(clsId,stId).flatMap(r=>(r.results||[]).map(x=>x.e)).filter(Boolean));
const inscDe = (clsId,stId) => new Set([...frotaDe(stId,clsId).flatMap(c=>inscCls(stId,c)),...comResultado(clsId,stId)]);
const ldConta = st => ((st&&st.pont)||{}).ld===1?1:2;
const descDe = st => ((st&&st.pont)||{}).desc||S.rules.etapa;
function ordemChegada(L,vt){ let g=0; const f=[]; vt=+vt||0;
  (L||[]).forEach(x=>{ if(!x.tie) g++; if((!x.code||FIN_CODES.has(x.code))&&!(vt&&x.v===0)) f.push({x,g,v:vt?(x.v==null?vt:Math.min(x.v,vt)):0}); });
  if(vt) f.sort((a,b)=>b.v-a.v);
  f.forEach((a,i)=>{ a.tie=i>0&&f[i-1].g===a.g&&f[i-1].v===a.v; a.lugar=a.tie?f[i-1].lugar:i+1; }); return f; }
const finPontos = (x,lugar,dnf) => x.code==='PRP'?dec1(lugar+Math.min(dec1(.3*dnf),Math.floor((dnf-lugar)*5+1e-9)/10)):FIN_CODES.has(x.code)?Math.min(dec1(lugar+penPontos(x,dnf)),dnf):lugar;
const PEN_RACE=new Set(['DNF','DNS','OCS','UFD','BFD','DSQ','RET','DNE','DGM']), FIN_CODES=new Set(['SCP','ZFP','PRP']), NO_DISC=new Set(['DNE','DGM']);
function discardsFor(list,n){ if(!n||!list||!list.length) return 0; return list[Math.min(n,list.length)-1]||0; }
const scpPct = x => { const v=parseFloat(String(x?.pct??'').replace(',','.')); return x?.code==='SCP'&&v>0&&v<=100?v:20; };
const dec1 = v => Math.floor(v*10+0.5+1e-9)/10;
const penPontos = (x,dnf) => dec1(scpPct(x)/100*dnf);
function scoreSeries(entries,races,discList,porEtapa=false,inscritos=false){
  const N=entries.length, ids=new Set(entries), T={}, redress=[];
  entries.forEach(e=>T[e]={id:e,pts:[],codes:[],vlt:[]});
  /* Ranking (porEtapa): quem não tem nenhum resultado numa etapa leva DNC = atletas do ranking + 1;
     quem tem pelo menos 1 resultado na etapa e falha/não termina uma regata leva DNF = atletas da etapa + 1. */
  const naEtapa={};
  if(porEtapa) races.forEach(r=>{ const set=naEtapa[r.stage]||(naEtapa[r.stage]=new Set()); (r.results||[]).forEach(x=>{ if(ids.has(x.e)&&x.code!=='DNC') set.add(x.e); }); });
  races.forEach((r,ri)=>{
    const P=porEtapa?naEtapa[r.stage]:null;
    const res=(r.results||[]).filter(x=>ids.has(x.e)&&(!P||P.has(x.e)));
    const boats=inscritos?N:P?P.size:new Set(res.filter(x=>x.code!=='DNC').map(x=>x.e)).size;
    const got={}; let place=0,i=0; const fin=ordemChegada(res,r.vt);
    while(i<fin.length){ let j=i+1; while(j<fin.length&&fin[j].tie) j++;
      const avg=(place+1+place+(j-i))/2;
      for(let k=i;k<j;k++){ const x=fin[k].x; if(got[x.e]) continue; got[x.e]={p:finPontos(x,avg,boats+1),c:x.code||'',v:+r.vt&&fin[k].v<+r.vt?fin[k].v:null}; }
      place+=j-i; i=j; }
    for(const x of res){ if(got[x.e]) continue;
      if(x.code==='DNC') got[x.e]=P&&!inscritos?{p:boats+1,c:'DNF'}:{p:N+1,c:'DNC'};
      else if(x.code==='RDG') got[x.e]={p:+x.pts||N+1,c:'RDG'};
      else if(x.code==='RDGa'||x.code==='RDGb'){ got[x.e]={p:null,c:x.code}; redress.push([x.e,ri,x.code]); }
      else got[x.e]={p:boats+1,c:x.code||'DNF'}; }
    for(const e of entries){ const g=got[e]||(P&&P.has(e)?{p:boats+1,c:'DNF'}:{p:N+1,c:'DNC'}); T[e].pts.push(g.p); T[e].codes.push(g.c); T[e].vlt.push(g.v==null?null:g.v); }
  });
  for(const [e,ri,c] of redress){ const t=T[e], pool=t.pts.filter((p,i)=>i!==ri&&p!=null&&!(races[i].meia&&races[i].id===races[ri].id)&&(c==='RDGa'||i<ri));
    t.pts[ri]=pool.length?Math.round(10*pool.reduce((a,b)=>a+b,0)/pool.length)/10:N+1; }
  const nd=discardsFor(discList,races.length);
  const rows=Object.values(T).map(t=>{ const idx=t.pts.map((p,i)=>i).filter(i=>!NO_DISC.has(t.codes[i])).sort((a,b)=>t.pts[b]-t.pts[a]||a-b);
    const ds=new Set(idx.slice(0,nd)); t.disc=t.pts.map((p,i)=>ds.has(i));
    t.total=t.pts.reduce((a,b)=>a+b,0); t.nett=t.pts.reduce((a,p,i)=>a+(ds.has(i)?0:p),0);
    t.kept=t.pts.filter((p,i)=>!ds.has(i)).sort((a,b)=>a-b); return t; });
  /* Windsurf (Apêndice B, A8): 1.º os resultados descartados, do melhor para o pior; 2.º todos os resultados, incluindo os descartados,
     do melhor para o pior; 3.º a última regata, a penúltima… Nas outras contas fica o Apêndice A. */
  const asc=L=>L.slice().sort((x,y)=>x-y), dif=(x,y)=>{ for(let i=0;i<Math.min(x.length,y.length);i++) if(Math.abs(x[i]-y[i])>1e-9) return x[i]-y[i]; return 0; };
  if(inscritos) rows.forEach(t=>{ t.fora=asc(t.pts.filter((p,i)=>t.disc[i])); t.kept=asc(t.pts); });
  const cmp=(a,b)=>{ if(Math.abs(a.nett-b.nett)>1e-9) return a.nett-b.nett;
    if(inscritos){ const d=dif(a.fora,b.fora); if(d) return d; }
    for(let i=0;i<Math.min(a.kept.length,b.kept.length);i++) if(a.kept[i]!==b.kept[i]) return a.kept[i]-b.kept[i];
    for(let i=a.pts.length-1;i>=0;i--) if(a.pts[i]!==b.pts[i]) return a.pts[i]-b.pts[i]; return 0; };
  rows.sort(cmp); rows.forEach((r,i)=>r.rank=(i&&cmp(rows[i-1],r)===0)?rows[i-1].rank:i+1);
  return {rows,discards:nd};
}
const stageOrder = id => S.stages.findIndex(s=>s.id===id);
function racesOf(clsId, stageId){
  return S.races.filter(r=>r.cls===clsId && (!stageId||r.stage===stageId)).sort((a,b)=>stageOrder(a.stage)-stageOrder(b.stage)||a.n-b.n);
}
function entriesWithResult(rs){ const s=new Set(); rs.forEach(r=>r.results.forEach(x=>{ if(x.e&&x.code!=='DNC') s.add(x.e); })); return s; }
function etapaTable(clsId, stageId, grupo){
  if(cruDe(clsId)) return CRU.etapa(stageId,grupo);
  const st=stage(stageId), rs=regatasDe(clsId,stageId); if(!rs.length) return null;
  const ids=inscDe(clsId,stageId);
  const R=ldConta(st)===2?rs.flatMap(r=>r.ld?[Object.assign({},r,{meia:'a'}),Object.assign({},r,{meia:'b'})]:[r]):rs;
  return {races:R, frota:frotaDe(stageId,clsId), ...scoreSeries([...ids], R, descDe(st), true, true)};
}
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function diasEtapa(st){ const txt=String(st.dates||'').toLowerCase().replace(/20\d\d/g,' '), y0=stageYear(st), L=[]; let pend=[];
  let ate=false; const iso=(y,m,d)=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  (txt.match(/\d{1,2}|[a-zç]+/g)||[]).forEach(t=>{ if(/^\d/.test(t)){ pend.push([+t,ate]); ate=false; return; } if(t==='a'||t==='até'||t==='ate'){ ate=true; return; }
    if(t.length<3) return; const m=MESES.indexOf(t.slice(0,3)); if(m<0) return;
    const y=yearIn(st.dates)||y0;
    pend.forEach(([d,aq])=>{ const f=iso(y,m,d); if(aq&&L.length){ const x=new Date(L[L.length-1]+'T12:00:00Z'); for(let n=0;n<30;n++){ x.setUTCDate(x.getUTCDate()+1); const v=x.toISOString().slice(0,10); if(v>=f) break; L.push(v); } } L.push(f); }); pend=[]; });
  return L; }
const yearIn = t => { const m=String(t||'').match(/(20\d\d)/); return m?+m[1]:null; };
function stageYear(st){ if(!st) return null; const i=S.stages.indexOf(st);
  for(let k=i;k>=0;k--){ const y=yearIn(S.stages[k].dates); if(y) return y; }
  for(let k=i+1;k<S.stages.length;k++){ const y=yearIn(S.stages[k].dates); if(y) return y; }
  return +String(S.season).slice(0,4)||new Date().getFullYear(); }
const idadeMax = c => { if(!c) return 0; if(c.idadeMax!=null&&c.idadeMax!=='') return +c.idadeMax||0; return 0; };
const foraIdadeSt = (st,clsId,e) => { const m=idadeMax(cls(clsId)), a=birthYear(e&&e.birth); return !!(st&&m&&a&&stageYear(st)-a>m); };
let IDX=null, IDXsrc=null;
function entIdx(eid){ if(IDXsrc!==S.entries||!IDX||!IDX[eid]){ IDX={}; IDXsrc=S.entries; Object.keys(S.entries||{}).forEach(c=>(S.entries[c]||[]).forEach(e=>{ if(e&&e.id) IDX[e.id]=[c,e]; })); } return IDX[eid]; }
const foraIdade = (stId,eid) => { const x=entIdx(eid); return !!x&&foraIdadeSt(stage(stId),x[0],x[1]); };
const isOut = (stId,eid) => !((S.insc||{})[stId]||{})[eid] || foraIdade(stId,eid);
const stageList = (stId,clsId) => (S.entries[clsId]||[]).filter(e=>!isOut(stId,e.id));
const norm = t => String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function clsId(name){ const n=norm(name); if(!n) return '';
  const c=clsCampeonato().find(k=>norm(k.name)===n||norm(k.id)===n); if(c) return c.id;
  return ''; }
function birthYear(d){ const m=String(d||'').match(/(\d{4})/); return m?+m[1]:null; }
return{etapaTable,diasEtapa,nEtapa,pontua,classesDe,ehOrg,clsJuntas}}};
