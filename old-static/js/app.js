{
const LG=[
 {id:'epl',code:'PL',name:'Премьер-лига',land:'Англия',z:[[4,'cl'],[5,'el'],[6,'ecl'],[17,''],[20,'rel']],
  teams:['Арсенал','Ливерпуль','Ман Сити','Челси','Ньюкасл','Астон Вилла','Тоттенхэм','Ман Юнайтед','Брайтон','Ноттингем Форест','Кристал Пэлас','Борнмут','Брентфорд','Фулхэм','Эвертон','Вест Хэм','Вулверхэмптон','Лидс','Сандерленд','Бернли']},
 {id:'laliga',code:'PD',name:'Ла Лига',land:'Испания',z:[[4,'cl'],[5,'el'],[6,'ecl'],[17,''],[20,'rel']],
  teams:['Реал Мадрид','Барселона','Атлетико','Вильярреал','Атлетик','Бетис','Реал Сосьедад','Сельта','Жирона','Осасуна','Севилья','Валенсия','Райо Вальекано','Мальорка','Хетафе','Эспаньол','Алавес','Эльче','Леванте','Овьедо']},
 {id:'seriea',code:'SA',name:'Серия А',land:'Италия',z:[[4,'cl'],[5,'el'],[6,'ecl'],[17,''],[20,'rel']],
  teams:['Интер','Наполи','Милан','Ювентус','Аталанта','Рома','Комо','Лацио','Болонья','Фиорентина','Торино','Удинезе','Дженоа','Сассуоло','Кальяри','Парма','Лечче','Верона','Кремонезе','Пиза']},
 {id:'bundesliga',code:'BL1',name:'Бундеслига',land:'Германия',z:[[4,'cl'],[5,'el'],[6,'ecl'],[15,''],[16,'po'],[18,'rel']],
  teams:['Бавария','Боруссия Д','Байер','РБ Лейпциг','Штутгарт','Айнтрахт','Фрайбург','Хоффенхайм','Вольфсбург','Майнц','Гладбах','Унион','Вердер','Аугсбург','Кёльн','Гамбург','Хайденхайм','Санкт-Паули']},
 {id:'ligue1',code:'FL1',name:'Лига 1',land:'Франция',z:[[4,'cl'],[5,'el'],[6,'ecl'],[15,''],[16,'po'],[18,'rel']],
  teams:['ПСЖ','Марсель','Монако','Лилль','Ницца','Лион','Страсбур','Ланс','Ренн','Брест','Тулуза','Нант','Осер','Анже','Гавр','Париж ФК','Лорьян','Мец']},
 {id:'ucl',code:'CL',name:'Лига чемпионов',land:'Общий этап',z:[[8,'cl'],[24,'po'],[36,'rel']],ucl:1,
  teams:['ПСЖ','Бавария','Реал Мадрид','Ливерпуль','Арсенал','Барселона','Интер','Ман Сити','Челси','Наполи','Атлетико','Боруссия Д','Байер','Ювентус','Аталанта','Тоттенхэм','Ньюкасл','Бенфика','Спортинг','ПСВ','Марсель','Монако','Вильярреал','Айнтрахт','Атлетик','Галатасарай','Брюгге','Аякс','Олимпиакос','Славия','Копенгаген','Юнион СЖ','Буде-Глимт','Карабах','Пафос','Кайрат']}
];
const TOP5=LG.filter(l=>!l.ucl);
const ZN=u=>u?{cl:'1/8 финала',po:'Плей-офф',rel:'Выбывание'}:{cl:'Лига чемпионов',el:'Лига Европы',ecl:'Лига конференций',po:'Стыковые матчи',rel:'Вылет'};
const ZC={cl:'var(--cl)',el:'var(--el)',ecl:'var(--ecl)',po:'var(--po)',rel:'var(--rel)'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const pois=l=>{const L=Math.exp(-l);let k=0,p=1;do{k++;p*=rnd()}while(p>L);return k-1};
const DAY=864e5,TIMES=['15:00','17:30','20:00','22:00','19:45','21:00'];
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<10||h>=20)?b:c};
const fmtDay=d=>d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
const fmtShort=d=>d.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short'});
const fmtT=d=>d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});

/* demo data: round robin, seeded scores by team strength */
function demo(lg){
 seed=[...lg.id].reduce((a,c)=>a*31+c.charCodeAt(0),7)%2147483646+1;
 const n=lg.teams.length,str=i=>1-i/n;
 let arr=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
 const half=[];
 for(let r=0;r<n-1;r++){const ps=[];for(let i=0;i<n/2;i++){let a=arr[i],b=arr[n-1-i];if((r+i)%2)[a,b]=[b,a];ps.push([a,b])}half.push(ps);arr=[arr[0],arr[n-1],...arr.slice(1,n-1)]}
 let rounds=lg.ucl?half.slice(0,8):[...half,...half.map(ps=>ps.map(([a,b])=>[b,a]))];
 const played=lg.ucl?6:n===18?14:15,gap=lg.ucl?14:7;
 const now=new Date();now.setHours(0,0,0,0);
 lg.rounds=rounds.map((ps,ri)=>ps.map(([h,a],k)=>{
  const d=new Date(now.getTime()-((played-ri-1)*gap+(lg.ucl?1:3)-k%(lg.ucl?2:3))*DAY);
  const [hh,mm]=TIMES[(k+ri)%TIMES.length].split(':');d.setHours(+hh,+mm);
  const m={h:lg.teams[h],a:lg.teams[a],d,st:'NS'};
  if(ri<played){m.st='FT';m.hs=pois(Math.max(.25,1.35+1.7*(str(h)-str(a))));m.as=pois(Math.max(.2,1.05+1.7*(str(a)-str(h))))}
  return m}));
 lg.cur=played;lg.view=played;
}
LG.forEach(demo);

function table(lg){
 const T={};const row=n=>T[n]??=({n,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,f:[]});
 lg.rounds.flat().forEach(m=>{row(m.h);row(m.a)});
 lg.rounds.flat().filter(m=>m.st==='FT').sort((x,y)=>x.d-y.d).forEach(m=>{
  const H=row(m.h),A=row(m.a);H.p++;A.p++;H.gf+=m.hs;H.ga+=m.as;A.gf+=m.as;A.ga+=m.hs;
  if(m.hs>m.as){H.w++;A.l++;H.pts+=3;H.f.push('W');A.f.push('L')}else if(m.hs<m.as){A.w++;H.l++;A.pts+=3;A.f.push('W');H.f.push('L')}else{H.d++;A.d++;H.pts++;A.pts++;H.f.push('D');A.f.push('D')}});
 return Object.values(T).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.n.localeCompare(b.n,'ru'));
}
const zone=(lg,pos)=>{for(const [u,c] of lg.z)if(pos<=u)return c;return ''};

function news(lg,tb){
 const out=[],[t1,t2]=tb,gap=t1.pts-t2.pts,cr=lg.rounds[lg.cur-1]||[],k=`${lg.name} · ${lg.cur}-й тур`;
 out.push({k,h:gap>0?`${t1.n} на первом месте с отрывом в ${gap} ${plural(gap,'очко','очка','очков')}`:`${t1.n} и ${t2.n} делят первое место`,
  p:`У лидера ${t1.pts} ${plural(t1.pts,'очко','очка','очков')} после ${t1.p} ${plural(t1.p,'матча','матчей','матчей')}: ${t1.w} ${plural(t1.w,'победа','победы','побед')}, ${t1.d} вничью, ${t1.l} ${plural(t1.l,'поражение','поражения','поражений')}, разница мячей ${t1.gf}:${t1.ga}.`,
  s:[[t1.pts,'очков'],[t1.w,'побед'],[`${t1.gf}:${t1.ga}`,'мячи'],[t1.p,'матчей']]});
 const big=cr.filter(m=>m.st==='FT').sort((a,b)=>Math.abs(b.hs-b.as)-Math.abs(a.hs-a.as)||(b.hs+b.as)-(a.hs+a.as))[0];
 if(big)out.push({k,h:`${Math.abs(big.hs-big.as)>=3?'Разгром тура':'Главный результат тура'}: ${big.h} — ${big.a} ${big.hs}:${big.as}`});
 const fm=[...tb].sort((a,b)=>b.f.slice(-5).filter(x=>x==='W').length-a.f.slice(-5).filter(x=>x==='W').length)[0],fw=fm.f.slice(-5).filter(x=>x==='W').length;
 out.push({k,h:`Лучшая форма — ${fm.n}: ${fw} ${plural(fw,'победа','победы','побед')} в последних 5 матчах`});
 const at=[...tb].sort((a,b)=>b.gf-a.gf)[0];
 out.push({k,h:`Лучшая атака — ${at.n}: ${at.gf} ${plural(at.gf,'гол','гола','голов')} за ${at.p} ${plural(at.p,'матч','матча','матчей')}`});
 const df=[...tb].sort((a,b)=>a.ga-b.ga)[0];
 out.push({k,h:`Надёжнее всех в обороне ${df.n}: ${df.ga} ${plural(df.ga,'пропущенный мяч','пропущенных мяча','пропущенных мячей')}`});
 const nx=(lg.rounds[lg.cur]||[]).filter(m=>m.st!=='FT'),pos=Object.fromEntries(tb.map((t,i)=>[t.n,i+1]));
 if(nx.length){const g=[...nx].sort((a,b)=>pos[a.h]+pos[a.a]-pos[b.h]-pos[b.a])[0];out.push({k,h:`Главный матч ${lg.cur+1}-го тура: ${g.h} (${pos[g.h]}) — ${g.a} (${pos[g.a]}), ${fmtDay(g.d)}`})}
 else{const last=tb[tb.length-1];out.push({k,h:`${last.n} замыкает таблицу: ${last.pts} ${plural(last.pts,'очко','очка','очков')}`})}
 return out;
}

/* views */
const ini=n=>{const w=n.split(/[\s-]+/).filter(Boolean);return (w.length>1?w[0][0]+w[1][0]:w[0].slice(0,2)).toUpperCase()};
const hue=n=>[...n].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7);
const crest=(n,sm)=>`<span class="crest${sm?' sm':''}" style="--h:${hue(n)}" aria-hidden="true">${esc(ini(n))}</span>`;
const form=f=>`<span class="f">${f.slice(-5).map(x=>`<i class="${x}">${{W:'В',D:'Н',L:'П'}[x]}</i>`).join('')}</span>`;

function newsHTML(items,more){
 const [a,...rest]=items;
 return `<div class="news"><article class="lead-card glass"><div class="kicker">${esc(a.k)}</div><h1>${esc(a.h)}</h1>${a.p?`<p>${esc(a.p)}</p>`:''}
  ${a.s?`<div class="stats">${a.s.map(([v,l])=>`<div><b>${esc(v)}</b><span>${l}</span></div>`).join('')}</div>`:''}</article>
  ${rest.slice(0,4).map((n,i)=>`<article class="nc glass" style="--i:${i+1}"><div class="kicker">${esc(n.k)}</div><h3>${esc(n.h)}</h3>${n.link?`<a class="more" href="#${n.link}">Подробнее о лиге →</a>`:''}</article>`).join('')}</div>
  ${more.length?`<div class="ticker" aria-label="Лента новостей"><div>${[...more,...more].map(n=>`<span><em>${esc(n.k.split(' · ')[0])}</em>${esc(n.h)}</span>`).join('')}</div></div>`:''}`;
}
function card(m,i){
 const fin=m.st==='FT',live=m.st==='LIVE',hw=fin&&m.hs>m.as,aw=fin&&m.as>m.hs;
 return `<article class="mc${live?' live':fin?'':' ns'}" style="--i:${i}"><div class="mc-top"><span>${fmtShort(m.d)}</span><span class="st">${fin?'Завершён':live?'● LIVE':fmtT(m.d)}</span></div>
 <div class="mc-body"><div class="tm${hw?' w':aw?' lo':''}">${crest(m.h)}<span class="nm">${esc(m.h)}</span></div>
 <div class="score">${fin||live?`<b>${m.hs}</b><i>:</i><b>${m.as}</b>`:'<em>vs</em>'}</div>
 <div class="tm${aw?' w':hw?' lo':''}">${crest(m.a)}<span class="nm">${esc(m.a)}</span></div></div></article>`;
}
function roundHTML(lg){
 const ms=[...(lg.rounds[lg.view-1]||[])].sort((a,b)=>a.d-b.d);let day='',h='',i=0,open=false;
 ms.forEach(m=>{const dk=fmtDay(m.d);if(dk!==day){if(open)h+='</div>';day=dk;h+=`<div class="day">${dk}</div><div class="mgrid">`;open=true}h+=card(m,i++)});
 if(open)h+='</div>';
 return h||'<p>Матчей в этом туре нет.</p>';
}
function tableHTML(lg,tb){
 const zs=[...new Set(lg.z.map(z=>z[1]).filter(Boolean))],nm=ZN(lg.ucl);
 return `<div class="tblwrap glass"><div class="scroll"><table><thead><tr><th>#</th><th class="l">Команда</th><th>И</th><th class="opt">В</th><th class="opt">Н</th><th class="opt">П</th><th>Мячи</th><th>РМ</th><th>О</th><th class="opt l">Форма</th></tr></thead><tbody>${tb.map((t,i)=>{const gd=t.gf-t.ga;return `<tr><td class="pos z-${zone(lg,i+1)}">${i+1}</td><td class="l team">${crest(t.n,1)}${esc(t.n)}</td><td>${t.p}</td><td class="opt">${t.w}</td><td class="opt">${t.d}</td><td class="opt">${t.l}</td><td>${t.gf}:${t.ga}</td><td>${gd>0?'+':''}${gd}</td><td class="pts">${t.pts}</td><td class="opt l">${form(t.f)}</td></tr>`}).join('')}</tbody></table></div>
 <div class="legend">${zs.map(z=>`<span style="--c:${ZC[z]}">${nm[z]}</span>`).join('')}</div></div>`;
}

let tblId=TOP5[0].id;
function homeTables(){
 const lg=LG.find(l=>l.id===tblId);
 $('tables').innerHTML=`<div class="ltabs" role="group" aria-label="Выбор лиги">${TOP5.map(l=>`<button type="button" data-t="${l.id}" aria-pressed="${l===lg}">${l.name}</button>`).join('')}</div>${tableHTML(lg,table(lg))}`;
 $('tables').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tblId=b.dataset.t;homeTables()});
}

function render(){
 const id=(location.hash||'#home').slice(1),lg=LG.find(l=>l.id===id);
 $('tabs').innerHTML=[`<a href="#home"${lg?'':' aria-current="page"'}>Все лиги</a>`,...LG.map(l=>`<a href="#${l.id}"${l===lg?' aria-current="page"':''}>${l.name}</a>`)].join('');
 if(!lg){
  const all=LG.map(l=>{const tb=table(l);return {l,tb,ns:news(l,tb)}});
  const cards=TOP5.map(l=>all.find(x=>x.l===l)).map(x=>({...x.ns[0],link:x.l.id}));
  const more=all.flatMap(x=>x.l.ucl?x.ns:x.ns.slice(1));
  $('news').innerHTML=newsHTML(cards,more);
  $('results').innerHTML=all.map(({l},bi)=>{const ms=[...(l.rounds[l.cur-1]||[])].sort((a,b)=>b.d-a.d).slice(0,8);
   return `<div class="lgb glass" style="--i:${bi}"><div class="lgh"><h3>${l.name}</h3><small>${l.land} · ${l.cur}-й тур</small><a class="more" href="#${l.id}">Все матчи →</a></div><div class="mgrid">${ms.map(card).join('')}</div></div>`}).join('');
  $('tbl-title').textContent='Таблицы топ-5 лиг';
  homeTables();
  return;
 }
 const tb=table(lg),ns=news(lg,tb),rcount=lg.rounds.length;
 $('news').innerHTML=newsHTML(ns,ns.slice(1));
 $('results').innerHTML=`<div class="lgb glass"><div class="lgh"><h3>${lg.name}</h3><small>${lg.land}</small><span class="rnd"><button id="prev" type="button" aria-label="Предыдущий тур"${lg.view<=1?' disabled':''}>‹</button><span>${lg.view}-й тур</span><button id="next" type="button" aria-label="Следующий тур"${lg.view>=rcount?' disabled':''}>›</button></span></div>${roundHTML(lg)}</div>`;
 $('tbl-title').textContent=lg.ucl?'Таблица общего этапа':`Таблица · ${lg.name}`;
 $('tables').innerHTML=tableHTML(lg,tb);
 $('prev').onclick=()=>{lg.view=Math.max(1,lg.view-1);render()};
 $('next').onclick=()=>{lg.view=Math.min(rcount,lg.view+1);render()};
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>$('s-'+b.dataset.go).scrollIntoView());

/* real data: football-data.org v4 */
async function loadApi(key){
 const msg=$('apimsg');
 for(const [i,lg] of LG.entries()){
  msg.textContent=`Загрузка ${i+1} из ${LG.length}: ${lg.name}…`;
  const r=await fetch(`https://api.football-data.org/v4/competitions/${lg.code}/matches`,{headers:{'X-Auth-Token':key}});
  if(!r.ok)throw new Error(r.status===403||r.status===400?'ключ не подошёл':`ошибка ${r.status}`);
  const j=await r.json(),by={};
  (j.matches||[]).filter(m=>m.stage==='REGULAR_SEASON'||m.stage==='LEAGUE_STAGE').forEach(m=>{
   const st=m.status==='FINISHED'?'FT':m.status==='IN_PLAY'||m.status==='PAUSED'?'LIVE':'NS';
   (by[m.matchday]??=[]).push({h:m.homeTeam.shortName||m.homeTeam.name||'?',a:m.awayTeam.shortName||m.awayTeam.name||'?',d:new Date(m.utcDate),st,hs:m.score?.fullTime?.home??0,as:m.score?.fullTime?.away??0})});
  const keys=Object.keys(by).map(Number).sort((a,b)=>a-b);
  lg.rounds=keys.map(k=>by[k]);
  const done=lg.rounds.findLastIndex(rd=>rd.some(m=>m.st!=='NS'));
  lg.cur=Math.max(1,done+1);lg.view=lg.cur;
  if(i<LG.length-1)await new Promise(ok=>setTimeout(ok,700));
 }
 $('src').textContent='football-data.org';$('note').textContent='Данные: football-data.org. Таблицы и новости посчитаны по сыгранным матчам.';
 msg.textContent='Готово: реальные данные загружены.';render();
}
$('load').onclick=async()=>{const k=$('key').value.trim();if(!k){$('apimsg').textContent='Вставьте ключ.';return}
 try{localStorage.setItem('fdkey',k)}catch(e){}
 try{await loadApi(k)}catch(e){LG.forEach(demo);render();$('apimsg').textContent=`Не удалось загрузить (${e.message==='Failed to fetch'?'запрос заблокирован':e.message}). Если браузер блокирует запрос (CORS), нужен небольшой сервер-посредник. Сейчас показаны демо-данные.`}};
$('demo').onclick=()=>{try{localStorage.removeItem('fdkey')}catch(e){}$('key').value='';LG.forEach(demo);$('src').textContent='Демо-данные';$('note').textContent='Демо-данные: счета сгенерированы для примера, а таблицы и новости посчитаны по ним.';$('apimsg').textContent='';render()};
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
render();
let saved=null;try{saved=localStorage.getItem('fdkey')}catch(e){}
if(saved){$('key').value=saved;$('load').click()}

/* animated background: night stadium, perspective pitch, floodlights, players passing the ball */
(()=>{
 const c=$('bg'),x=c.getContext('2d'),RM=matchMedia('(prefers-reduced-motion: reduce)');
 let W=0,H=0,sway=0,flashes=[],trail=[];
 const R=Math.random;
 const P=(px,pz)=>{const s=1/(.6+pz*1.6);return [W/2+sway+px*W*.5*s,H*.3+H*.54*s,s]};
 const dust=Array.from({length:70},()=>({x:R(),y:R(),v:.00003+R()*.00008,r:.5+R()*1.6,ph:R()*6.28}));
 const pl=Array.from({length:14},(_,i)=>{const t=i%2,px=R()*1.6-.8,pz=t?.15+R()*.4:.45+R()*.45;return {t,px,pz,tx:px,tz:pz}});
 let pass=null,nextPass=0;
 function size(){const d=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)}
 function line(a,b){const p=P(...a),q=P(...b);x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1])}
 function ring(cx,cz,rx,rz,a0=0,a1=6.283){for(let i=0;i<=40;i++){const a=a0+(a1-a0)*i/40,p=P(cx+Math.cos(a)*rx,cz+Math.sin(a)*rz);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}}
 function frame(t){
  sway=Math.sin(t*.00008)*W*.04;
  /* sky + stands */
  let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#020a06');g.addColorStop(.45,'#05170e');g.addColorStop(1,'#03100a');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,H*.36,W,H*.18);
  /* camera flashes in the crowd */
  if(R()<.08)flashes.push({x:R()*W,y:H*(.37+R()*.16),l:1});
  flashes=flashes.filter(f=>(f.l-=.04)>0);
  flashes.forEach(f=>{const r=g2(f.x,f.y,14*f.l,`rgba(255,255,240,${.9*f.l})`);x.fillStyle=r;x.fillRect(f.x-14,f.y-14,28,28)});
  /* pitch turf with mowing stripes */
  const N=14;
  for(let i=0;i<N;i++){const z0=i/N,z1=(i+1)/N,a=P(-1.15,z0),b=P(1.15,z0),cc=P(1.15,z1),d=P(-1.15,z1);
   x.fillStyle=i%2?'rgba(30,120,66,.22)':'rgba(22,95,52,.22)';x.beginPath();x.moveTo(...a);x.lineTo(...b);x.lineTo(...cc);x.lineTo(...d);x.fill()}
  /* pitch lines */
  x.strokeStyle='rgba(170,255,210,.28)';x.lineWidth=1.3;x.beginPath();
  line([-1,0],[-1,1]);line([1,0],[1,1]);line([-1,1],[1,1]);line([-1,.5],[1,.5]);
  line([-.59,1],[-.59,.843]);line([.59,1],[.59,.843]);line([-.59,.843],[.59,.843]);
  line([-.27,1],[-.27,.948]);line([.27,1],[.27,.948]);line([-.27,.948],[.27,.948]);
  line([-.59,0],[-.59,.157]);line([.59,0],[.59,.157]);line([-.59,.157],[.59,.157]);
  x.stroke();
  x.beginPath();ring(0,.5,.27,.087);x.stroke();
  x.beginPath();ring(0,.843,.27,.087,3.6,5.82);x.stroke();
  /* players */
  pl.forEach(p=>{if(Math.hypot(p.tx-p.px,p.tz-p.pz)<.01||R()<.002){p.tx=Math.max(-.9,Math.min(.9,p.px+(R()-.5)*.5));p.tz=Math.max(.05,Math.min(.97,p.pz+(R()-.5)*.25))}
   p.px+=(p.tx-p.px)*.006;p.pz+=(p.tz-p.pz)*.006;
   const [sx,sy,s]=P(p.px,p.pz),col=p.t?'255,201,77':'61,255,160',r=4.5*s;
   x.fillStyle=g2(sx,sy-r,r*5,`rgba(${col},.35)`);x.fillRect(sx-r*5,sy-r*6,r*10,r*10);
   x.fillStyle=`rgba(${col},.95)`;x.beginPath();x.arc(sx,sy-r,r,0,6.283);x.fill()});
  /* passes */
  if(!pass&&t>nextPass){const tm=R()<.5?0:1,mates=pl.filter(p=>p.t===tm),a=mates[R()*mates.length|0];let b=mates[R()*mates.length|0];if(b===a)b=mates[(mates.indexOf(a)+1)%mates.length];pass={a,b,t0:t,d:900+R()*900}}
  if(pass){const u=Math.min(1,(t-pass.t0)/pass.d),e=u<.5?2*u*u:1-(-2*u+2)**2/2,
   px=pass.a.px+(pass.b.px-pass.a.px)*e,pz=pass.a.pz+(pass.b.pz-pass.a.pz)*e,[sx,sy,s]=P(px,pz);
   trail.push([sx,sy-Math.sin(Math.PI*e)*H*.06*s-4*s]);if(u>=1){pass=null;nextPass=t+400+R()*900}}
  if(trail.length>40)trail.shift();
  if(!pass)trail.splice(0,2);
  if(trail.length>1){x.lineCap='round';for(let i=1;i<trail.length;i++){const k=i/trail.length;x.strokeStyle=`rgba(220,255,235,${k*.8})`;x.lineWidth=k*3;x.beginPath();x.moveTo(...trail[i-1]);x.lineTo(...trail[i]);x.stroke()}
   const [bx,by]=trail[trail.length-1];x.fillStyle=g2(bx,by,18,'rgba(255,255,255,.55)');x.fillRect(bx-18,by-18,36,36);x.fillStyle='#fff';x.beginPath();x.arc(bx,by,3,0,6.283);x.fill()}
  /* floodlights */
  x.globalCompositeOperation='lighter';
  [[.06,.05,1],[.94,.05,-1],[.3,.02,1],[.7,.02,-1]].forEach(([lx,ly,dir],i)=>{
   const X=lx*W,Y=ly*H,a=Math.PI/2-dir*(.55+Math.sin(t*.0003+i*1.7)*.12),len=H*1.3,sp=.16;
   const gr=x.createLinearGradient(X,Y,X+Math.cos(a)*len,Y+Math.sin(a)*len);gr.addColorStop(0,'rgba(210,255,230,.13)');gr.addColorStop(1,'rgba(210,255,230,0)');
   x.fillStyle=gr;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a-sp)*len,Y+Math.sin(a-sp)*len);x.lineTo(X+Math.cos(a+sp)*len,Y+Math.sin(a+sp)*len);x.fill();
   x.fillStyle=g2(X,Y,40,'rgba(230,255,240,.8)');x.fillRect(X-40,Y-40,80,80)});
  /* floating dust in the light */
  dust.forEach(d=>{d.y-=d.v*16;if(d.y<0){d.y=1;d.x=R()}const a=.25+.35*Math.sin(t*.002+d.ph);x.fillStyle=`rgba(200,255,225,${a})`;x.beginPath();x.arc(d.x*W,d.y*H,d.r,0,6.283);x.fill()});
  x.globalCompositeOperation='source-over';
 }
 function g2(px,py,r,col){const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));return g}
 function loop(t){if(!document.hidden)frame(t);if(!RM.matches)requestAnimationFrame(loop)}
 size();addEventListener('resize',()=>{size();if(RM.matches)frame(performance.now())});
 RM.matches?frame(0):requestAnimationFrame(loop);
})();
}
