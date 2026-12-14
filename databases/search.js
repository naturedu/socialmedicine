'use strict';
const $=s=>document.getElementById(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=k=>'<svg class="ico" aria-hidden="true"><use href="#i-'+k+'"/></svg>';
const external=(name,href)=>/^https?:\/\//i.test(href)?'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+icon('ext')+'</a>':'';
const belongs=(r,db)=>db==='all'||r.db===db||(db==='02'&&r.also);
const number=r=>r.also?(db==='02'?r.also+' / '+r.id:r.id+' / '+r.also):r.db==='04'?r.aliases[0]||r.id:r.id;
const shownDB=r=>db==='02'&&r.also?'02':r.db;
const storage='sxm.public.bookmarks.1',limit=12;
let bookmarks=new Set(),persistent=true;
try{bookmarks=new Set(JSON.parse(localStorage.getItem(storage)||'[]').filter(k=>byID.has(k)))}catch{persistent=false}
let db='all',tab='',term='',filter={},page=1,sort='',favorites=false,active=null,items=[],words=[],highlightRE,delay,toastTimer;
const config=()=>configs[tab||db];
const idOrder=new Intl.Collator('zh-CN',{numeric:true});
const pool={all:allRows,...Object.fromEntries(dbKeys.map(k=>[k,allRows.filter(r=>belongs(r,k))])),...aux};
function toast(s){const t=$('toast');($('dialog').open?$('dialog'):document.body).append(t);t.textContent=s;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2400)}
function waves(){
  let svg='<defs><linearGradient id="lit"><stop stop-color="#74dbc2" stop-opacity="0"/><stop offset=".4" stop-color="#97ddbb" stop-opacity=".55"/><stop offset="1" stop-color="#cbebaf" stop-opacity=".9"/></linearGradient></defs>';
  for(let i=0;i<36;i++){
    const path='M0 '+(144+i*4)+' C 254 '+(340-i*5)+' 354 '+(5+i*6)+' 546 '+(84+i*4)+' S 755 '+(21+i*7)+' 882 '+(-50+i*4);
    svg+='<path d="'+path+'" fill="none" stroke="url(#lit)" opacity="'+(.31+.3*Math.cos(i/8)**2)+'" stroke-width="'+(i%9===0?1.25:.68)+'"/>';
  }
  for(let i=0;i<14;i++)svg+='<path fill="none" stroke="url(#lit)" stroke-width=".7" opacity=".44" d="M120 '+(206+i*6)+' Q 400 '+(330-i*4)+' 605 '+(138+i*8)+' T 855 '+(13+i*9)+'"/>';
  for(const [x,y,r] of [[546,84,4],[546,156,3],[546,212,3.8],[722,75,3.5],[392,175,3],[645,201,2.3],[736,127,2.5]]){
    svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(r+5)+'" stroke="#fbdca1" opacity=".25" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#f5d995"/>';
  }
  $('waves').innerHTML=svg;
}
function urlState(row){
  const p=new URLSearchParams();
  if(row&&favorites){
    p.set('db',shownDB(row));
    if(row.tab)p.set('view',row.tab);
    p.set('item',row.key);
    return '#'+p;
  }
  if(db!=='all')p.set('db',db);
  if(tab)p.set('view',tab);
  if(term.trim())p.set('q',term.trim());
  if(favorites&&!row)p.set('saved','1');
  for(const [k,v] of Object.entries(filter))if(v)p.set(k,v);
  if(sort)p.set('sort',sort);
  if(page>1)p.set('page',page);
  if(row)p.set('item',row.key);
  return p.size?'#'+p:'';
}
function restore(){
  const p=new URLSearchParams(location.hash.slice(1)),key=p.get('db');
  db=dbKeys.includes(key)?key:'all';
  tab=(subsets[db]||[]).find(([k])=>k===p.get('view'))?.[0]||'';
  term=(p.get('q')||'').slice(0,140);favorites=p.get('saved')==='1';
  filter={};for(const k of config().filters||[])if(p.get(k))filter[k]=p.get(k).slice(0,160);
  page=Math.max(1,parseInt(p.get('page'),10)||1);
  sort=['id','desc','asc'].includes(p.get('sort'))?p.get('sort'):'';
  $('q').value=term;
  if($('dialog').open)$('dialog').close();
  render(false);
  const r=byID.get(p.get('item'));if(r)showRecord(r);
}
function mark(v){
  const s=String(v??'');
  if(!highlightRE)return esc(s);
  let out='',last=0;
  for(const m of s.matchAll(highlightRE)){
    out+=esc(s.slice(last,m.index))+'<mark>'+esc(m[0])+'</mark>'; last=m.index+m[0].length;
  }
  return out+esc(s.slice(last));
}
const codeSet=new Set(['pend','pending','included','core','ext','bg','pos','neg','mix','neu','unc']);
function match(r){
 const value=r.indexText??=r.searchFields?norm(r.searchFields+' '+r.ref):r.search;
 for(const w of words){
  if(!r.tab&&((w==='医保支付改革'&&r.db==='01')||(w==='医保公众态度'&&belongs(r,'02'))||(w==='科研资助'&&r.db==='04')))continue;
  if(r.also&&['drg/dip','drgs/dip'].includes(w))continue;
  if(r.codes&&codeSet.has(w)){if(!r.codes.includes(w.toUpperCase()))return false;continue}
  if(/^(?:[eadqgwm]\d{3}|[rq]\d{4})$/.test(w)){if(!r.ids.some(i=>norm(i)===w))return false;continue}
  if(/^(19|20)\d\d$/.test(w)&&!r.tab){if(r.year!==+w)return false;continue}
  if(r.codes&&/^\d+$/.test(w)){if(+r.aliases[0]!==+w)return false;continue}
  if(!value.includes(w))return false;
 }
 return true;
}
function quickScore(r){
 if(!words.length)return 0;
 if(words.length===1&&r.ids.some(id=>norm(id)===words[0]))return 10;
 if(r.main===words.join(' '))return 9;
 if(words.every(w=>r.main.includes(w)))return 6;
 return words.some(w=>r.main.includes(w))?4:1;
}
const featured=['E001','G017','R0004','MOE-612968389b5c2f68','T-001'];
function ordered(rows){
 if(sort==='id')return rows.slice().sort((a,b)=>idOrder.compare(shownDB(a),shownDB(b))||idOrder.compare(number(a),number(b)));
 if(sort)return rows.slice().sort((a,b)=>a.year&&b.year?(sort==='desc'?b.year-a.year:a.year-b.year):b.year-a.year);
 const groups=new Map();
 for(const r of rows){
   const score=words.length?quickScore(r):(db==='all'&&featured.includes(r.id)?10:0);
   if(!groups.has(score))groups.set(score,[[],[],[],[],[]]);
   groups.get(score)[db==='all'?+r.db-1:0].push(r);
 }
 const result=[];
 for(const score of [...groups.keys()].sort((a,b)=>b-a)){
   const lists=groups.get(score);
   const length=Math.max(...lists.map(x=>x.length));
   for(let i=0;i<length;i++)for(const list of lists)if(list[i])result.push(list[i]);
 }
 return result;
}
function tally(rows,key){
 const map=new Map();
 for(const r of rows){const v=r.facets[key];if(v)map.set(v,(map.get(v)||0)+1)}
 return [...map].sort((a,b)=>key==='年份'?(+b[0]||0)-(+a[0]||0):b[1]-a[1]);
}
function render(persist=true){
  words=[...new Set(norm(term).split(' ').filter(Boolean))];
  highlightRE=words.length?new RegExp(words.slice().sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^$()|[\]\\]/g,'\\$&')).join('|'),'giu'):null;
  const cfg=config(),single=db!=='all';
  const base=favorites?[...bookmarks].map(k=>byID.get(k)).filter(Boolean):allRows;
  const matched=base.filter(match);
  const candidates=tab?aux[tab].filter(match):single?matched.filter(r=>belongs(r,db)):matched;
  const ok=(r,except)=>Object.entries(filter).every(([k,v])=>k===except||r.facets[k]===v);
  items=ordered(candidates.filter(r=>ok(r)));
  const pages=Math.max(1,Math.ceil(items.length/limit));
  page=Math.min(pages,page);
  $('heading').textContent=favorites?'我的收藏':cfg.title;
  document.title=(favorites?'我的收藏':cfg.title)+' · 思娴社医数据库';
  $('scope').textContent=single?'数据库 '+db:favorites?'本机保存':'01 — 05';
  $('clear').hidden=!term;
  $('q').placeholder=favorites?'在收藏中输入检索词':innerWidth<450?({all:'多个检索词用空格分隔','01':'查议题、平台或编号','02':'查留言、回应或编号','03':'查平台、态度或行号','04':'查题名、单位或批准号','05':'查题名词、学校或年度',query:'查检索式、组别或编号',groups:'查年份、平台或类型',cases:'查地点、体验或费用'})[tab||db]:cfg.hint;
  $('examples').innerHTML='<span>试试</span>'+cfg.examples.map(x=>'<button data-demo="'+esc(x)+'">'+esc(x)+'</button>').join('');
  $('fav').setAttribute('aria-pressed',favorites);
  $('num').textContent=bookmarks.size;
  $('dbs').innerHTML=['all',...dbKeys].map(k=>{
    let n= k==='all'?matched.length:matched.filter(r=>belongs(r,k)).length;
    return '<button class="db db'+k+'" data-db="'+k+'" aria-pressed="'+(db===k)+'"><span class="idx">'+(k==='all'?icon('grid'):k)+'</span><span>'+configs[k].name+'</span><b>'+fmt(n)+'</b></button>';
  }).join('');
  $('countNote').textContent=favorites?'收藏只保存在当前浏览器。':tab?'各库按主表计数，附表单独统计。':single?'各库显示关键词命中数，筛选只作用于当前库。':'01 与 02 的重复释义已合并，保留双编号。';
  $('subsets').innerHTML=!favorites&&subsets[db]?subsets[db].map(([k,name])=>'<button data-tab="'+k+'" aria-pressed="'+(tab===k)+'">'+name+' <small>'+fmt(pool[k||db].length)+'</small></button>').join(''):'';
  $('context').innerHTML=favorites?'<span>收藏保存在本机浏览器，可按库筛选和导出。</span><button data-exit>退出收藏</button>':single?'<span>'+esc(cfg.note)+'</span><button data-info>来源与引用 '+icon('ext')+'</button>':'';
  $('resultsTitle').innerHTML=(tab==='query'?'检索式':db==='05'?'统计结果':'检索结果')+' <strong>'+fmt(items.length)+'</strong><small> 项</small>';
  $('sort').value=sort;
  $('share').hidden=favorites;
  $('export').disabled=!items.length;
  $('filters').innerHTML=(cfg.filters||[]).map(k=>{
   const values=tally(candidates.filter(r=>ok(r,k)),k);
   if(filter[k]&&!values.some(([v])=>v===filter[k]))values.push([filter[k],0]);
   return '<select data-facet="'+k+'" aria-label="'+k+'" class="'+(filter[k]?'selected':'')+'"><option value="">全部'+k+'</option>'+values.map(([v,n])=>'<option value="'+esc(v)+'" '+(filter[k]===v?'selected':'')+'>'+esc(v)+' ('+fmt(n)+')</option>').join('')+'</select>';
  }).join('')+(db==='03'&&!tab?'<button data-strict aria-pressed="'+(filter.筛选状态==='确证窗内'&&filter.初筛范围==='主题相关')+'">严格主题</button>':'')+(Object.keys(filter).length?'<button data-clean>清除筛选</button>':'');
  if(words.length&&!tab&&!favorites){
   const matches=Object.entries(aux).filter(([k])=>db==='all'||(k==='cases'?'03':'02')===db).map(([k,rows])=>[k,rows.filter(match).length]).filter(([,n])=>n);
   $('status').innerHTML=matches.length?'<span>附表也有命中</span>'+matches.map(([k,n])=>'<button data-aux="'+k+'">'+({query:'原检索式',groups:'分组统计',cases:'来华就医案例'})[k]+' '+fmt(n)+icon('next')+'</button>').join(''):'';
  }else $('status').innerHTML='';
  const chart=cfg.chart;
  $('dist').hidden=!chart||!items.length;
  if(chart&&items.length){
    const groups=tally(items,chart).sort((a,b)=>b[1]-a[1]).slice(0,6);
    $('dist').innerHTML='<h3>'+icon('chart')+chart+'分布</h3>'+groups.map(([v,n])=>'<button data-bar="'+esc(v)+'" aria-label="筛选'+esc(v)+'，'+fmt(n)+'项"><span>'+esc(v)+'</span><small>'+fmt(n)+'</small><i style="width:'+Math.max(1,n/groups[0][1]*100)+'%"></i></button>').join('');
  }
  $('list').innerHTML=items.length?items.slice((page-1)*limit,page*limit).map(rowHTML).join(''):emptyHTML();
  const show=new Set([1,pages,page-1,page,page+1].filter(n=>n>0&&n<=pages));
  $('pages').innerHTML=pages<=1?'':'<button aria-label="上一页" data-page="'+(page-1)+'" '+(page===1?'disabled':'')+'>‹</button>'+Array.from(show).sort((a,b)=>a-b).map((n,i,a)=>(i&&n>a[i-1]+1?'<span>…</span>':'')+'<button data-page="'+n+'" '+(page===n?'aria-current="page"':'')+'>'+n+'</button>').join('')+'<button aria-label="下一页" data-page="'+(page+1)+'" '+(page===pages?'disabled':'')+'>›</button>';
  if(persist)history.replaceState(null,'',location.pathname+location.search+urlState());
}
function emptyHTML(){
 if(!allRows.length)return '<div class="empty">公开索引加载失败，请刷新页面。<a href="'+appURL+'">重新打开检索页</a></div>';
 const blank=favorites&&!bookmarks.size;
 return '<div class="empty">'+icon(blank?'bookmark':'search')+'<h3>'+(blank?'还没有收藏':'没有符合条件的结果')+'</h3><p>'+(blank?'点击记录旁的书签，稍后可在这里查看。':db==='05'?'试试更短的题名词。未公开的组合不代表篇数为零。':db==='03'&&!tab?'帖子表只含匿名编码。查地点或费用，请切换到案例附表。':'试试减少一个关键词，或清除当前筛选条件。')+'</p><button data-empty>'+(blank?'浏览五库':'清空检索条件')+'</button></div>';
}
function label(r){
 const key=shownDB(r);
 return '<span class="label db'+key+'">'+key+' '+configs[key].name+'</span>';
}
function saveBtn(r){
 const saved=bookmarks.has(r.key);
 return '<button class="save" data-save="'+esc(r.key)+'" aria-pressed="'+saved+'" title="'+(saved?'取消收藏':'收藏')+'" aria-label="'+(saved?'取消收藏':'收藏')+esc(number(r))+'">'+icon('bookmark')+'</button>';
}
function rowHTML(r){
 const ref=number(r);
 const etc=r.tab?configs[r.tab].title:r.meta;
 const matchNote=words.length&&words.some(w=>!norm(join(r.title,r.body,etc,ref)).includes(w))?Object.entries({...r.facets,...r.details}).filter(([k,v])=>v&&words.some(w=>norm(v).includes(w)&&!norm(join(r.title,r.body,etc,ref)).includes(w))).slice(0,2).map(([k,v])=>k+' · '+v):[];
 return '<article class="result"><button class="open" data-show="'+esc(r.key)+'"><span class="line">'+label(r)+'<span class="ref">'+mark(ref)+'</span><span class="meta">'+mark(etc)+'</span></span><strong>'+mark(r.title)+icon('next')+'</strong><span class="body">'+mark(r.body)+'</span>'+(matchNote.length?'<span class="why">'+mark(join(...new Set(matchNote)))+'</span>':'')+'</button>'+saveBtn(r)+'</article>';
}


function cite(k){
 const c=configs[k];
 return (k==='03'?'Du, Sixian 等':'杜思娴')+'（2026）. '+c.full+' [数据集]. '+(k==='02'?'GitHub Pages':'Zenodo, v1.0.0')+'. '+c.url;
}
const detailsFor=r=>Object.entries(r.details).filter(([,v])=>v!==null&&v!==undefined&&v!=='');
function modal(tag,html){
 $('modalTag').innerHTML=tag;
 $('detail').innerHTML=html;
 if(!$('dialog').open)$('dialog').showModal();
 $('dialog').scrollTop=0;
}
function showRecord(r){
 active=r;
 const sources=r.also?['01','02']:[r.db];
 const note=r.tab?configs[r.tab].note:r.also?'01、02 库收录同一条匿名释义，引用时请同时注明两库。':configs[r.db].note;
 const links=[...(r.links||[]),...sources.map(k=>[k+' 库来源',configs[k].url])];
 modal(label(r)+'<span>'+esc(number(r))+'</span>'+saveBtn(r),
   '<h2 id="modalTitle">'+mark(r.title)+'</h2><p class="lead">'+mark(r.body)+'</p><dl>'+detailsFor(r).map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+mark(v)+'</dd>').join('')+'<dt>数据表</dt><dd>'+esc(r.file)+'</dd></dl><p class="callout">'+esc(note)+'</p><div class="links">'+links.map(([n,u])=>external(n,u)).join('')+'</div><div class="modalActions"><button data-copy="text">'+icon('copy')+(r.tab==='query'?'复制检索式':'复制条目')+'</button><button data-copy="cite">复制引用</button><button data-copy="link">'+icon('link')+'复制链接</button></div>');
}
function guide(credits=false){
 active=null;
 const head=credits?'数据来源与引用':'检索指南';
 const intro=credits?'<p>本页索引取自下列公开版本，整理于 2026 年 12 月 14 日。请注明使用的数据集、检索条件和日期，第三方材料沿用原授权。</p>':'<p>输入检索词即可查看结果。多个词用空格隔开，同一条记录须同时包含这些词，顺序不限，英文忽略大小写。</p><p>点击标题查看释义、字段和来源。使用书签保存条目，或将当前结果导出为 CSV。检索与收藏都在本机完成，复制的链接会包含检索词。</p><p>全库按主表记录计数，01 和 02 的 307 对重复释义只计一次。02 的原检索式与分组统计、03 的案例附表单独查询。05 的一项结果对应一行统计。</p>';
 const notes=['','不提供原帖或个人身份。来源组仅用于归类。','D 组同时引用 01。检索式来自公开下载包的 aggregates/queries.csv。','严格主题为同时满足 INCLUDED 与 CORE 的记录。态度不明与中性分开统计。','公示或待核项目不能按正式立项计。健康治理档案与主表有重叠。','题名词按字串匹配，未公开分期和交叉计数不能按零处理。'];
 modal('社医数据库 · 01 — 05','<h2 id="modalTitle">'+head+'</h2>'+intro+dbKeys.map(k=>{
 const c=configs[k];
 return '<section class="guide">'+label({db:k})+'<h3>'+esc(c.full)+'</h3><p>'+esc(c.note+notes[+k])+'</p><div class="links"><button data-jump="'+k+'">搜“'+esc(c.examples[0])+'”</button>'+external(k==='02'?'原检索页':'Zenodo',c.url)+(k==='05'?external('论文图谱',BASE+'dissertations/'):k==='02'?external('公开数据包',c.url+'database.zip'):'')+'<button data-cite="'+k+'">复制引用</button><small>'+c.license+'</small></div></section>';
 }).join('')+'<p class="callout">社交媒体样本来自目的性检索，不能据此推断公众态度比例、临床结局或政策效果。请勿尝试识别个人。编号 R、CELL、CP、B5、C1 及 05 库各类行号仅用于本页定位。</p>');
}
async function copy(text,success){
 try{await navigator.clipboard.writeText(text)}catch{
   const a=document.createElement('textarea');a.value=text;($('dialog').open?$('dialog'):document.body).append(a);a.select();
   const ok=document.execCommand('copy');a.remove();if(!ok){window.prompt('请复制以下内容',text);return}
 }
 toast(success||'已复制');
}
function exportCSV(){
 const encode=v=>{
 let t=String(v??'');
 if(/^\s*[=+\-@]/.test(t))t="'"+t;
 return '"'+t.replace(/"/g,'""')+'"';
 };
 const cells=[...new Set(items.flatMap(i=>detailsFor(i).map(([k])=>k)))];
 const rows=[['数据库','检索编号','标题或统计项','释义或统计内容','数据表',...cells,'资料链接','来源','检索词','筛选条件']];
 for(const r of items){
   rows.push([r.also?'01 + 02':r.db+' '+configs[r.db].name,number(r),r.title,r.body,r.file,...cells.map(k=>r.details[k]),(r.links||[]).map(a=>a[1]).join(' | '),[configs[r.db].url,r.also?configs['02'].url:''].filter(Boolean).join(' | '),term,Object.entries(filter).map(x=>x.join('=')).join(' / ')]);
 }
 const csv='\ufeff'+rows.map(r=>r.map(encode).join(',')).join('\r\n');
 const link=document.createElement('a'); link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));link.download='社医数据库_'+(tab||db)+'_'+items.length+'项.csv';link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),15000);toast('已导出 '+fmt(items.length)+' 项');
}
function save(k){
 const selected=!bookmarks.has(k);
 if(selected)bookmarks.add(k);else bookmarks.delete(k);
 try{localStorage.setItem(storage,JSON.stringify([...bookmarks]))}catch{persistent=false}
 if($('dialog').open&&active)$('modalTag').querySelector('.save').outerHTML=saveBtn(active);
 render();
 toast((selected?'已加入收藏':'已取消收藏')+(persistent?'':'，仅本次打开有效'));
}
function change(next={}){
 clearTimeout(delay);
 if(next.db!==undefined)db=next.db;
 if(next.tab!==undefined)tab=next.tab;
 if(next.favorites!==undefined)favorites=next.favorites;
 if(next.q!==undefined)term=next.q;
 $('q').value=term;page=1;filter=next.filter||{};sort=next.sort||'';
 render();
}
function toggleFacet(k,v){
 const f={...filter};
 if(!v||v===f[k])delete f[k];else f[k]=v;
 change({filter:f,sort});
}
function topSearch(){if($('q').getBoundingClientRect().top<0)$('q').scrollIntoView({block:'center'})}
function inputNow(){
 clearTimeout(delay);term=$('q').value;page=1;render();
}
$('q').addEventListener('input',e=>{
 $('clear').hidden=!$('q').value;clearTimeout(delay);
 if(!e.isComposing)delay=setTimeout(inputNow,130);
});
$('q').addEventListener('compositionend',()=>{clearTimeout(delay);delay=setTimeout(inputNow,140)});
$('search').onsubmit=e=>{e.preventDefault();inputNow();$('q').blur();if(innerWidth<700)$('panel').scrollIntoView({block:'start'})};
$('clear').onclick=()=>{$('q').value='';inputNow();$('q').focus()};
$('reset').onclick=()=>change({db:'all',tab:'',q:'',favorites:false});
$('fav').onclick=()=>change({favorites:!favorites,db:'all',tab:'',q:''});
$('filters').onchange=e=>{const s=e.target;if(s.dataset.facet)toggleFacet(s.dataset.facet,s.value)};
$('sort').onchange=e=>{sort=e.target.value;page=1;render()};
$('share').onclick=()=>copy(appURL+urlState(),'已复制检索链接');
$('export').onclick=exportCSV;
$('help').onclick=()=>guide();
$('credits').onclick=()=>guide(true);
$('close').onclick=()=>$('dialog').close();
$('dialog').addEventListener('click',e=>{
 if(e.target!==$('dialog'))return;
 const {left,right,top,bottom}=e.target.getBoundingClientRect();
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)$('dialog').close();
});
$('dialog').addEventListener('close',()=>{if(location.hash.includes('item='))history.replaceState(null,'',location.pathname+location.search+urlState())});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(a.db){change({db:a.db,tab:'',q:$('q').value});topSearch()}
 if(a.demo)change({q:a.demo});
 if(a.tab!==undefined)change({tab:a.tab,q:''});
 if(a.aux){change({db:a.aux==='cases'?'03':'02',tab:a.aux});topSearch()}
 if(a.bar)toggleFacet(config().chart,a.bar);
 if(a.clean!==undefined)change({sort});
 if(a.exit!==undefined)change({db:'all',tab:'',q:'',favorites:false});
 if(a.strict!==undefined){
   const f={...filter};
   if(b.getAttribute('aria-pressed')==='true'){delete f.筛选状态;delete f.初筛范围}
   else{f.筛选状态='确证窗内';f.初筛范围='主题相关'}
   change({filter:f,sort});
 }
 if(a.empty!==undefined)change({q:'',favorites:favorites&&!!bookmarks.size});
 if(a.show)showRecord(byID.get(a.show));
 if(a.save)save(a.save);
 if(a.page){page=+a.page;render();$('panel').scrollIntoView({block:'start'});$('list').focus({preventScroll:true})}
 if(a.jump){$('dialog').close();change({db:a.jump,tab:'',favorites:false,q:configs[a.jump].examples[0]});topSearch()}
 if(a.info!==undefined)guide(true);
 if(a.cite)copy(cite(a.cite),'已复制数据集引用');
 if(a.copy&&active){
  const r=active;
  const sources=(r.also?['01','02']:[r.db]).map(cite).join('\n');
  if(a.copy==='text')copy(r.tab==='query'?r.title:[join(number(r),r.title),r.body,...detailsFor(r).map(([k,v])=>k+'　'+v),sources].join('\n'));
  if(a.copy==='cite')copy(sources,'已复制数据集引用');
  if(a.copy==='link')copy(appURL+urlState(r),'已复制条目链接');
 }
});
window.addEventListener('hashchange',restore);
waves();restore();
