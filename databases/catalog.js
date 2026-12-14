'use strict';
const BASE='https://naturedu.github.io/socialmedicine/';
const appURL=BASE+'databases/';
const nfmt=new Intl.NumberFormat('zh-CN');
const fmt=n=>nfmt.format(n);
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const join=(...parts)=>parts.filter(x=>x!=='' && x!=null).join(' · ');
const configs={
  all:{name:'全部数据库',title:'社医数据库检索',examples:['特例单议','异地就医','YouTube 正面','长期护理保险','农村 老年'],hint:'输入检索词、机构或编号，多个词用空格分隔'},
  '01':{name:'医保支付改革',title:'DRGs / DIP 支付改革',full:'中国 DRGs/DIP 医保支付方式改革社交媒体态度数据库 2026',url:'https://doi.org/10.5281/zenodo.25120725',license:'CC BY-NC 4.0',examples:['特例单议','点值','小红书','DRG 绩效','E001'],hint:'查议题、平台、支付方式或 E 编号',note:'307 条匿名发言释义，含 157 条评论或回复。释义不能作逐字引文。',filters:['平台','支付方式','记录类型','证据','年份'],chart:'平台'},
  '02':{name:'医保公众态度',title:'医保公众态度与政府宣传',full:'医保公众态度与政府宣传数据库（2009—2026 年检索版）',url:'https://naturedu.github.io/health-insurance/',license:'按原站说明引用',examples:['异地就医','门诊报销','住院天数','G017','D233'],hint:'查公众留言、政府回应、媒体转述或编号',note:'481 条释义与导读中，D 组与 01 库收录相同的 307 条发言。',filters:['资料组','来源','分类','年份'],chart:'资料组'},
  '03':{name:'来华就医',title:'境外人员来华就医',full:'境外人员来华就医社交媒体帖子态度数据库（19 个平台，2016—2026）',url:'https://doi.org/10.5281/zenodo.25127163',license:'CC BY-NC 4.0',examples:['YouTube 正面','微博 混合','主题相关','待核','Reddit'],hint:'查平台、初筛范围、态度或版内行号',note:'1,172 条匿名编码中，791 条初筛确证在时间窗内，381 条待核。无原帖或逐条日期。',filters:['平台','筛选状态','初筛范围','态度'],chart:'态度'},
  '04':{name:'科研资助',title:'社医卫管科研资助',full:'中国社会医学与卫生事业管理科研资助数据集（2016—2026）',url:'https://doi.org/10.5281/zenodo.25124741',license:'CC BY 4.0',examples:['长期护理保险','华中科技大学','数字健康','国社科 养老','17YJCZH067'],hint:'查项目名称、单位、基金、批准号或主题',note:'8,600 条国内记录含 353 条公示或待核记录，另有 198 条盖茨基金会索引。2026 年仅覆盖部分批次。',filters:['资助来源','证据类型','年份','档案范围'],chart:'资助来源'},
  '05':{name:'博士论文',title:'博士论文匿名图谱',full:'中国社会医学与卫生事业管理博士论文题录图谱与匿名汇总数据（2003—2025）',url:'https://doi.org/10.5281/zenodo.25190260',license:'CC BY 4.0',examples:['农村 老年','卫生服务','华中科技大学 农村','公立医院','2018'],hint:'查题名词、词语组合、学校或学位年度',note:'870 篇题录形成 259 行匿名统计。各项篇数可重叠，未列出的组合不能视为零。',filters:['统计表','题名词类别'],chart:'统计表'},
  query:{title:'医保讨论原检索式',examples:['医保制度','住院','weibo.com','按病种','Q0001'],hint:'查原检索式、检索组或检索号',note:'1,204 条历史检索式。返回链接可能重复，检索号无法定位单条帖子。',filters:['批次','检索组','检索说明'],chart:'检索组'},
  groups:{title:'医保讨论分组统计',examples:['论坛主帖','微博','V2EX','2025'],hint:'查年份、平台、材料类型',note:'3,714 条日期完整的材料按年份、平台、类型划分成 79 组。与 481 条释义有交叉，不宜相加。',filters:['平台','年份','材料类型'],chart:'平台'},
  cases:{title:'来华就医案例附表',examples:['广州','临床改善','费用陈述','患者或家属'],hint:'查案例特征、体验维度或费用陈述',note:'85 行来自 3 张公开附表，涉及 311 个暂关联案例。附表与帖子编码独立，费用未经核实。',filters:['附表'],chart:'附表'}
};
const subsets={'02':[['','释义与导读'],['query','原检索式'],['groups','分组统计']],'03':[['','帖子编码'],['cases','案例附表']]};
const dbKeys=['01','02','03','04','05'];
const allRows=[], aux={query:[],groups:[],cases:[]}, byID=new Map();
function record(db,id,title,body,meta,facets,details,options={}){
  const r={db,id,title,body,meta,facets,details,...options};
  r.year=Number(facets.年份)||0;
  r.ids=[id,...(r.aliases||[])].filter(Boolean);
  r.key=db+'-'+id;
  r.search=norm([title,body,meta,r.ids.join(' '),Object.keys(facets).filter(k=>!(r.also&&k==='资料组')).map(k=>facets[k]).join(' '),r.more].join(' '));
  r.main=norm(title);
  r.ref=norm(r.ids.join(' '));
  (r.tab?aux[r.tab]:allRows).push(r);
  if(byID.has(r.key))throw new Error('重复索引 '+r.key);
  byID.set(r.key,r);
}
const pad=i=>String(i+1).padStart(3,'0');
function loadPublicData(d){
 const shared=new Map(d.two.filter(i=>i[0].startsWith('D')).map(i=>['E'+i[0].slice(1),i]));
 const proof={A:'A 原平台可见',B:'B 检索摘要',C:'C 报道转引或截图'};
 d.one.forEach(([id,group,parent,platform,type,year,evidence,basis,payment,relation,topic,comment,stance,body])=>{
   const [also,set,,,classification,,,,note]=shared.get(id);
   const facets={平台:platform,支付方式:payment,记录类型:type,证据:proof[evidence],年份:year,资料组:set,来源:platform,分类:classification};
   record('01',id,topic,body,join(platform,payment,type,year==='不详'?'年份不详':year),facets,
     {支付方式:payment,平台:platform,页面年份:year,记录类型:type,证据:proof[evidence],研判依据:basis,议题关联:relation,评论分类:comment,态度与对象:stance,来源组:group,关联上级:parent,'02 库说明':note},
     {also,aliases:[also],more:join(basis,relation,comment,stance,note),file:'records.csv · search.csv',links:[]});
 });
 d.two.forEach(([id,set,year,platform,type,topic,title,body,note,url])=>{
   if(id[0]==='D')return;
   record('02',id,title||topic,body,join(set,platform,year),{资料组:set,来源:platform,分类:type,年份:year},
   {资料组:set,年份:year,来源:platform,主题:topic,分类:type,补充说明:note},
   {more:join(topic,note),file:'search.csv',links:url?[['政府原网页',url]]:[]});
 });
 d.q.forEach(([round,id,group,query,n,note])=>record('02',id,query,'历史返回 '+n+' 个链接，可能含重复项。',join(group,round),{批次:round,检索组:group,检索说明:note},{批次:round,检索组:group,返回链接数:n,检索说明:note},{tab:'query',file:'aggregates/queries.csv'}));
 d.cells.forEach(([year,platform,type,n,system,insurance,reform,broad,drg,dip,either,both],i)=>{
   record('02','CELL-'+pad(i),join(year,platform,type),n+' 条日期完整材料，含 DRG 或 DIP 相关材料 '+either+' 条。','分组统计',{平台:platform,年份:year,材料类型:type},
   {年份:year,平台:platform,材料类型:type,材料数:n,医保制度:system,医保支付方式改革:insurance,支付方式改革:reform,支付相关宽口径:broad,DRG:drg,DIP:dip,任一方式:either,同时涉及:both,说明:'各列可以重叠。具体检索规则见原公开包。'},{tab:'groups',file:'aggregates/cells.csv',searchFields:join(year,platform,type)});
 });
 const status={INCLUDED:'确证窗内',PENDING:'待核'},scope={CORE:'主题相关',EXT:'扩展范围',BG:'背景材料',PEND:'范围未定'},stance={POS:'正面',NEG:'负面',MIX:'正负混合',NEU:'中性或描述性',UNC:'态度不明'};
 const scopeInfo={CORE:'境外患者来华就医叙事',EXT:'在华期间就医、计划咨询或相关体验等',BG:'医疗服务、行业、机构等背景材料',PEND:'初筛尚未确定主题范围'};
 d.three.forEach(([row,platform,s,c,t])=>{
   const id='R'+row.padStart(4,'0');
   record('03',id,join(platform,scope[c],stance[t]),scopeInfo[c]+'。'+(s==='PENDING'?'时间窗待核，主题分类暂定。':'初筛确证在检索时间窗内。'),join('匿名编码','第 '+row+' 行'),
    {平台:platform,筛选状态:status[s],初筛范围:scope[c],态度:stance[t]},
    {版内行号:row,平台:platform,筛选状态:join(status[s],s),初筛范围:join(scope[c],c),态度编码:join(stance[t],t),严格主题子集:(s==='INCLUDED'&&c==='CORE')?'纳入':'未纳入',检索窗口:'2016 年 1 月至 2026 年 10 月',口径:'仅有公开分类，版内行号已随机重排。初筛确证仅涉及筛选状态。'},
    {aliases:[row],more:join(s,c,t,'来华就医',s==='INCLUDED'&&c==='CORE'?'严格主题':''),file:'posts.csv',codes:[s,c,t]});
 });
 d.extra.forEach(({id,title,body,kind,source,details})=>record('03',id,title,body,kind,{附表:kind},details,{file:source,tab:'cases',more:Object.values(details).join(' ')}));
 const fund={MOE:'教育部人文社科',NSSFC:'国家社科基金',NSFC:'国家自然科学基金',GATES:'盖茨基金会'};
 const alias={MOE:'教育部人文社会科学研究项目',NSSFC:'国社科 国家社会科学基金',NSFC:'国自然 国家自然科学基金',GATES:'盖茨基金会'};
 const level={listed_award:'立项名单',notice_pending:'公示或待核',completed_archive:'结题档案',institutional_record:'其他公开资料',commitment_index:'资助索引'};
 const region={CN_mainland:'中国内地',CN_HK:'中国香港',other:'其他地区（用途涉及中国）'};
 const themes={finance:'医保与筹资',services:'医疗卫生服务',governance:'治理',publichealth:'公共卫生',aging:'老龄与照护',digital:'数字健康',behavior:'行为',population:'人口',pharma:'医药',environment:'环境',other:'其他'};
 d.four.forEach(([id,src,year,number,title,unit,program,field,evidence,status,tags,category,amount,closing,locator,recipient,aid,codes,surl,nurl])=>{
   const source=fund[src],state=level[evidence||'commitment_index'],group=aid?'健康治理档案':'其余记录';
   const labels=codes.split('|').map(i=>themes[i]).filter(Boolean).join('、'),place=region[recipient]||'';
   const links=[[src==='GATES'?'承诺资助数据库':'原始资料',d.links[surl]],['公告页面',d.links[nurl]]].filter(x=>x[1]);
   record('04',id,title||join('盖茨基金会中国相关索引',number),join(unit||place,program,field,category||tags),join(year,source,state),
   {资助来源:source,证据类型:state,年份:year,档案范围:group},
   {来源:join(source,src),年份:year,批准或资助号:number||'未列明',依托单位:unit,项目类别:program,学科或代码:field,证据类型:state,公布状态:status,机构所在地:place,档案金额:amount?amount+' 万元人民币':'',结题年:closing,专题标签:tags,健康分类:category,治理档案号:aid,治理主题:labels,资料定位:locator,项目键:id},
   {aliases:[number,aid],more:join(src,alias[src],status,tags,category,labels,unit),links,unit,file:join(src==='GATES'?'gates_china.csv':'domestic_projects.csv',aid?'governance_3018.csv':'')});
 });
 const tables={terms:'题名词',institutions:'学位授予单位',cooccurrence:'词语共现',institution_terms:'机构与题名词',annual:'学位年度'};
 const prefixes={terms:'T',cooccurrence:'CO',institutions:'U',institution_terms:'UT',annual:'Y'};
 for(const [table,data] of Object.entries(d.five)){
  data.forEach(([a,b,c,pre,post],i)=>{
   const type=tables[table],term=table==='terms',year=table==='annual',pairs=table==='cooccurrence'||table==='institution_terms';
   const title=pairs?a+' × '+b:year?a+' 年':a,n=term||pairs?c:b;
   const line=term?(pre==null?'分期篇数未公开。':'2003—2016 年 '+pre+' 篇，2017—2025 年 '+post+' 篇。'):{
    institutions:'按题录中的学位授予单位汇总。',cooccurrence:'两个题名词出现在同一篇论文的题名中。',institution_terms:'该校题录中含此题名词的篇数。',annual:'按学位年度汇总。另有 1 条题录的学位年度待核。'}[table];
   const more=term?{题名词类别:b,'2003—2016 年':pre==null?'未公开':pre+' 篇','2017—2025 年':post==null?'未公开':post+' 篇'}:{};
   record('05',prefixes[table]+'-'+pad(i),title,n+' 篇。'+line,join(type,term?b:''),{统计表:type,题名词类别:term?b:'',年份:year?a:''},
   {统计表:type,篇数:n+' 篇',...more,收录范围:'870 条题录中有 869 条学位年度明确。各项统计可能重叠。'},
   {n,aliases:[],file:'summary.sqlite · '+table,links:[['查看原图谱',BASE+'dissertations/?view=search#explore']],searchFields:join(title,type,term?b:'','博士论文')});
  });
 }
}
if(window.SOCIAL_INDEX)loadPublicData(window.SOCIAL_INDEX);
window.SOCIAL_INDEX=null;
