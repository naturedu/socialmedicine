'use strict';
(() => {
const $ = (s,root=document) => root.querySelector(s);
const $$ = (s,root=document) => [...root.querySelectorAll(s)];
const escapeText = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const path = {
  github:'<path fill="currentColor" stroke="none" d="M12 .9a11.4 11.4 0 0 0-3.6 22.22c.57.11.78-.25.78-.55v-2.1c-3.16.69-3.83-1.34-3.83-1.34-.51-1.32-1.26-1.67-1.26-1.67-1.04-.7.07-.7.07-.7 1.14.08 1.75 1.18 1.75 1.18 1.02 1.73 2.66 1.23 3.3.94.1-.74.4-1.24.72-1.53-2.53-.28-5.19-1.26-5.19-5.62 0-1.24.44-2.26 1.18-3.05-.12-.29-.51-1.45.1-3.01 0 0 .96-.31 3.14 1.16A10.8 10.8 0 0 1 12 6.44c.98 0 1.94.13 2.85.39 2.18-1.47 3.13-1.16 3.13-1.16.62 1.56.23 2.72.12 3.01a4.42 4.42 0 0 1 1.17 3.05c0 4.37-2.67 5.33-5.21 5.62.41.35.78 1.04.78 2.11v3.11c0 .31.21.67.79.55A11.4 11.4 0 0 0 12 .9Z"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.4M3 12h.4M3 19h.4" stroke-width="2.1"/>',
  menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
  x:'<path d="m6 6 12 12M6 18 18 6"/>',
  chev:'<path d="m5 9 7 7 7-7"/>',
  cap:'<path d="m2 9 10-5 10 5-10 5zM6 11.5v5c4 3 8 3 12 0v-5M22 9v7"/>',
  book:'<path d="M12 6C9.3 4.3 5.3 4 2 5v14c3.3-1 7.3-.7 10 1 2.7-1.7 6.7-2 10-1V5c-3.3-1-7.3-.7-10 1ZM12 6v14"/>',
  time:'<circle cx="12" cy="12" r="9.2"/><path d="M12 6v6l4 2"/>',
  bot:'<rect x="3.5" y="7.5" width="17" height="12.5" rx="3.8"/><path d="M12 7V3H9M1.5 12v3M22.5 12v3M9 12v1.7M15 12v1.7M10 17h4"/>',
  search:'<circle cx="10.4" cy="10.4" r="7.6"/><path d="m16.2 16.2 5.1 5.1"/>',
  bulb:'<path d="M9 17c0-3-4-4.4-4-8.4a7 7 0 0 1 14 0c0 4-4 5.4-4 8.4H9ZM9.5 20.5h5M12 17v-5.4L10 10m2 1.6L14 10"/>',
  users:'<circle cx="9" cy="8" r="3.7"/><path d="M2 20v-1.3A4.7 4.7 0 0 1 6.7 14h4.6a4.7 4.7 0 0 1 4.7 4.7V20M16 4.7a3.6 3.6 0 0 1 0 6.8M18 14a4.8 4.8 0 0 1 4 4.7V20"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2.2"/><path d="M15 5v-.3A1.7 1.7 0 0 0 13.3 3H5a2 2 0 0 0-2 2v8.3A1.7 1.7 0 0 0 4.7 15H5"/>',
  wechat:'<path d="M8 17c-.8 0-1.7-.1-2.5-.4L2 18l1-3C1.9 14 1 12.1 1 10.4 1 6.8 4.5 4 9 4c3.8 0 7 2.1 7.6 5"/><path d="M23 15c0 1.5-.8 3-1.9 3.9l.7 2.3-2.9-1.1a9 9 0 0 1-2.6.4c-3.7 0-6.7-2.5-6.7-5.5s3-5.5 6.7-5.5S23 12 23 15Z"/><path d="M6 9h.1m5.4 0h.1m2.3 5.3h.1m4.4 0h.1" stroke-width="2.5"/>',
  quote:'<path d="M6 6a4 4 0 0 0-4 4v8h8v-8H6a4 4 0 0 1 4-4M18 6a4 4 0 0 0-4 4v8h8v-8h-4a4 4 0 0 1 4-4"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/>'
};
const svg = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+path[key]+'</svg>';
const icon = key => '<i data-icon="'+key+'">'+svg(key)+'</i>';
$$('i[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
$$('a[href^="https:"]').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
const nav = $('#nav'), menu=$('#menu'), dir=$('.dirhead'), panel=$('#panel'), body=$('#panel-body');
const links=$$('#chapters a'), chapters=$$('article > section'), mobile=matchMedia('(max-width:770px)');
const setDir=open=>dir.setAttribute('aria-expanded',String(open));
function toggleMenu(flag){menu.setAttribute('aria-expanded',String(flag));nav.classList.toggle('open',flag)}
menu.onclick=()=>{toggleMenu(!nav.classList.contains('open'));setDir(false)};
dir.onclick=()=>{setDir(dir.getAttribute('aria-expanded')!=='true');toggleMenu(false)};
document.addEventListener('click',e=>{
  if(!menu.contains(e.target))toggleMenu(false);
  if(!dir.contains(e.target))setDir(false);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setDir(false);toggleMenu(false)}});
let last=-1;
function progress(){
 const points=chapters.map(s=>s.getBoundingClientRect().top);
 const limit=document.documentElement.scrollHeight-innerHeight;
 let index=points.reduce((p,y,i)=>y<innerHeight*.33?i:p,0);
 if(scrollY>=limit-5)index=4;
 if(index!==last){
   links.forEach((a,i)=>{a.classList.toggle('here',i===index);if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
   $('#count').textContent='0'+(index+1)+' / 05';
   last=index;
 }
 const start=chapters[0].getBoundingClientRect().top+scrollY-118;
 $('#read-progress').style.width=(Math.max(0,Math.min(1,(scrollY-start)/Math.max(limit-start,1)))*100)+'%';
}
function onSize(){
 dir.tabIndex=mobile.matches?0:-1;setDir(false);toggleMenu(false);progress();
}
let scheduled=false;
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{progress();scheduled=false})}},{passive:true});
addEventListener('resize',onSize);addEventListener('load',progress);onSize();
let timeout;
const toast=$('#toast');
function flash(msg){
 clearTimeout(timeout);(panel.open?panel:document.body).append(toast);
 toast.textContent=msg;toast.classList.add('on');timeout=setTimeout(()=>toast.classList.remove('on'),2400);
}
const official='https://naturedu.github.io/socialmedicine/ai-guide/';
const title='社会医学 AI 赋能教程｜从拥有第一个智能体，到在学术会议上找到对的人';
const summary='一篇长护险论文，五个能照着做的练习。用智能体查文献，从课题组和基金里找选题，复盘申博求职进展，带着问题去见真正能帮你的学者。';
function tryLegacy(text,html){
 const temp=document.createElement('div');
 temp.contentEditable='true';temp.style.cssText='position:fixed;top:0;left:-10000px;width:550px;white-space:pre-wrap';
 if(html)temp.innerHTML=html;else temp.textContent=text;
 (panel.open?panel:document.body).append(temp);
 const sel=getSelection();const range=document.createRange();range.selectNodeContents(temp);
 sel.removeAllRanges();sel.addRange(range);let ok=false;
 const inject=e=>{if(e.clipboardData){e.preventDefault();e.clipboardData.setData('text/plain',text);if(html)e.clipboardData.setData('text/html',html)}};
 document.addEventListener('copy',inject);
 try{ok=document.execCommand('copy')}catch{}
 document.removeEventListener('copy',inject);sel.removeAllRanges();temp.remove();return ok;
}
async function copy(text,html='',message='已复制'){
 let ok=false;
 try{
   if(html)await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})]);
   else await navigator.clipboard.writeText(text);
   ok=true;
 }catch{ok=tryLegacy(text,html)}
 if(ok){flash(message);return}
 if(html && $('.post')){
   const r=document.createRange();r.selectNodeContents($('.post'));getSelection().removeAllRanges();getSelection().addRange(r);flash('正文已选中，请手动复制');return
 }
 window.prompt('当前浏览器未允许自动复制，请手动复制下方内容',text);
}
const prompts=$$('blockquote,.query').map(node=>({title:node.dataset.title,text:$('p,code',node).textContent}));
function copyButton(action,label='复制'){return '<button class="cp" data-copy="'+action+'">'+icon('copy')+label+'</button>'}
function promptHead(p,i){return '<div class="prompt-head"><span>'+icon('quote')+p.title+'</span>'+copyButton(i)+'</div>'}
$$('blockquote,.query').forEach((node,i)=>{
 if(node.classList.contains('query'))node.insertAdjacentHTML('beforeend',copyButton(i));
 else node.insertAdjacentHTML('afterbegin',promptHead(prompts[i],i))
});
function library(){
 return '<p class="hint">复制到你使用的智能体中，再换成自己的问题和材料。</p>'+prompts.map((p,i)=>'<div class="prompt-item">'+promptHead(p,i)+'<p>'+escapeText(p.text)+'</p></div>').join('');
}
const resources=[
 ['智能体与技能',[['桌面端官方下载','https://chatgpt.com/download/'],['Codex 使用说明','https://developers.openai.com/codex/app/'],['Skills 使用说明','https://developers.openai.com/codex/skills/'],['社医卫管技能中心','https://naturedu.github.io/socialmedicine/skills-hub.html']]],
 ['长护险案例与文献检索',[['PubMed 题录','https://pubmed.ncbi.nlm.nih.gov/38393966/'],['开放全文与资助声明','https://pmc.ncbi.nlm.nih.gov/articles/PMC11227048/'],['表 1','https://pmc.ncbi.nlm.nih.gov/articles/PMC11227048/#T1'],['PubMed 检索帮助','https://pubmed.ncbi.nlm.nih.gov/help/']]],
 ['数据库检索技能',[['CNKI · Codex 适配版','https://github.com/longkou1988/cnki-skills'],...['CNKI','GS','WOS','SD'].map(x=>[x+' Skills','https://github.com/cookjohn/'+x.toLowerCase()+'-skills'])]],
 ['选题与资助',[['项目与导师检索','https://naturedu.github.io/socialmedicine/explore.html'],['科研资助分析手册','https://naturedu.github.io/socialmedicine/guides/funding-landscape-skill.html'],['国社科专题','https://naturedu.github.io/socialmedicine/nssfc-projects.html']]],
 ['申博、求职与参会',[['中国研究生招生信息网','https://yz.chsi.com.cn/'],['社医卫管求职技能','https://github.com/naturedu/socialmedicine-occupationskills'],['招聘与职业发展','https://naturedu.github.io/socialmedicine/research-careers.html'],['国际会议检索','https://naturedu.github.io/socialmedicine/research-conferences.html']]]
];
function directory(){
 return '<p class="hint">论文中的数字回到原表查，招生与招聘条件以当年官方公告为准。</p>'+resources.map(([h,items])=>'<div class="ref"><h3>'+h+'</h3><p>'+items.map(([name,href])=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+name+'</a>').join('')+'</p></div>').join('')+'<p class="hint" style="margin-top:20px">案例来源　Pei 等，2024，The Journals of Gerontology, Series B。PMID 38393966。</p>';
}
// Generate portable inline markup without navigation, dialogs, form data or controls.
function articleHTML(){
 const pStyle='margin:0 0 17px;font-size:16px;line-height:1.95;letter-spacing:.65px;color:#34453e;text-align:justify;';
 const ink='#125b43';
 const item=(s,style='')=>'<p style="'+pStyle+style+'">'+s+'</p>';
 const label=t=>'<p style="font-size:15px;color:'+ink+';margin:0 0 7px;font-weight:bold;letter-spacing:1px">'+t+'</p>';
 const render=el=>{
  const node=el.cloneNode(true);
  $$('button,.prompt-head,.try,svg',node).forEach(e=>e.remove());
  $$('a',node).forEach(e=>{e.removeAttribute('target');e.removeAttribute('rel');e.style.cssText='color:#126849;text-decoration:underline;'});
  $$('strong,b',node).forEach(e=>e.style.cssText='color:'+ink+';font-weight:bold;');
  return node.innerHTML
 };
 let out='<section style="max-width:680px;margin:0 auto;padding:5px 4px;font-family:-apple-system,BlinkMacSystemFont,PingFang SC,Microsoft YaHei,sans-serif;overflow-wrap:anywhere;">';
 out+=item('思娴 · 社医卫管　 /　研究生实战指南','font-size:14px;font-weight:bold;letter-spacing:1px;color:#267254;text-align:center;margin-bottom:19px;');
 out+=item('一篇论文，能陪你走多远？','font-size:21px;line-height:1.55;font-weight:bold;color:#113d2e;text-align:center;margin-bottom:11px;');
 out+=item('今天我们从论文里一个很小的数字出发。先用它练习和智能体一起读表，再去找文献、定选题、准备申博或求职。最后，带着还没解决的问题走进学术会议。');
 chapters.forEach((s,i)=>{
  for(const el of s.children){
   const type=el.tagName;
   if(el.classList.contains('try'))continue;
   if(type==='H2'){
     out+='<section style="padding:9px 0 2px;margin:26px 0 19px;border-bottom:1px solid #d6e6dc;">'+label('第 '+(i+1)+' 步')+item(el.textContent.slice(2),'font-size:21px;font-weight:bold;color:#123c2d;line-height:1.5;margin-bottom:12px;text-align:left;')+'</section>';
   }else if(type==='H3')out+=item(render(el),'margin:24px 0 11px;padding-left:10px;border-left:4px solid #419470;color:#155c46;font-size:17px;font-weight:bold;line-height:1.5;text-align:left;');
   else if(type==='P')out+=item(render(el),el.classList.contains('fine')?'color:#6b786f;font-size:14px;':'');
   else if(type==='OL'||type==='UL')out+=[...el.children].map((li,n)=>item('<strong style="color:'+ink+'">'+(type==='OL'?(n+1)+'. ':'· ')+'</strong>'+render(li))).join('');
   else if(type==='BLOCKQUOTE'||el.classList.contains('query')){
     out+='<section style="padding:16px 17px 1px;background:#f0f7f2;border-radius:9px;margin:20px 0;">'+label(type==='BLOCKQUOTE'?'直接提问 · '+el.dataset.title:el.dataset.title)+item(escapeText($('p,code',el).textContent),'font-size:15px;color:#2c4d3e;line-height:1.9;text-align:left;')+'</section>';
   }else if(el.classList.contains('note')){
     out+='<section style="padding:15px 15px 1px;background:#fff8e5;border-left:3px solid #efc048;margin:21px 0;">'+label($('b',el).textContent)+item(render($('p',el)),'font-size:15px;')+'</section>';
   }else if(el.classList.contains('contrast')){
     for(const part of $$('p',el))out+=item(render(part).replace('</b>','</b><br>'));
   }
  }
 });
 out+='<section style="border-top:1px solid #d7e6da;margin-top:30px;padding-top:20px">'+label('案例与工具')+item('案例论文　Pei 等，The Journals of Gerontology, Series B，2024，79(5)，gbae023。DOI 10.1093/geronb/gbae023。PubMed 编号 38393966。原文表 1 和 Funding 部分可供核对。','font-size:14px;color:#59675f;')+item('检索工具、项目与导师数据库、参会助手和全部提示词，都可以在教程网页里找到。','font-size:15px;')+item(official,'color:#19674c;font-size:14px;word-break:break-all;text-align:left;')+'</section></section>';
 return out;
}
const postMarkup=articleHTML();
function wechat(){
 return '<div class="toolbar"><button class="btn primary" data-copy="body">'+icon('copy')+'复制公众号正文</button><a class="btn outline" download="社会医学AI赋能教程-公众号封面.jpg" href="cover.jpg">'+icon('download')+'下载封面</a><a href="guide-qr.png" class="soft" download="教程二维码.png">下载二维码</a></div>'+
 '<div class="meta-line"><span><b>标题　</b>'+title+'</span>'+copyButton('title','复制标题')+'</div>'+
 '<div class="meta-line"><span><b>摘要　</b>'+summary+'</span>'+copyButton('summary','复制摘要')+'</div>'+
 '<div class="meta-line"><span><b>原文链接　</b>'+official+'</span>'+copyButton('url','复制链接')+'</div>'+
 '<img class="cover" alt="社会医学 AI 赋能教程公众号横版封面" src="cover.jpg" width="1920" height="819">'+
 '<p class="hint">复制下方排版正文后，粘贴到公众号图文编辑器。封面与二维码请单独上传，网页链接可填入“阅读原文”。粘贴后请在手机上预览外链和排版。</p><div class="post">'+postMarkup+'</div>';
}
let drafts={issue:'',list:'',offer:''},report='',request='';
const example={issue:'长期护理保险，配偶匹配，跨轮次配对',offer:'一页脱敏变量对照表',list:'甲老师｜家庭追踪调查中的配偶匹配与跨轮次配对｜上午 A 厅\n乙老师｜长期护理保险与居家服务启动时间｜下午 B 厅\n丙老师｜老龄社会的宏观趋势｜上午 C 厅'};
function matchPanel(){
 return '<p class="hint">输入 2～5 个关键词，用逗号分隔。助手只在本页按原词匹配，姓名和议程不会上传。可以把整理好的提问复制给智能体，进一步核实嘉宾的论文和专长。</p>'+
 '<form id="match-form"><label for="issue">研究方向和具体难题</label><input id="issue" required maxlength="200" placeholder="例如 长护险，配偶照护，样本配对"><label for="guest-list">公开议程 · 每位嘉宾一行</label><textarea id="guest-list" rows="5" required maxlength="16000" placeholder="嘉宾｜报告题目或相关工作｜场次和地点"></textarea><label for="offer">你能分享的材料（可选）</label><input id="offer" maxlength="160" placeholder="例如 一份公开的政策时间表"><div class="inline-tools"><button type="submit" class="btn primary">对照嘉宾名单</button><button id="example" type="button">填入虚构示例</button><button id="clear" type="button">清空</button></div></form><div aria-live="polite" id="comparison"></div>';
}
function initMatch(){
 const issue=$('#issue'),list=$('#guest-list'),offer=$('#offer'),result=$('#comparison');
 function fill(data){issue.value=data.issue;list.value=data.list;offer.value=data.offer;save()}
 function save(){drafts={issue:issue.value,list:list.value,offer:offer.value};result.replaceChildren();request='';report=''}
 fill(drafts);
 $('#match-form').oninput=save;
 $('#example').onclick=()=>{fill(example);issue.focus()};
 $('#clear').onclick=()=>{fill({issue:'',list:'',offer:''});issue.focus()};
 $('#match-form').onsubmit=e=>{
  e.preventDefault();save();
  const keys=[...new Set(issue.value.trim().split(/[,，、;；。|｜\n]+/).map(x=>x.trim().toLowerCase()).filter(Boolean))];
  const lines=[...new Set(list.value.split(/\n/).map(x=>x.trim()).filter(Boolean))];
  if(!keys.length||!lines.length){result.textContent='请填写研究关键词和至少一行嘉宾资料。';return}
  const people=lines.map(line=>{
   const parts=line.split(/[|｜\t]/).map(x=>x.trim()),topic=parts.length>1?parts[1]:line;
   const matches=keys.filter(k=>topic.toLowerCase().includes(k));
   let ask=matches.length?'您提到的“'+matches[0]+'”和我的问题有关。如果从头验证一次，您建议先检查哪项资料？':'先看摘要或本人主页，确认与研究难题有无交集。';
   if(matches.some(k=>/匹配|配对|追踪/.test(k)))ask='跨轮次无法匹配的家庭，您会怎样判断缺失是否影响结论？';
   else if(matches.some(k=>/长护险|长期护理保险/.test(k)))ask='讨论试点时间时，您采用政策公布日期，还是家庭真正开始享受服务的日期？';
   return {line,matches,ask}
  }).sort((a,b)=>b.matches.length-a.matches.length);
  const lead='共 '+people.length+' 位，'+people.filter(p=>p.matches.length).length+' 位有关键词重合。排序只反映报告文字的重合度。';
  report='研究问题　'+issue.value+'\n可分享　'+(offer.value||'待补充')+'\n'+lead+'\n\n'+people.map(p=>p.line+'\n'+(p.matches.join('、')||'待核对')+'\n'+p.ask).join('\n\n');
  request=prompts.at(-1).text.replace('【方向】',keys[0]).replace('【具体困难】',keys.slice(1).join('、')||issue.value).replace('【自己的工作】',offer.value.trim()||'尚待整理的材料')+'\n\n公开议程\n'+lines.join('\n');
  result.innerHTML='<p class="hint">'+lead+'</p><div class="inline-tools">'+copyButton('report','复制清单')+copyButton('request','复制给智能体的提问')+'</div>'+people.map(p=>'<div><b>'+escapeText(p.line)+'</b><p>'+(p.matches.length?p.matches.map(m=>'<span class="hit">'+escapeText(m)+'</span>').join(''):'待核对')+'</p><p>'+escapeText(p.ask)+'</p></div>').join('');
  result.scrollIntoView({block:'nearest'});
 };
}
const panels={prompts:['提示词库',library],resources:['资源导航',directory],match:['参会助手',matchPanel],wechat:['公众号排版',wechat]};
function show(id){
 const [name,markup]=panels[id];
 $('#panel-title').textContent=name;body.innerHTML=markup();panel.showModal();panel.scrollTop=0;
 if(id==='match')initMatch();
}
$('#close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target!==panel)return;const box=panel.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close()};
panel.onclose=()=>{toast.classList.remove('on');document.body.append(toast);body.replaceChildren()};
document.addEventListener('click',e=>{
 const panelBtn=e.target.closest('[data-panel]');if(panelBtn){show(panelBtn.dataset.panel);return}
 const btn=e.target.closest('[data-copy]');if(!btn)return;
 const key=btn.dataset.copy;
 if(key==='body'){copy($('.post').innerText,postMarkup,'已复制排版正文，可粘贴到公众号编辑器');return}
 const text=({title,summary,url:official,report,request})[key]||prompts[Number(key)]?.text;
 if(text)copy(text);
});
if(location.hash==='#wechat')show('wechat');
})();
