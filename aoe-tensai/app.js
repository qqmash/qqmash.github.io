(async()=>{ // обёртка: обычный (не module) скрипт, чтобы карта открывалась и без сервера, и с file://

// Данные подгружаются из файлов (старая версия держала всё внутри HTML: const D=...)
const API=(window.CONFIG&&window.CONFIG.API!=null)?window.CONFIG.API:null; // null = сайт только для просмотра (GitHub Pages)
// [старое] const getJ=(u,o)=>fetch(u,o).then(r=>r.json());
// [старое] const [D,PD,MAP]=await Promise.all([getJ('data/geo.json'),getJ('data/paths.json'),getJ('data/map.json',{cache:'no-cache'})]);
const D=window.GEO,PD=window.PATHS,MAP=window.MAPDATA; // данные лежат в data/*.js и подключаются обычными <script>
document.getElementById('P').innerHTML=PD.map((d,i)=>`<path id="r${i}" d="${d}"/>`).join('');
const F={ger:['Германия','#999999'],tur:['Турция','#ffffbf'],fra:['Франция','#1f78b4'],pol:['Полинезия','#ff7f00'],rus:['Россия','#ffff33'],bra:['Бразилия','#b2df8a'],eng:['Англия','#d73027'],chn:['Китай','#0f8554'],rom:['Рим','#88419d'],sho:['Шошоны','#41b6c4'],jap:['Япония (ИИ)','#fafcfd'],han:['Новая Ганза','#a0b2e6'],svf:['Союз вольных городов','#cf597e'],rch:['Революционный Китай','#4d004b'],bar:['Варвары Юрсона Высокого','#bf812d'],neu:['Нейтральные','#d1dbdd']};
const PL=['ger','tur','fra','pol','rus','bra','eng','chn','rch','rom','sho'],N=D.n.length,BASE=D.o.slice(),/* старое: BASE=D.o.split(' ') */NB=D.nb,NS='http://www.w3.org/2000/svg';
const $=i=>document.getElementById(i),EL=[];for(let i=0;i<N;i++)EL.push($('r'+i));
let db,me=null,ov={},facs={},moves=[],round=1,sel=null,act=null,all=false,free=false,pick=null,cur=new Array(N).fill(''),hl=new Map(),oks=new Set(),ats=new Set();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sw=f=>`<span class="sw" style="background:${F[f][1]}"></span>`,ic=f=>D.icons[f]?`<img class="ic" src="${D.icons[f]}">`:sw(f);
const owner=i=>ov[i]?ov[i].o:BASE[i],nm=i=>D.n[i],NMAX=6;
const units=i=>{const v=ov[i];if(v&&v.u!=null)return v.u;return owner(i)==='neu'?0:10000};
const chance=(A,D)=>{if(D<=0)return 1;const k=A/(D*1.5);return k/(1+k)};
const lt=m=>m.t==='a'?`⚔ ${m.A.toLocaleString('ru')} vs ${m.pu.toLocaleString('ru')}, шанс ${m.p}%: ${m.win?'победа':'поражение'}`:m.t==='e'?'назначен владелец':m.t==='t'?`↦ ${m.A.toLocaleString('ru')} из ${esc(nm(m.fr))}`:'захват';
async function H(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const salt=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('');
let MS=12,tok=null,ES=null,trFrom=null,trm=new Map();
const api=(p,b)=>fetch((API||'')+p,{method:'POST',headers:{'content-type':'application/json',...(tok?{authorization:'Bearer '+tok}:{})},body:JSON.stringify(b||{})}).then(r=>r.json()).catch(()=>({err:'Нет связи с сервером'}));
// markers
const MK={};for(const f of PL){const im=document.createElementNS(NS,'image');im.setAttribute('href',D.icons[f]||fbIcon(f));im.setAttribute('width',12);im.setAttribute('height',12);$('MK').append(im);MK[f]=im}
function mark(){for(const f of PL){const s=facs[f]&&facs[f].start,h=D.home[f],x=s!=null?D.c[2*s]:h[1],y=s!=null?D.c[2*s+1]:h[2];MK[f].setAttribute('x',x-MS/2);MK[f].setAttribute('y',y-MS/2)}}
// pan/zoom
let vb=[0,0,1220,615],drag=false,st=null;const M=$('map');const sv=()=>{M.setAttribute('viewBox',vb.map(v=>+v.toFixed(2)).join(' '));scaleMk()};
function zoom(k,mx,my){const w=Math.min(1220,Math.max(25,vb[2]*k)),h=w*615/1220;vb=[Math.max(0,Math.min(1220-w,mx-(mx-vb[0])*w/vb[2])),Math.max(0,Math.min(615-h,my-(my-vb[1])*h/vb[3])),w,h];sv()}
M.onwheel=e=>{e.preventDefault();const p=M.getBoundingClientRect();zoom(e.deltaY>0?1.2:.83,vb[0]+(e.clientX-p.left)/p.width*vb[2],vb[1]+(e.clientY-p.top)/p.height*vb[3])};
$('zi').onclick=()=>zoom(.6,vb[0]+vb[2]/2,vb[1]+vb[3]/2);$('zo').onclick=()=>zoom(1.6,vb[0]+vb[2]/2,vb[1]+vb[3]/2);
M.onpointerdown=e=>{st={x:e.clientX,y:e.clientY,v:[...vb]};drag=false};
M.onpointermove=e=>{if(!st)return;const p=M.getBoundingClientRect(),dx=e.clientX-st.x,dy=e.clientY-st.y;if(Math.abs(dx)+Math.abs(dy)>6)drag=true;if(drag){vb[0]=Math.max(0,Math.min(1220-vb[2],st.v[0]-dx*vb[2]/p.width));vb[1]=Math.max(0,Math.min(615-vb[3],st.v[1]-dy*vb[3]/p.height));sv()}};
M.onpointerup=e=>{const wasDrag=drag;st=null;if(wasDrag)return;if(edClick(e))return;const t=e.target;if(t&&t.dataset&&t.dataset.k){selItem(t.dataset.k);return}if(t&&t.tagName==='path'&&t.id[0]==='r'){const i=+t.id.slice(1);if(pick)choose(i);else{sel=i;selK=null;draw()}}};
function focus(i){const w=90,h=w*615/1220,x=D.c[2*i],y=D.c[2*i+1];vb=[Math.max(0,Math.min(1220-w,x-w/2)),Math.max(0,Math.min(615-h,y-h/2)),w,h];sv()}
$('q').onkeydown=e=>{if(e.key!=='Enter')return;const q=e.target.value.trim().toLowerCase();if(!q)return;const hit=[];for(let i=0;i<N;i++)if(nm(i).toLowerCase().includes(q))hit.push(i);if(!hit.length)return;const k=hit.indexOf(sel);sel=hit[(k+1)%hit.length];focus(sel);draw()};
// logic
const fsAct=()=>!me?[]:me.role==='admin'?(all?PL:[act||PL[0]]):Object.keys(facs).filter(f=>facs[f].player===me.u);
const ncUsed=f=>facs[f]&&facs[f].rd===round?facs[f].nc||0:0;
const ncLeft=f=>free?99:NMAX-ncUsed(f);
let atk=new Map();
function reach(from,f,mx){const m=new Map([[from,0]]),q=[from];for(let k=0;k<q.length;k++){const i=q[k],d=m.get(i);if(d>=mx)continue;for(const j of NB[i])if(!m.has(j)&&owner(j)===f){m.set(j,d+1);q.push(j)}}m.delete(from);return m}
function calcHl(){hl=new Map();atk=new Map();trm=new Map();if(!me||pick)return;if(trFrom!=null){trm=reach(trFrom,owner(trFrom),3);return}for(const f of fsAct()){if(me.role!=='admin'&&!(facs[f]&&facs[f].start!=null))continue;const left=ncLeft(f)>0;for(let i=0;i<N;i++){if(owner(i)!==f)continue;const u=units(i)>0;for(const j of NB[i]){const o=owner(j);if(o===f)continue;if(o==='neu'){if(left&&!hl.has(j))hl.set(j,{f,fr:i})}else if(u){if(!atk.has(j))atk.set(j,[]);atk.get(j).push({f,i})}}}}}
async function cmd(c){const r=await api('/api/cmd',c),m=r.err||r.info||'';$('msg').textContent=m;if(m)setTimeout(()=>{if($('msg').textContent===m)$('msg').textContent=''},7000);return r}
const take=r=>{const c=hl.get(r);if(c)cmd({a:'take',r,f:c.f,free})};
const attack=(r,i,A)=>cmd({a:'attack',r,i,A,free});
const setOwner=(r,o)=>cmd({a:'owner',r,o});
const undo=m=>cmd({a:'undo',id:m.id});
const claim=async f=>{const r=await cmd({a:'claim',f});if(!r.err){pick=f;draw()}};
async function choose(i){if(owner(i)!==pick)return;const r=await cmd({a:'start',i});if(!r.err){pick=null;sel=i;draw()}}
// ui
// [старое] function draw(){
function draw(){renderLegend();
 for(let i=0;i<N;i++){const o=owner(i);if(cur[i]!==o){cur[i]=o;EL[i].setAttribute('class','f_'+o)}}
 calcHl();const ns=new Set([...hl.keys(),...trm.keys()]);
 for(const i of oks)if(!ns.has(i))EL[i].classList.remove('ok');for(const i of ns)if(!oks.has(i))EL[i].classList.add('ok');oks=ns;const as=new Set(atk.keys());for(const i of ats)if(!as.has(i))EL[i].classList.remove('at');for(const i of as)if(!ats.has(i))EL[i].classList.add('at');ats=as;
 if(draw.s!=null&&draw.s!==sel)EL[draw.s].classList.remove('sel');if(sel!=null){EL[sel].classList.add('sel');$('P').appendChild(EL[sel])}draw.s=sel;mark();
 $('rd').innerHTML=`Ход: <b>${round}</b>`;if(!me){pub();return}
 $('who').textContent=me.u+(me.role==='admin'?' (админ)':'');
 let c='';if(me.role==='admin'){c=`<label><input type="checkbox" id="ca" ${all?'checked':''}> за все фракции</label> <label><input type="checkbox" id="cf" ${free?'checked':''}> без лимита</label> `+(all?'':`<select id="cs">${PL.map(f=>`<option value="${f}" ${f===(act||PL[0])?'selected':''}>${F[f][0]}</option>`).join('')}</select> `)+`<button id="cn">След. ход ▶</button> `}
 $('ctl').innerHTML=c+'<button class="g" id="co">Выйти</button>';
 if($('ca'))$('ca').onchange=e=>{all=e.target.checked;draw()};if($('cf'))$('cf').onchange=e=>{free=e.target.checked;draw()};if($('cs'))$('cs').onchange=e=>{act=e.target.value;draw()};
 if($('cn'))$('cn').onclick=()=>cmd({a:'next'});$('co').onclick=()=>{me=null;tok=null;trFrom=null;if(ES)ES.close();sel=null;$('auth').style.display='none';openStream();draw()};
 let h='';const mf=fsAct(),adm=me.role==='admin';
 if(!adm&&!mf.length){h=`<h3>Выберите фракцию</h3><p class="mu">Затем отметьте стартовую локацию на карте.</p>`+PL.filter(f=>!facs[f]).map(f=>`<div class="row"><button data-f="${f}" class="cl">${ic(f)}${F[f][0]}</button></div>`).join('')}
 else if(pick||(!adm&&facs[mf[0]].start==null)){pick=pick||mf[0];h=`<h3>Стартовая локация</h3><p>${ic(pick)}${F[pick][0]}: нажмите на один из ваших регионов на карте (значок фракции стоит на исходной позиции).</p><button class="g" id="hm">Показать мои земли</button>`}
 else{if(!adm){const f=mf[0];let k=0,uu=0;for(let i=0;i<N;i++)if(owner(i)===f){k++;uu+=units(i)}h=`<h3>${ic(f)}${F[f][0]}</h3><p class="mu">Старт: ${esc(nm(facs[f].start))}. Регионов: ${k}, войск: ${uu.toLocaleString('ru')}. Пустых земель захвачено в этом ходу: <b>${ncUsed(f)}/${NMAX}</b>. Белым подсвечены свободные земли, красным — цели для атаки.</p>`}
  else h=`<h3>Режим администратора</h3><p class="mu">Белым подсвечены регионы, доступные для захвата. Журнал показывает ходы всех фракций.</p>`;
  if(sel!=null){const o=owner(sel),c=hl.get(sel),at=atk.get(sel),D=units(sel);
   h+=`<h3>${esc(nm(sel))}</h3><p>${sw(o)}${F[o][0]} · войск: <b>${D.toLocaleString('ru')}</b></p><p class="mu">Соседи: ${NB[sel].slice(0,10).map(n=>esc(nm(n))).join(', ')}${NB[sel].length>10?'…':''}</p>`;
   if(trFrom!=null){const tm=trm.get(sel);h+=`<p><b>Переброска из ${esc(nm(trFrom))}</b> (${units(trFrom).toLocaleString('ru')}): выберите подсвеченный регион — до 3 шагов по своим землям.</p>`;
    if(tm)h+=`<div class="row"><input type="number" id="xn" min="1" max="${units(trFrom)}" value="${units(trFrom)}" style="width:100px"><button id="xg">Переместить (шагов: ${tm})</button></div>`;
    h+=`<button class="g" id="xc">Отмена</button>`}
   else if(c)h+=`<button id="tk">Захватить пустую землю за ${F[c.f][0]}</button> <span class="mu">лимит: ${ncLeft(c.f)>50?'∞':ncLeft(c.f)}</span>`;
   else if(at)h+=`<p class="mu">Оборона ×1.5. Шанс победы = k/(1+k), k = атака/(оборона×1.5).</p>`+at.map((s,k)=>`<div class="row" style="align-items:center">${ic(s.f)}<span>${esc(nm(s.i))} (${units(s.i).toLocaleString('ru')})</span><input type="number" class="au" data-k="${k}" min="1" max="${units(s.i)}" value="${units(s.i)}" style="width:90px"><b class="ch"></b><button class="ab" data-k="${k}">В атаку</button></div>`).join('');
   else if(mf.includes(o)&&units(sel)>0)h+=`<button id="trs">Перебросить войска отсюда</button>`;
   else h+='<span class="mu">Действий нет</span>';
   if(adm)h+=`<div class="row"><select id="so">${Object.keys(F).map(f=>`<option value="${f}" ${f===o?'selected':''}>${F[f][0]}</option>`).join('')}</select><button id="sb" class="g">Назначить владельца</button></div>`}
  const lg=moves.filter(m=>adm||mf.includes(m.f)).sort((a,b)=>b.ts-a.ts).slice(0,60);
  h+=`<h3>Журнал ходов</h3>`+(lg.map(m=>`<div class="mv">#${m.round} ${sw(m.f)}${F[m.f][0]} → ${esc(nm(m.r))} <span class="mu">${lt(m)}</span> <span class="mu">(${esc(m.by)})</span>${adm?` <button class="g" data-u="${m.id}" style="padding:1px 6px">отмена</button>`:''}</div>`).join('')||'<p class="mu">Пока пусто</p>')}
 $('side').innerHTML=h+ext(false);wireExt();
 document.querySelectorAll('.cl').forEach(b=>b.onclick=()=>claim(b.dataset.f));
 if($('hm'))$('hm').onclick=()=>{const i=BASE.findIndex((o,k)=>owner(k)===pick);if(i>=0)focus(D.home[pick][0]===undefined?i:D.home[pick][0])};
 document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>undo(moves.find(m=>m.id===b.dataset.u)));
 document.querySelectorAll('.au').forEach(inp=>{const upd=()=>{const s=atk.get(sel)[+inp.dataset.k];inp.parentNode.querySelector('.ch').textContent=Math.round(chance(Math.min(+inp.value||0,units(s.i)),units(sel))*100)+'%'};inp.oninput=upd;upd()});
 document.querySelectorAll('.ab').forEach(b=>b.onclick=()=>{const s=atk.get(sel)[+b.dataset.k];attack(sel,s.i,+b.parentNode.querySelector('.au').value)});
 if($('tk'))$('tk').onclick=()=>take(sel);
 if($('trs'))$('trs').onclick=()=>{trFrom=sel;draw()};if($('xc'))$('xc').onclick=()=>{trFrom=null;draw()};
 if($('xg'))$('xg').onclick=async()=>{const r=await cmd({a:'xfer',from:trFrom,to:sel,n:+$('xn').value,free});if(!r.err){trFrom=null;draw()}};if($('sb'))$('sb').onclick=()=>setOwner(sel,$('so').value)}
// auth + db
function apply(c,docs){if(c==='g_regions'){ov={};for(const k in docs)ov[+k.slice(1)]=docs[k]}else if(c==='g_facs')facs=docs;else if(c==='g_moves')moves=Object.entries(docs).map(([id,v])=>({...v,id}));else if(c==='g_world')round=docs.meta?docs.meta.round:1}
function boot(){
 const go=async reg=>{const u=$('lu').value.trim().toLowerCase(),p=$('lp').value;$('le').textContent='';
  const r=await api(reg?'/api/register':'/api/login',{u,p});if(r.err){$('le').textContent=r.err;return}
  tok=r.token;me={u:r.u,role:r.role};openStream();
  $('auth').style.display='none';draw()};
 $('bl').onclick=()=>go(false);$('br').onclick=()=>go(true);$('lp').onkeydown=e=>{if(e.key==='Enter')go(false)}}
function openStream(){if(API==null)return;if(ES)ES.close();ES=new EventSource(API+'/api/stream'+(tok?'?t='+tok:''));ES.onmessage=e=>{const m=JSON.parse(e.data);apply(m.c,m.docs);draw()}}
// ================= Новые модули: слои карты, публичный просмотр, редактор (только админ через Server.js) =================
const IDX=new Map(D.ids.map((x,i)=>[x,i]));
for(const [id,o] of Object.entries(MAP.own||{}))if(IDX.has(id))BASE[IDX.get(id)]=o; // базовые правки владельцев от админа
const RES={'Железо':['#7a8aa0','⚙'],'Золотая руда':['#d4a017','★'],'Камень':['#9a8f80','▲'],'Лошади':['#8b5a2b','♞'],'Нефть':['#222','▼'],'Уголь':['#444','■'],'Уран':['#3d9a46','☢']};
// [старое] const resIcon=t=>{const[c,g]=RES[t]||['#888','?'];return'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="${c}" stroke="#fff" stroke-width="2"/><text x="16" y="22" font-size="17" text-anchor="middle" fill="#fff" font-family="sans-serif">${g}</text></svg>`)};
const RESF={'Железо':'iron','Золотая руда':'gold','Камень':'stone','Лошади':'horses','Нефть':'oil','Уголь':'coal','Уран':'uranium'};
const resIcon=t=>'assets/icons/'+(RESF[t]||'iron')+'.png';
function fbIcon(f){return'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="${F[f][1]}" stroke="#fff" stroke-width="2"/><text x="16" y="21" font-size="13" text-anchor="middle" fill="#fff" font-family="sans-serif">${F[f][0][0]}</text></svg>`)}
const LY=$('LY'),G={};for(const k of['sea','roads','cities','res']){G[k]=document.createElementNS(NS,'g');G[k].id='L_'+k;LY.append(G[k])}
let selK=null,SHOW={sea:1,roads:1,cities:1,res:1},ed={tool:null,res:'Железо',name:'',pts:[],tmp:null,dirty:false,open:false};
const SHOWR={};Object.keys(RES).forEach(t=>SHOWR[t]=1); // отдельная галочка для каждого ресурса
const mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
const pathOf=a=>'M'+a.map(q=>q[0]+' '+q[1]).join('L');
// [старое] function buildLayers(){for(const g of Object.values(G))g.textContent='';
// [старое]  (MAP.sea||[]).forEach((a,i)=>{const p=mk('path',{d:pathOf(a),class:'sr'});p.dataset.k='s:'+i;G.sea.append(p)});
// [старое]  (MAP.roads||[]).forEach((a,i)=>{const p=mk('path',{d:pathOf(a),class:'rd'});p.dataset.k='r:'+i;G.roads.append(p)});
// [старое]  (MAP.cities||[]).forEach(c=>{const g=mk('g',{class:'cy'}),im=mk('image',{href:'assets/city.png',class:'cyi'}),tx=mk('text',{class:'lb'});im.dataset.k='c:'+c.id;im.dataset.x=c.x;im.dataset.y=c.y;tx.dataset.x=c.x;tx.dataset.y=c.y;tx.textContent=c.name;const ti=mk('title',{});ti.textContent=c.name;im.append(ti);g.append(im,tx);G.cities.append(g)});
// [старое]  (MAP.res||[]).forEach(r=>{const im=mk('image',{href:resIcon(r.t),class:'rsi'});im.dataset.k='x:'+r.id;im.dataset.x=r.x;im.dataset.y=r.y;const ti=mk('title',{});ti.textContent=r.t;im.append(ti);G.res.append(im)});
// [старое]  for(const k in SHOW)G[k].style.display=SHOW[k]?'':'none';scaleMk()}
// [старое] function scaleMk(){const w=M.clientWidth||1000,u=vb[2]/w;MS=26*u;const cs=20*u,rs=16*u;
// [старое]  for(const f of PL){if(MK[f]){MK[f].setAttribute('width',MS);MK[f].setAttribute('height',MS)}}mark();
// [старое]  for(const e of document.querySelectorAll('.cyi'))e.setAttribute('width',cs),e.setAttribute('height',cs),e.setAttribute('x',e.dataset.x-cs/2),e.setAttribute('y',e.dataset.y-cs/2);
// [старое]  for(const e of document.querySelectorAll('.rsi'))e.setAttribute('width',rs),e.setAttribute('height',rs),e.setAttribute('x',e.dataset.x-rs/2),e.setAttribute('y',e.dataset.y-rs/2);
// [старое]  const show=vb[2]<420;for(const e of document.querySelectorAll('.lb')){e.style.display=show?'':'none';e.setAttribute('x',+e.dataset.x+cs*.6);e.setAttribute('y',+e.dataset.y+cs*.25);e.setAttribute('font-size',11*u)}}
// [старое] addEventListener('resize',scaleMk);
const CSIZE=34,RSIZE=30,ESIZE=44; // размеры иконок в ЭКРАННЫХ пикселях: города / ресурсы / эмблемы фракций (не зависят от масштаба карты)
let LBS=[],scKey='';
function buildLayers(){for(const g of Object.values(G))g.textContent='';$('LB').textContent='';LBS=[];
 (MAP.sea||[]).forEach((a,i)=>{const p=mk('path',{d:pathOf(a),class:'sr'});p.dataset.k='s:'+i;G.sea.append(p)});
 (MAP.roads||[]).forEach((a,i)=>{const p=mk('path',{d:pathOf(a),class:'rd'});p.dataset.k='r:'+i;G.roads.append(p)});
 (MAP.cities||[]).forEach(c=>{const im=mk('image',{href:'assets/icons/city.png',class:'cyi'});im.dataset.k='c:'+c.id;im.dataset.x=c.x;im.dataset.y=c.y;const ti=mk('title',{});ti.textContent=c.name;im.append(ti);G.cities.append(im);
  const l=document.createElement('div');l.className='cl'+(c.t==='Столица'?' cap':'');l.textContent=c.name;$('LB').append(l);LBS.push({x:c.x,y:c.y,el:l})});
 (MAP.res||[]).forEach(r=>{const im=mk('image',{href:resIcon(r.t),class:'rsi'});im.dataset.k='x:'+r.id;im.dataset.x=r.x;im.dataset.y=r.y;im.dataset.t=r.t;const ti=mk('title',{});ti.textContent=r.t;im.append(ti);G.res.append(im)});
 applyShow();scaleMk(true)}
function applyShow(){for(const k of['sea','roads','cities'])G[k].style.display=SHOW[k]?'':'none';for(const e of document.querySelectorAll('.rsi'))e.style.display=SHOWR[e.dataset.t]!==0?'':'none';placeLabels()}
function scaleMk(force){const w=M.clientWidth||1000,key=vb[2]+'|'+w;if(!force&&key===scKey){placeLabels();return}scKey=key;const u=vb[2]/w;MS=ESIZE*u;
 for(const f of PL){if(MK[f]){MK[f].setAttribute('width',MS);MK[f].setAttribute('height',MS)}}mark();
 const cs=CSIZE*u,rs=RSIZE*u;
 for(const e of document.querySelectorAll('.cyi'))e.setAttribute('width',cs),e.setAttribute('height',cs),e.setAttribute('x',e.dataset.x-cs/2),e.setAttribute('y',e.dataset.y-cs/2);
 for(const e of document.querySelectorAll('.rsi'))e.setAttribute('width',rs),e.setAttribute('height',rs),e.setAttribute('x',e.dataset.x-rs/2),e.setAttribute('y',e.dataset.y-rs/2);
 placeLabels()}
function placeLabels(){const m=M.getScreenCTM(),r=$('mw').getBoundingClientRect();if(!m)return;const off=CSIZE/2+4;
 for(const e of LBS){const x=m.a*e.x+m.e-r.left,y=m.d*e.y+m.f-r.top;
  if(!SHOW.cities||x<-150||x>r.width+150||y<-30||y>r.height+30){e.el.style.display='none';continue}
  e.el.style.display='';e.el.style.transform=`translate(${(x+off).toFixed(1)}px,${y.toFixed(1)}px) translateY(-50%)`}}
addEventListener('resize',()=>scaleMk(true));
const cityIn=i=>(MAP.cities||[]).filter(c=>c.r===D.ids[i]),resIn=i=>(MAP.res||[]).filter(r=>r.r===D.ids[i]);
function itemInfo(k){if(!k)return'';const[t,id]=[k[0],k.slice(2)];
// [старое]  if(t==='c'){const c=MAP.cities.find(x=>x.id===id);if(!c)return'';const r=c.r?IDX.get(c.r):null;return`<h3>🏙 ${esc(c.name)}</h3><p class="mu">${r!=null?esc(nm(r))+' · '+sw(owner(r))+F[owner(r)][0]:'вне регионов'}</p>`}
 if(t==='c'){const c=MAP.cities.find(x=>x.id===id);if(!c)return'';const r=c.r?IDX.get(c.r):null;return`<h3><img class="ic" src="assets/icons/city.png">${esc(c.name)}</h3><p class="mu">${c.t?esc(c.t)+' · ':''}${r!=null?esc(nm(r))+' · '+sw(owner(r))+F[owner(r)][0]:'вне регионов'}</p>`}
 if(t==='x'){const c=MAP.res.find(x=>x.id===id);if(!c)return'';const r=c.r?IDX.get(c.r):null;return`<h3><img class="ic" src="${resIcon(c.t)}">${esc(c.t)}</h3><p class="mu">${r!=null?esc(nm(r))+' · '+sw(owner(r))+F[owner(r)][0]:''}${c.civ?'<br>Цивилизация: '+esc(c.civ):''}</p>`}return''}
function legend(open){const c={};for(let i=0;i<N;i++){const o=owner(i);c[o]=(c[o]||0)+1}
 return`<details ${open?'open':''}><summary><b>Легенда и фракции</b></summary>`+Object.keys(F).filter(f=>f!=='jap'||c.jap).map(f=>`<div class="mv">${sw(f)}${F[f][0]} <span class="mu">— ${c[f]||0}</span></div>`).join('')+`</details>`}
// [старое] const LN={sea:'Морские пути',roads:'Сухопутные дороги',cities:'Города',res:'Ресурсы'};
// [старое] function ext(open){let h=`<h3>Слои</h3><div class="row">`+Object.keys(LN).map(k=>`<label><input type="checkbox" class="lyt" data-l="${k}" ${SHOW[k]?'checked':''}> ${LN[k]}</label>`).join('')+`</div>`;
// [старое]  if(sel!=null){const cs=cityIn(sel),rs=resIn(sel);if(cs.length)h+=`<p class="mu">Города региона: ${cs.map(c=>'🏙 '+esc(c.name)).join(', ')}</p>`;if(rs.length)h+=`<p class="mu">Ресурсы региона: ${rs.map(r=>esc(r.t)).join(', ')}</p>`}
// [старое]  h+=itemInfo(selK)+legend(open);
// [старое]  if(API!=null&&me&&me.role==='admin')h+=edPanel();return h}
// [старое] function wireExt(){document.querySelectorAll('.lyt').forEach(c=>c.onchange=()=>{SHOW[c.dataset.l]=c.checked?1:0;G[c.dataset.l].style.display=c.checked?'':'none'});edWire()}
const LN={sea:'Морские пути',roads:'Сухопутные дороги',cities:'Города'};
function ext(open){let h=`<h3>Слои</h3><div class="row">`+Object.keys(LN).map(k=>`<label><input type="checkbox" class="lyt" data-l="${k}" ${SHOW[k]?'checked':''}> ${LN[k]}</label>`).join('')+`</div>`;
 const cnt={};(MAP.res||[]).forEach(r=>cnt[r.t]=(cnt[r.t]||0)+1);
 h+=`<h3>Ресурсы</h3><div class="row"><button class="g" id="rall">Все</button><button class="g" id="rnone">Скрыть все</button></div><div class="rlist">`+Object.keys(RES).map(t=>`<label class="rl"><input type="checkbox" class="lyr" data-t="${t}" ${SHOWR[t]!==0?'checked':''}><img class="ic" src="${resIcon(t)}">${t} <span class="mu">${cnt[t]||0}</span></label>`).join('')+`</div>`;
 if(sel!=null){const cs=cityIn(sel),rs=resIn(sel);if(cs.length)h+=`<p class="mu">Города региона: ${cs.map(c=>esc(c.name)).join(', ')}</p>`;if(rs.length)h+=`<p class="mu">Ресурсы региона: ${rs.map(r=>esc(r.t)).join(', ')}</p>`}
 h+=itemInfo(selK); // [старое: +legend(open) — легенда теперь в левом нижнем углу карты]
 if(API!=null&&me&&me.role==='admin')h+=edPanel();return h}
function wireExt(){document.querySelectorAll('.lyt').forEach(c=>c.onchange=()=>{SHOW[c.dataset.l]=c.checked?1:0;applyShow()});
 document.querySelectorAll('.lyr').forEach(c=>c.onchange=()=>{SHOWR[c.dataset.t]=c.checked?1:0;applyShow()});
 if($('rall'))$('rall').onclick=()=>{for(const t in SHOWR)SHOWR[t]=1;applyShow();draw()};if($('rnone'))$('rnone').onclick=()=>{for(const t in SHOWR)SHOWR[t]=0;applyShow();draw()};edWire()}
// ---- легенда: цвета и иконки фракций, левый нижний угол, полупрозрачный фон ----
let LGo=true;
const facIcon=f=>f==='bar'?'assets/icons/barbarians.png':(D.icons[f]||fbIcon(f));
const swx=f=>f==='bar'?'<span class="sw lgbar"></span>':f==='han'?'<span class="sw lghan"></span>':f==='jap'?'<span class="sw lgjap"></span>':`<span class="sw" style="background:${F[f][1]}"></span>`;
function renderLegend(){const c={};for(let i=0;i<N;i++){const o=owner(i);c[o]=(c[o]||0)+1}
 const rows=Object.keys(F).filter(f=>f!=='jap'||c.jap).map(f=>`<div class="lr">${swx(f)}<img src="${facIcon(f)}" alt="">${F[f][0]}<span class="mu">${c[f]||0}</span></div>`).join('');
 $('lg').innerHTML=`<div class="lt" id="lgt">Фракции ${LGo?'▾':'▸'}</div>`+(LGo?rows:'');$('lgt').onclick=()=>{LGo=!LGo;renderLegend()}}
function pub(){if(API==null)$('rd').innerHTML='';$('ctl').innerHTML=API!=null?'<button id="li">Вход</button>':'';if($('li'))$('li').onclick=()=>$('auth').style.display='flex';
 let h='';if(sel!=null){const o=owner(sel);h=`<h3>${esc(nm(sel))}</h3><p>${sw(o)}${F[o][0]}</p>`;if(API!=null)h+=`<p class="mu">Войск: ${units(sel).toLocaleString('ru')}</p>`}
 else h='<p class="mu">Нажмите на регион, город или ресурс. Без регистрации доступен просмотр карты.</p>';
 $('side').innerHTML=h+ext(true);wireExt()}
function selItem(k){selK=k;if(k[0]==='c'){const c=MAP.cities.find(x=>x.id===k.slice(2));if(c&&c.r&&IDX.has(c.r))sel=IDX.get(c.r)}else if(k[0]==='x'){const c=MAP.res.find(x=>x.id===k.slice(2));if(c&&c.r&&IDX.has(c.r))sel=IDX.get(c.r)}draw()}
// ---- редактор (виден только админу, вошедшему на Server.js) ----
const TOOLS={city:'Город',res:'Ресурс',road:'Дорога',sea:'Мор. путь',del:'Удалить'};
function edPanel(){let h=`<h3>Редактор карты ${ed.dirty?'<span style="color:#f90">● не сохранено</span>':''}</h3><div class="row">`+Object.keys(TOOLS).map(k=>`<button class="${ed.tool===k?'':'g'} edt" data-t="${k}">${TOOLS[k]}</button>`).join('')+`</div>`;
 if(ed.tool==='city')h+=`<input id="edn" placeholder="Название города" value="${esc(ed.name)}"><p class="mu">Нажмите на карту, чтобы поставить город.</p>`;
 if(ed.tool==='res')h+=`<select id="edr">${Object.keys(RES).map(t=>`<option ${t===ed.res?'selected':''}>${t}</option>`).join('')}</select><p class="mu">Нажмите на карту, чтобы поставить ресурс.</p>`;
 if(ed.tool==='road'||ed.tool==='sea')h+=`<p class="mu">Ставьте точки кликами (${ed.pts.length}).</p><div class="row"><button id="edf">Завершить линию</button><button id="edx" class="g">Отмена</button></div>`;
 if(ed.tool==='del')h+=`<p class="mu">Нажмите на город, ресурс, дорогу или путь, чтобы удалить.</p>`;
 if(sel!=null){const cur=MAP.own&&MAP.own[D.ids[sel]]||'';h+=`<p class="mu">Базовый владелец региона «${esc(nm(sel))}» (до игровых захватов):</p><select id="edo"><option value="">по умолчанию (${F[D.o[sel]][0]})</option>${Object.keys(F).map(f=>`<option value="${f}" ${f===cur?'selected':''}>${F[f][0]}</option>`).join('')}</select>`}
 return h+`<div class="row"><button id="eds">Сохранить на сервер</button><button id="edd" class="g">Скачать map.js</button></div><p class="mu">Чтобы изменения увидели все на GitHub Pages: закоммитьте data/map.js.</p>`}
function edWire(){document.querySelectorAll('.edt').forEach(b=>b.onclick=()=>{ed.tool=ed.tool===b.dataset.t?null:b.dataset.t;edCancel();LY.classList.toggle('edit',ed.tool==='del');draw()});
 if($('edn'))$('edn').oninput=e=>ed.name=e.target.value;if($('edr'))$('edr').onchange=e=>ed.res=e.target.value;
 if($('edf'))$('edf').onclick=edFinish;if($('edx'))$('edx').onclick=()=>{edCancel();draw()};
 if($('edo'))$('edo').onchange=e=>{const id=D.ids[sel];MAP.own=MAP.own||{};if(e.target.value){MAP.own[id]=e.target.value;BASE[sel]=e.target.value}else{delete MAP.own[id];BASE[sel]=D.o[sel]}ed.dirty=true;draw()};
 if($('eds'))$('eds').onclick=async()=>{const r=await api('/api/map',{map:MAP});$('msg').textContent=r.err||'Карта сохранена в data/map.json';if(!r.err){ed.dirty=false;draw()}};
// [старое]  if($('edd'))$('edd').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(MAP)],{type:'application/json'}));a.download='map.json';a.click()}}
 if($('edd'))$('edd').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['window.MAPDATA='+JSON.stringify(MAP)+';'],{type:'text/javascript'}));a.download='map.js';a.click()}}
function edCancel(){ed.pts=[];if(ed.tmp){ed.tmp.remove();ed.tmp=null}}
function edFinish(){if(ed.pts.length>1){(ed.tool==='road'?MAP.roads:MAP.sea).push(ed.pts.slice());ed.dirty=true;buildLayers()}edCancel();draw()}
addEventListener('keydown',e=>{if(!ed.tool)return;if(e.key==='Enter'&&document.activeElement.tagName!=='INPUT')edFinish();if(e.key==='Escape'){edCancel();draw()}});
function edClick(e){if(!ed.tool||!me||me.role!=='admin'||API==null)return false;
 const t=e.target,pt=M.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(M.getScreenCTM().inverse()),x=Math.round(q.x*100)/100,y=Math.round(q.y*100)/100;
 const rid=t&&t.tagName==='path'&&t.id&&t.id[0]==='r'?D.ids[+t.id.slice(1)]:null,uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
 if(ed.tool==='city'){MAP.cities.push({id:'c'+uid(),name:ed.name||'Город',x,y,r:rid});ed.dirty=true}
 else if(ed.tool==='res'){MAP.res.push({id:'x'+uid(),t:ed.res,x,y,r:rid});ed.dirty=true}
 else if(ed.tool==='road'||ed.tool==='sea'){ed.pts.push([x,y]);if(!ed.tmp){ed.tmp=mk('path',{class:ed.tool==='road'?'rd':'sr'});LY.append(ed.tmp)}ed.tmp.setAttribute('d',pathOf(ed.pts));draw();return true}
 else if(ed.tool==='del'){const k=t&&t.dataset&&t.dataset.k;if(k){const[a,id]=[k[0],k.slice(2)];if(a==='c')MAP.cities=MAP.cities.filter(c=>c.id!==id);else if(a==='x')MAP.res=MAP.res.filter(c=>c.id!==id);else if(a==='r')MAP.roads.splice(+id,1);else if(a==='s')MAP.sea.splice(+id,1);ed.dirty=true}}
 buildLayers();draw();return true}
buildLayers();

boot();if(API!=null)openStream();draw();

})();
