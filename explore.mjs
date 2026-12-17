const sources={
 ns:['国家社科基金','na','2016—2026 年，2026 年仅部分重大专项。各批覆盖有差异。','nssfc-projects.html',['长期护理保险 失能','基层治理','养老服务']],
 mo:['教育部人文社会科学研究项目','ma','2016—2025 年。专题含 1,408 条正式立项与 169 条状态待核记录。原表另含公示，核验状态请看各批公告。','grants.html#moe',['老龄化','卫生服务','生育']],
 nf:['国家自然科学基金','nfa','健康治理专题为 2016—2023 年 748 项。扩展到原表可查 1988—2023 年部分结题档案，代码按平台回溯归类，未逐项在线核验。','nsfc-governance.html',['G0405','G0406','医疗保险']],
 ga:['盖茨基金','grand','1994 年 3 月至 2026 年 10 月的公开资助快照。请用英文检索原始用途。承诺金额与实际拨款分别核算。','gates-grants.html',['primary health care','China','mental health']],
 post:['中国博士后科学基金面上资助',null,'按研究主题、题名或基金编号查社医卫管博士后面上项目及其关联论文。','https://www.chinapostdoctor.org.cn/',['78','79','拟资助']],
 un:['院校与研究机构',null,'53 条院系方向与 91 条机构入口可能重合。展开记录查看官方链接与招生说明。','index.html#match',['卫生经济','中山大学','香港']],
 me:['导师与研究方向',null,'8 个院系的 17 条教师资料，其中 8 条标注官网确认博导。博士指导记录、硕导资格及退休状态分开标明。','index.html#match',['官网确认博士生导师','北京大学','卫生政策']]
}
const $=s=>document.querySelector(s), q=$('#q'), year=$('#year'), kind=$('#kind'), results=$('#results'), count=$('#count')
const format=n=>n.toLocaleString('zh-CN')
let source,extended=false,db,hits,page=0,request=0,kindIndex,activeKey
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
function options(el,first,items){
 el.replaceChildren(new Option(first,''),...items.map(x=>new Option(x,x)))
 el.hidden=!items.length
}
async function load(){
 const token=++request
 const [title,more,scope,analysis,examples]=sources[source]
 activeKey=extended?more:source
 const key=activeKey
 db=null
 results.replaceChildren()
 $('.pager').hidden=true
 for(const a of document.querySelectorAll('nav a')){
  if(a.hash==='#'+source)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 $('#name').textContent=title
 $('#scope').textContent=scope
 $('#toggle').hidden=!more
 $('#focus').setAttribute('aria-pressed',String(!extended))
 $('#full').setAttribute('aria-pressed',String(extended))
 $('#extra').href=analysis
 $('#extra').textContent=source==='post'?'中国博士后网 ↗':source==='un'||source==='me'?'院系匹配 ↗':'查看主题分析 ↗'
 $('#examples').replaceChildren('试试',...examples.map(s=>{
  const b=node('button',s)
  b.onclick=()=>{q.value=s;kind.value=year.value='';search()}
  return b
 }))
 q.placeholder=source==='post'?'输入批次或通知状态':source==='ga'?'英文用途、机构、国家或资助编号':more?'题名、单位、负责人或批准号，多个词用空格隔开':'姓名、院校或研究方向'
 count.textContent=extended?'正在载入原表索引，首次使用需稍候…':'正在载入…'
 $('form').querySelectorAll('button,input,select').forEach(el=>el.disabled=true)
 try{
  const response=await fetch('data/explorer/'+key+'.json',{credentials:'omit'})
  if(!response.ok)throw Error('HTTP '+response.status)
  const data=await response.json()
  if(token!==request)return
  db=data
  kindIndex={ns:6,mo:5,nf:7,ga:6,un:6,me:5,post:5}[source]
  const list=f=>[...new Set(data.rows.map(f).filter(Boolean))].sort()
  options(year,'全部年份',more?list(x=>x[0].slice(0,4)).reverse():[])
  options(kind,{ns:'全部类别',mo:'全部状态',nf:'全部代码',ga:'全部部门',un:'全部类型',me:'全部资格',post:'全部状态'}[source],list(x=>x[kindIndex]))
  $('form').querySelectorAll('button,input,select').forEach(el=>el.disabled=false)
  search()
 }catch(e){
  if(token!==request)return
  count.textContent='索引未能加载，请检查网络。'
  const retry=node('button','重新加载');retry.onclick=load;results.append(retry)
 }
}
function search(){
 if(!db)return
 const words=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
 hits=db.rows.filter(r=>{
  if(year.value&&!r[0].startsWith(year.value)||kind.value&&r[kindIndex]!==kind.value)return false
  if(!words.length)return true
  const s=r.slice(0,10).concat(r.slice(12)).join(' ').toLowerCase()
  return words.every(w=>s.includes(w))
 })
 page=0;render()
}
function detail(r){
 const box=document.createElement('details'),s=document.createElement('summary'),dl=document.createElement('dl')
 const sub=[r[2],r[3],source==='ga'?'承诺 '+format(+r[9])+' 美元':r[5],source==='nf'?r[7]:null].filter(Boolean)
 s.append(node('time',r[0]||r[6]),node('strong',r[1]),node('small',sub.join('　·　')))
 box.append(s,dl)
 r.forEach((v,i)=>{
  if(i===1||v===''||v===-1)return
  const dd=document.createElement('dd')
  if(i===10||i===11){
   const url=db.urls[v]
   if(!/^https?:\/\//i.test(url))return
   const a=node('a','打开'+db.labels[i]+' ↗')
   a.href=url;a.rel='noopener noreferrer';a.target='_blank';dd.append(a)
  }else dd.textContent=v
  dl.append(node('dt',db.labels[i]),dd)
 })
 return box
}
function render(){
 count.textContent='找到 '+format(hits.length)+' 条 · 共 '+format(db.rows.length)+' 条'
 results.replaceChildren(...hits.slice(page*20,page*20+20).map(detail))
 if(!hits.length)results.append(node('p','没有符合条件的记录。请缩短检索词或重置筛选条件。'))
 $('.pager').hidden=hits.length<=20
 $('#prev').disabled=page===0;$('#next').disabled=(page+1)*20>=hits.length
 $('#page').textContent=(page+1)+' / '+Math.ceil(hits.length/20)
}
function turn(delta){page+=delta;render();count.scrollIntoView({block:'start'})}
function show(){
 const key=location.hash.slice(1);if(key==='post'){location.replace('learning-110.html#awards');return}
 source=Object.hasOwn(sources,key)?key:'ns'
 extended=false;q.value='';load()
}
$('#prev').onclick=()=>turn(-1)
$('#next').onclick=()=>turn(1)
$('#focus').onclick=()=>{if(extended){extended=false;load()}}
$('#full').onclick=()=>{if(!extended){extended=true;load()}}
$('form').onsubmit=e=>{e.preventDefault();search()}
$('form').onreset=e=>{e.preventDefault();q.value=year.value=kind.value='';search()}
q.onsearch=search;year.onchange=kind.onchange=search
window.addEventListener('hashchange',show);show()
