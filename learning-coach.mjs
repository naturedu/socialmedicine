// Shared, deterministic consultation. Persist only public decision codes in the guide state.
export function createCoach(db){
 const cards=db.cards,byId=Object.create(null)
 cards.forEach(c=>{byId[c.id]=c})
 const norm=x=>String(x||'').toLowerCase().replace(/[\s_\-—·，。！？、（）()/]/g,'')
 const catalog=cards.map(c=>({c,terms:[c.id,c.title,...c.aliases].map(norm),full:norm([c.id,c.title,...c.aliases,c.question,c.answer,c.data,c.check].join(' '))}))
 function search(q){
  const text=norm(q), words=String(q).trim().split(/\s+/).map(norm)
  return catalog.map(x=>({c:x.c,s:norm(x.c.id)===text?6:x.terms.includes(text)?5:x.terms.some(t=>t.includes(text))?3:words.every(t=>x.full.includes(t))?1:0})).filter(x=>x.s).sort((a,b)=>b.s-a.s).map(x=>x.c)
 }
 const groups={
  policy:['m01','m02','m03','m05','J1'],qual:['m04','m06','m07','m08','m09','G5','G6','G8','G9'],
  model:['m10','m11','m12','m13','m14','m15','m16','m17','m18','m19'],
  causal:['m20','m21','m22','m23','m24','m25','D4','D5','D7','D15'],
  predict:['m26','m27','E3','E8','E9','E10']
 }
 function inGroup(c,g){
  if(!g||g==='all')return true
  if(g==='theory')return /^[Ft]/.test(c.id)
  if(g==='atlas')return /^[A-J]/.test(c.id)
  if(Object.prototype.hasOwnProperty.call(groups,g))return groups[g].includes(c.id)
  return /^(phd|[A-Jmrtx])$/.test(g)&&c.id.startsWith(g)
 }
 // Each answer either asks for a missing condition or reaches a recommendation.
 const tree={
  access:['你手头有哪类居民资料？',['含未就医者的调查','!F1 C8 m15'],['只有结算记录','!B14 C7','只能考察已就医者的费用与构成，缺少未就医者的分母。'],['机构和路网位置','!C9 t03']],
  hta:['这次决策要回答什么？',['比较成本与健康收益','!C2 t23'],['估算年度预算','!t24 C4'],['决定是否准入','!t27 t28'],['评估进一步研究的价值','!t26 m18']],
  choice:['你掌握哪一种资料？',['居民访谈','!G5 r02'],['服务属性与选择问卷','!m19 r02'],['实际签约和履约记录','!t12 F1 m15']],

 papers:['想读哪类案例？',['医保政策效果','!m20 m21'],['政策文本与工具','!m01 m02'],['访谈与主题','!m06 m04'],['偏好与选择','!m19'],['结构方程与分型','!m12 m14'],['预测与验证','!m26 m27']],
 start:['你最想弄清哪件事？',['政策有没有效果','policy'],['文件写了什么','text'],['访谈如何分析','qual'],['解释行为和机制','model'],['预测未来结果','pred'],['从博士论文找选题','phd'],['选择理论','theory'],['读真实论文','papers']],
 policy:['政策如何决定谁能参加？',['不同地区分批实施','roll','分批实施要记录首次生效期，每一批的可用对照可能不同。'],['试点同一期启动','ctrl'],['按分数或年龄划线','cut'],['全地区同时实施','series']],
 roll:['你能找到哪些可比的地区？',['一直未实施的地区','pre','先检查对照地区是否提前准备或存在跨区影响。'],['只有尚未实施的地区','pre','一旦所有地区均已实施，就不能再用尚未处理者识别该期效应。'],['没有可比地区','series']],
 ctrl:['有同期未实施且可比的地区吗？',['有同期对照','pre'],['没有对照组','series'],['有对照也有第三组','third']],
 pre:['政策前后的观测有几期？',['前后都有多期','target','画两组原始趋势并标出同期冲击，检验结果不能证明平行趋势。'],['前后各一期','!m20 A5','两期可算基本变化差，无法检查政策前走势。分批实施需要补齐各批次的时间支持。'],['只有政策后数据','!A1 A5','缺少处理前基线，现有资料无法直接做 DID。先回查历史记录，否则限于描述组间差异。']],
 target:['你想估计哪一种变化？',['试点总体变化','!m20 D15','报告政策实施后各期的支持样本、估计对象和聚类层级。'],['两个群体的差距','third'],['对照拟合不佳，考虑加权','!m22 D4','有足够长的前期与可信供体才考虑合成方法。分批实施先拆成批次并明确可用供体。']],
 third:['两类人群在各地各期都能按同一口径观察吗？',['口径一致且都有','!m21 m23','先看两组差距在无政策时能否平行演变。若用合成三重差分，单独报告预拟合和权重。'],['口径变化或缺组','!m20 D18','先处理组别可比性和缺失，不能直接解释三重交互项。']],
 series:['没有同期对照时，是否有足够长的连续时间序列？',['前后有连续多期','!D7 D19','考虑按月建模水平和趋势变化，检查季节、自相关、同期事件和干预延迟。'],['只有少数时点','!B1 G11','先描述变化并记录政策过程。缺乏可信反事实时暂不做因果归因。']],
 cut:['过线后实际接受服务的情况如何？',['完全按阈值执行','!m24 D3','先核对阈值操纵、两侧可比性与同期其他资格规定。'],['只有接受概率跳变','!m25 D2','报告第一阶段跳跃，核对排除限制、单调性及阈值附近支持。'],['没有跳变或尚未核实','!D3 A5','先画接受率随评分变化的图，没有第一阶段跳跃就不能按模糊断点识别。']],
 text:['你想怎样比较文件？',['编码政策工具','codes'],['比较文本覆盖程度','!m03 m02','先把二级指标对应到原文，缺页另列。'],['发现潜在主题','!m07 m05'],['提取机构间的关系','!m08 m09'],['把文本与效果结合','!r01 m01']],
 codes:['文件是否存在转发、修订或多项行动？',['存在重复和复合条款','!m01 m02','文件按版本追踪，行动按可独立执行的单元拆分，分开计算两种占比。'],['已经去重并切分','!m02 m05','先作独立试编，再对照人工裁决检验模型错误。']],
 qual:['访谈主要想回答什么问题？',['解释行动过程','sample'],['理解受访者的体验','!m06 G5'],['把访谈转成问卷或选择题','!r02 m19'],['用文本模型探索主题','!m07 m06']],
 sample:['还可以根据分析发现补充访谈吗？',['可以按反例补访','!m04 G5'],['只能使用现有材料','!m06 G8','说明既有资料的边界。若无法理论抽样，谨慎声称范畴已经饱和。']],
 model:['记录之间有什么关系？',['每人一次测量','measure'],['个人嵌套在机构中','!m17 r04'],['每人密集重复测量','!m16 B9'],['想做人群分型','type'],['比较服务方案偏好','!m19 t12']],
 measure:['主要变量如何测量？',['多个条目测量潜变量','!m12 m11'],['全是直接观测指标','!m11 D17','先画有时间顺序的路径，横断面路径系数不能单独证实中介机制。'],['结局只有是或否','!m15 B5'],['只想压缩指标','!m13 B10']],
 type:['希望按什么资料分组？',['连续指标之间的距离','!m10 E5'],['多个分类条目的作答概率','!m14 E7'],['多期变化轨迹','!E7 B9']],
 pred:['在作出预测的时刻，能拿到哪些信息？',['只有结构化指标','valid'],['还有文本或影像','multi'],['使用了结局发生后的信息','!E8 m26','先移除时点之后的字段，按人分组并重做全部预处理与验证。']],
 multi:['不同模态如何对齐？',['能按人和时间对齐','valid','将结构化基线、各单模态和融合模型放在同一验证样本上比较。'],['部分人缺少模态','!m27 E1','比较缺失模式与人群差异，给出模态缺失时的退化方案。']],
 valid:['能否留出独立的验证资料？',['有另一家机构的数据','!m26 E8','固定模型后再做外部验证，检查新机构的校准和亚组表现。'],['可以按时间留出后期','!m26 E8','保留最近一期作时间验证，禁止用未来信息填补过去。'],['只有一批样本','!m26 E8','按人重抽样或做嵌套交叉验证。变量筛选和调参必须放在训练折内。']],
 phd:['从博士论文的哪一步开始？',['比较前后期选题','!phd2 phd1'],['查同现词与学校','!phd3 phd4'],['把论文方向改成研究设计','phdplan'],['找公开学位论文','!phd4 phd6','打开论文索引中的学位线索，区分答辩公告和公开摘要。']],
 phdplan:['你有哪一类材料？',['政策文件','!phd5 r01'],['社区调查和访谈','!phd6 F1'],['医院改革面板','!phd7 m20'],['病历和随访结局','!phd8 m27']],
 theory:['你要解释哪一层的现象？',['个人利用与行为','!F1 F4 t14'],['政策议程与执行','!t07 t08 t09'],['组织变化与实施','!t06 F11 t15'],['健康公平','!t01 t02 F7'],['筹资支付与激励','!t11 t12 t19'],['卫生经济与资源配置','!t17 t18 t23'],['卫生技术评估与决策','!t27 t24 t26'],['社会支持与生命历程','!t21 t22 F7']],
 mix:['最需要把哪两类证据接起来？',['政策条文和实施效果','!r01'],['访谈和偏好实验','!r02'],['主题和机构网络','!r03'],['多层模型和现场解释','!r04'],['预测和落地应用','!r05'],['准实验和模拟检验','!r06']]
 }
 const hints={
 policy:[/分批|陆续|错开|交错/,/试点.*同[期时]|一起试点|同一[期天]/,/阈值|分数|年龄线|按年龄划|资格线|门槛/,/全[部国市省地区].*同时/],
 roll:[/从未|一直没|从不|从来没|有对照/,/尚未|还没|还未|晚实施/,/没有|没对照|找不到/],
 ctrl:[/^(有|有的|有对照|有可比)|有同期/,/没有|没对照|无对照|找不到/,/第三组|第三重/],
 pre:[/多期|多[年个月]|前[两二三四五六七八九\d]+期.*后[两二三四五六七八九\d]+期/,/各一|各1|两期|前一.*后一/,/只有.*后|没有.*前|无基线/],
 target:[/总体|平均|全体/,/差距|差异|两个群体/,/拟合|加权/],
 series:[/多期|连续|每月|月度/,/少数|一两期|没有|不足/],
 sample:[/可以|能补/,/不行|不能|没法|不能补|已有/],
 pred:[/只有.*结构|表格/,/影像|文本|多模态/,/结局后|出院后/],
 valid:[/另一|外部|其他医院|别的医院/,/时间|后期|年份/,/一批|没有|同一/]
 }
 const branches=[['text',/^(m07|m08|m09|J2)$/],['model',/^(m19|x1)$/],['policy',/^(m2[0-3]|D6|D8|D13|D15)$/],['cut',/^(m2[45]|D3)$/],['text',/^(m0[1-35]|J[13]|G9)$/],['qual',/^(m0[46]|G[15678])$/],['type',/^(m10|m14|E5|E7)$/],['model',/^(m1[123567]|G[23]|B5)$/],['pred',/^(m2[67]|E[348])$/],['phd',/^phd/],['theory',/^[Ft]/],['mix',/^r/]]
 function initial(id){const b=branches.find(x=>x[1].test(id));return b?b[0]:''}
 function identify(raw){
  const t=norm(raw)
  const direct=cards.find(c=>norm(c.id)===t||norm(c.question)===t||norm(c.title)===t)
  if(direct)return [direct.id]
  const parts=raw.split(/以及|还是|和|与|、|对比|比较|区别于|\bvs\.?\s+|[\/＋+]/i)
  if(parts.length>1&&parts.length<6){
   const compared=Array.from(new Set(parts.map(x=>identify(x)[0]).filter(Boolean)))
   if(compared.length>1)return compared.slice(0,3)
  }
  if(/主题分析/.test(t)&&!/访谈|bert|bart|lda|政策|文本|定性|反思|llm/.test(t))return ['m06','m07']
  if(/逆向选择/.test(t))return /实验|dce/.test(t)?['m19','t12']:['t12','m19']
  let hits=[]
  for(const {c,terms} of catalog){
   if(/^phd|^r/.test(c.id))continue
   const names=terms.filter(s=>s.length>=2&&t.includes(s)&&(!/^[a-z0-9]+$/.test(s)||new RegExp('(^|[^a-z0-9])'+s+'([^a-z0-9]|$)').test(t)))
   if(names.length)hits.push({id:c.id,key:names.sort((a,b)=>b.length-a.length)[0]})
  }
  hits.sort((a,b)=>b.key.length-a.key.length+(+b.id.startsWith('m')- +a.id.startsWith('m'))*0.1)
  let out=[]
  for(const h of hits)if(!out.some(x=>x.key.includes(h.key)||h.key.includes(x.key)||(/^m/.test(x.id)&&byId[x.id].related.includes(h.id)&&/^[A-J]/.test(h.id))))out.push(h)
  return out.slice(0,3).map(x=>x.id)
 }
 function decide(q){
  if(/帮我选理论|健康行为|怎么挑理论|用哪个理论/.test(q))return 'theory'
  if(/改革.*(有用|有没有用|成效|管用|影响)|有没有对照|政策后数据|医院.*住院记录|长[期护].*影响|试点.*效果/.test(q))return 'policy'
  if(/^(找论文|推荐论文|实证案例|案例与论文|有没有真实论文|找几篇相关论文)[？?]?$/.test(q))return 'papers'
  if(/混合方法|方法组合|混合使用|组合研究|多种方法/.test(q))return 'mix'
  if(/博士论文|博士生论文|博士题录|博士图谱|博士选题|博士学位论文|博士毕业设计/.test(q))return 'phd'
  if(/选择理论|什么理论|哪些理论|理论框架|怎么选理论|理论怎么选/.test(q))return 'theory'
  if(/政策效果|政策评估|评估改革|因果推断|改革.*效果|政策.*影响|政策.*有效/.test(q))return 'policy'
  if(/政策文件|文件.*编码|条款/.test(q))return 'text'
  if(/半结构|访谈|质性|定性/.test(q))return 'qual'
  if(/预测|机器学习/.test(q))return 'pred'
  if(/分型|人群分组/.test(q))return 'type'
  if(/问卷|量表|机制|路径/.test(q))return 'model'
  if(/怎么选方法|研究设计|选什么方法|推荐方法|帮我选|怎么做研究|不知道|你好|如何选题|怎么选题|新手|入门|开始问诊|从头梳理|帮我梳理|研究方法|怎么做论文/.test(q))return 'start'
  return ''
 }
 const net=db.network||{people:[],units:[],meets:[],notes:[]}
 const topics=db.topics||[[],[],[]]
 function topicSearch(q){
  const words=String(q).trim().toLowerCase().split(/\s+/).filter(Boolean)
  return topics.map(a=>a.filter(x=>words.every(w=>[x.title,x.label,x.aliases,x.tags,x.summary,x.blocks.map(b=>b.text),x.ids.map(i=>byId[i].title)].join(' ').toLowerCase().includes(w))))
 }
 function parsePolicy(raw){
  const list=String(raw||'').slice(0,2500).split(/[；。\n！]+/).map(s=>s.trim()).filter(Boolean)
  return list.slice(0,12).map((s,i)=>{
   const actions=s.match(/不得|严禁|建立|实行|应当|加强|推动|支持|鼓励|指导|应于|落实|纳入|制定|明确|完善|开展|规范|提高|扩大|健全|优化|推进|推广|评估|组织|实施|要求|试点|按规定|应|须|要/g)||[]
   const time=s.match(/(?:20\d{2}年)?\d{1,2}月(?:\d{1,2}日)?|20\d{2}年(?:底|末)?|每[年月周季]|[一二三四五六七八九十0-9]+个?工作日/g)||[]
   const nums=s.match(/\d+(?:\.\d+)?(?:万?元|[%％]|家|人次|人|例|个|次|张|项)/g)||[]
   const org=s.match(/[\u4e00-\u9fa5]{0,8}(?:医保局|卫生健康委|医疗机构|卫生机构|人民政府|医保部门|医院|采购机构|行政部门|医共体|经办机构|定点药店)/g)||[]
   return {heading:'条款 '+(i+1),text:s,fields:[['可能涉及的主体',org],['行动或约束词',actions],['时间线索',time],['数量线索',nums]].map(([k,v])=>k+'　'+(v.length?Array.from(new Set(v)).join('、'):'待回原文确认')),check:/支付|费用|价格|报销/.test(s)?'区分支付方、计价单位和结算时间。可观察个人负担比例及其分母。':/转诊|签约|基层/.test(s)?'核对服务对象和实际覆盖范围。区分签约、接受服务和完成随访。':'核对谁负责、谁受益、实施条件与例外。为每项行动配一个可观察指标。'}
  })
 }
 function consultIndex(q){
  const persons=net.people.filter(x=>x.name.length>1&&q.includes(x.name))
  let list=persons.length?persons:net.units.filter(x=>x.name.length>1&&q.includes(x.name))
  if(!list.length&&/^(学者|专家|会议|院校|学者全貌|学者与会议|学科全貌)$/.test(q))list=net.people.slice(0,3)
  const out={ids:[],papers:[],sources:[],sections:[],paragraphs:[],state:{guide:{node:'index',ids:[],trail:[]}},status:'answered',detailed:true,focus:'directory'}
  if(list.length){
   const a=list.slice(0,4),p=a[0]
   out.title=a.map(x=>x.name).join(' · ')
   out.profile=p.id
   out.paragraphs=a.length===1?[p.line,p.bio]:a.map(x=>x.name+'｜'+x.line+'。'+x.topics.slice(0,3).join('、'))
   if(['潘杰','吴晶','刘国恩'].every(n=>a.some(x=>x.name===n)))out.paragraphs.push(net.notes[2])
   out.sections=a.map(x=>({heading:x.name+' · 方向与线索',items:[x.topics.join('、'),...x.events,...(a.length===1?[]:[x.bio])]}))
   out.sources=a.reduce((all,x)=>all.concat(x.refs.map(z=>({title:x.name+' · '+z.name,url:z.url}))),[]).filter((z,i,ar)=>ar.findIndex(r=>r.url===z.url)===i)
   out.suggestions=a.length>1?a.map(x=>x.name):net.people.filter(x=>x.id!==p.id&&x.school===p.school).slice(0,3).map(x=>x.name)
   out.suggestions.push('帮我选方法')
   out.question=a.length>1?'想先看谁的资料？':'要看看相关学者，还是从研究问题开始？'
   return out
  }
  const n=norm(q),policy=/政策动态|政策解读|最新政策|今年.*政策|2026.*政策|政策原文/.test(n)
  const shortlist=topics[2].filter(x=>q.includes(x.title)||q.includes(x.id)||x.tags.split('、').some(t=>t.length>1&&q.includes(t)))
  let x=topics[1].find(x=>[x.title,...x.aliases].some(k=>norm(k)===n||norm(k).length>1&&n.includes(norm(k))&&/概念|含义|定义|什么是|解读|什么意思|如何测量/.test(q)))
  if(/政策|文件|通知/.test(q)&&shortlist.length)x=shortlist[0]
  if(policy||/^(核心概念|概念检索)$/.test(q)){
   const a=(policy?(shortlist.length?shortlist:topics[2]):topics[1]).slice(0,4)
   if(!a.length)return null
   out.title=policy?'2026 年政策动态选读':'核心概念 · 从定义到测量'
   out.paragraphs=policy?['按官网公开日期选编。试点和正式执行时间须另查，打开具体文件可看研究问题和适用范围。']:['先看定义，再用一个可观察的指标检验你的理解。']
   out.sections=[{heading:'选读',items:a.map(x=>x.label+' · '+x.title)}]
   out.question=policy?'先看哪份文件？':'先解释哪个概念？'
   out.suggestions=a.map(x=>x.title)
   out.topic=a[0].id
   return out
  }
  if(!x)return null
  out.title=x.title;out.topic=x.id
  out.paragraphs=[x.label,x.summary]
  out.sections=x.blocks.map(b=>({heading:b.heading,items:[b.text]}))
  out.sources=x.refs.map(z=>({title:z.name,url:z.url}))
  out.ids=x.ids;out.state.guide.ids=x.ids
  out.suggestions=x.ids.map(i=>byId[i].title).concat(['帮我选方法'])
  out.question='你想沿哪条思路继续研究？'
  return out
 }

 function reply(raw,prev={}){
  const route=(db.fields||[]).find(x=>x.name===raw||x.question===raw)
  if(route){
   const ids=route.lessons.map(x=>x.id)
   const paths=['access','text','policy','qual','model','hta','choice','type','pred']
   const keys=paths[db.fields.indexOf(route)]
   const stage=tree[keys]?keys:'start'
   const choice=tree[stage]
   return {title:route.question,paragraphs:['可用资料　'+route.materials,route.steps],sections:[{heading:'解释边界',items:[route.warning]}],question:choice[0],ids:ids.slice(0,3),papers:[],sources:[],suggestions:choice.slice(1).map(x=>x[0]),state:{guide:{node:stage,ids,trail:[route.name]}},status:'clarify',detailed:true,focus:'field'}
  }
  const special=consultIndex(String(raw).trim());if(special)return special
  const q=String(raw).trim(),old=prev&&prev.guide||{},prior=(old.ids||[]).filter(id=>byId[id]),node=Object.prototype.hasOwnProperty.call(tree,old.node)?tree[old.node]:null
  let trail=(old.trail||[]).slice(-5),ids=[],stage='',lead='',focus='',done=false
  let pick=node&&node.slice(1).find(a=>a[0]===q)
  const fresh=identify(q)
  const contextual=prior.length&&!fresh.length
  const policyTurn=(['policy','roll','ctrl','pre','target','third'].includes(old.node)&&!fresh.length)||fresh.includes('m20')
  const negative=/(?:没[有能法]?|无法|无|不[能可会]?|找不到|缺乏|不具备|尚未|未能)/
  const onlyAfter=/只有(?:政策|干预|改革|实施)?后|没有.{0,4}(?:政策前|基线)|缺少基线|无基线/
  const noCtrl=/没(?:有)?(?:同期|可比|合适的?|任何|未处理的?)*对照|无(?:同期|可比)?对照|找不到.{0,5}对照/
  let forced=-1
  if(!pick&&!fresh.length&&node){
   if(old.node==='pre'){
    if(/前后各有?[两二三四五六七八九十2-9]|前[两二三四五六七八九\d]+[期年月].*后[两二三四五六七八九\d]+[期年月]/.test(q))forced=0
    if(/各有?[一1][期年月]|共[两2]期/.test(q))forced=1
   }
   if(old.node==='cut'){
    // Partial uptake alone does not establish a jump at the cutoff.
    const unknown=/不.{0,4}确定|不清楚|不知道|尚未|待核|没核实|无法判断|有没有跳|是否.{0,5}跳|完全不执行|都不接受|全都没/.test(q)
    const noJump=/(?:没(?:有)?|无|未|不存在|不)(?:出现|发生|观察到|发现|见|明显|显著|任何|可见|实际|的|接受|领取|参与|概率|服务|率){0,7}(?:跳|变化|改变|差异)|跳(?:变|跃|升|降).{0,3}(?:不明显|不显著|为零)|概率不变|接受率不变/.test(q)
    const partial=/(?:不是?|没有?)(?:严格|完全|全部|所有|都)|并非|部分|有例外|有人没|有人不|并不/.test(q)
    if(unknown||noJump)forced=2
    else if(!/怎么|如何|什么|[?？吗]/.test(q)){
     if(/跳变|跳跃|跳升|跳降|突增|突降/.test(q)&&/概率|接受率|领取率|参与率|使用率|服务率/.test(q))forced=1
     else if(partial||/概率|跳变|跳跃/.test(q))pick=['实际接受情况待核实','cut','仅凭这些信息还无法判断阈值是否改变了接受概率。请比较阈值两侧的实际接受率，再选最接近的一项。']
     else if(!negative.test(q)&&/严格|完全按|全部接受|全都接受|都接受|^(完全|全部|全都)$/.test(q))forced=0
    }
   }
   if(old.node==='sample'&&negative.test(q))forced=1
   if(old.node==='valid'&&negative.test(q)){
    if(/但.*(?:后期|时间)|能按时间/.test(q))forced=1
    else if(/不能留出|没有外部|无外部|没法留|只有一批|没有独立|没有其他/.test(q)){
     return {title:'先确认可用的验证资料',paragraphs:['缺少外部验证时，可以在满足时间顺序的前提下留出较晚的数据。若只有一次性样本，就用内部重抽样并明确局限。'],sections:[],sources:[],ids:[],papers:[],question:'还可以按时间划分吗？',suggestions:['可以按时间留出后期','只有一批样本'],state:{guide:{node:'valid',ids:prior,trail}},status:'clarify'}
    }
   }
   if(old.node==='roll'&&/一直没|从未|从不/.test(q))forced=0
   if(old.node==='ctrl'&&/第三组|第三重/.test(q))forced=2
   if(old.node==='policy'&&/有对照|有同期对照/.test(q)&&!negative.test(q))pick=['有同期对照','pre']
   if(forced>=0)pick=node[forced+1]
  }
  if(!pick&&policyTurn&&onlyAfter.test(q))pick=['只有政策后数据','!A1 A5','缺少处理前基线，现有资料无法直接做 DID。先寻找更早的记录或改作描述性分析。']
  else if(!pick&&policyTurn&&noCtrl.test(q))pick=['没有对照组','series','缺乏可信对照时，先不要做常规 DID。']
  if(node&&!pick&&hints[old.node]&&q.length<45&&!/怎么|如何|什么|哪[个些]|[?？]/.test(q)){
   const matches=hints[old.node].map((r,i)=>r.test(q)?i:-1).filter(i=>i>=0)
   if(matches.length===1)pick=node[matches[0]+1]
  }
  if(!pick&&contextual&&/平行趋势|安慰剂检验|预趋势/.test(q)&&prior.some(i=>['m20','m21','D6','D15','D8'].includes(i))){
   ids=prior;stage=old.node||'';focus='check';lead='先画原始走势，再以明确的政策前一期为参照画事件研究图并给出区间。核对预期反应和同期冲击。分批实施时只用当期合格对照，报告每个相对时期由哪些批次支持。三重差分关注两组差距的反事实趋势。'
  }else if(!pick&&contextual&&/案例|论文|举例|例子|文献|实例|实证|哪些变量|所需数据|怎么操作|检验假设|数据要求|需要什么资料/.test(q)&&!/找.*(?:Nature|Science|JAMA|管理世界)/i.test(q)){
   ids=prior;stage=old.node||'';focus=/例|论文|文献|实证/.test(q)?'case':'detail'
  }else if(pick){
   trail.push(pick[0]);stage=pick[1];lead=pick[2]||''
   if(stage[0]==='!'){
    ids=stage.slice(1).split(' ');done=true;stage=''
    if(ids[0]==='m26'&&trail.some(s=>/文本或影像|按人和时间/.test(s)))ids=['m27','E8','m26']
    if(ids[0]==='m20'&&trail.includes('试点同一期启动')&&ids[1]==='D15')ids=['m20','D6']
   }
  }else if(prior.length&&/^(看案例和论文|论文案例|看案例|案例|论文|举个例子|有相关论文吗|找论文|步骤和数据|看完整步骤|怎么操作|怎么做|需要哪些数据|需要什么数据|怎么检验|检查假设|继续追问|怎么开始|有哪些误区)[？?]?$/.test(q)){
   ids=prior;focus=/案例|论文|例子/.test(q)?'case':/假设|检验|误区/.test(q)?'check':'detail';stage=old.node||''
  }else{
   if(/代码|stata|r语言|脚本/i.test(q)){
    const active=fresh.length?fresh:prior
    if(!active.length)return null
    if(active.every(id=>['m20','D6','m19','x1','m21','D8','m24','D3'].includes(id)))return null
    ids=active;focus='detail';stage=old.node||'';lead='这组条件没有直接匹配且核验过的代码模板。先核对以下输入与诊断要求，避免把其他估计量的命令直接套用。'
   }else if(/文献检索|写作润色|审稿|选刊|找导师|招生/i.test(q))return null
   if(!ids.length){
   ids=identify(q);stage=decide(q);trail=[]
   if(/博士论文|博士题录/.test(q)&&!/^(phd\d|.*[？?]$)/.test(q)&&!ids.length)stage='phd'
   if(stage==='mix'&&!/和|与|结合/.test(q))ids=[]
   if(!ids.length&&!stage&&node&&q.length<40&&!/大学|期刊|基金|论文|资料|文章|文献|申请|研究方向|医保|数据[库集]|选题|导师|^新问题/.test(q)){
    stage=old.node;trail=old.trail||[];lead='还不能确定这一项。选一个最接近的情况，或直接输入要了解的方法名。'
   }
   if(!ids.length&&!stage)return null
   if(ids.length){
    stage=initial(ids[0])
    if(ids[0]==='m20'&&/分批|交错|陆续/.test(q)){stage='roll';trail=['不同地区分批实施']}
    if(ids[0]==='m20'&&/无对照|没[有话]*对照/.test(q)){stage='series';trail=['没有对照组']}
    if(ids[0]==='m20'&&/只有政策后|没有基线|没有政策前/.test(q)){stage='';lead='现有资料缺少政策前基线，无法直接做 DID。请先尝试补取历史数据。';ids=['A1','m20']}
    if(ids[0]==='m27')stage='multi'
    if(/论文|案例|举例/.test(q))focus='case'
    if(ids.includes('m20')&&ids.some(i=>i==='m24'||i==='m25'))stage='policy'
   }
   }
  }
  ids=ids.filter(id=>byId[id])
  let chosen=ids.map(id=>byId[id]),c=chosen[0],next=tree[stage],sections=[],sources=[],papers=[]
  const title=c?(done?'按这些条件，建议先看':'')+chosen.map(x=>x.title).join(' / '):(trail.length?'接着确认研究条件':'先从研究问题开始')
  const paragraphs=[trail.length?'已选 • '+trail.join(' → '):'',lead].filter(Boolean)
  if(c){
   if(chosen.length===1)paragraphs.push(c.answer)
   else{
    const pair=ids.join(' ')
    if(pair.includes('m20')&&/m24|m25/.test(pair))paragraphs.push('先看分配规则。不同地区在不同时点实施且有可信对照，可考虑 DID。由明确阈值分配时，断点回归回答的是阈值附近的局部问题。')
    for(const item of chosen)paragraphs.push(item.title+' · '+item.answer)
   }
   for(const item of chosen){
    const details=focus==='check'?[item.check]:[item.data,...item.steps,item.check,item.deliverable]
    sections.push({heading:item.title+' · '+(focus==='check'?'核查重点':'资料与操作'),items:Array.from(new Set(details.filter(Boolean)))})
    item.refs.slice(0,2).forEach(r=>sources.push({title:r.name,url:r.url}))
    sources.push({title:'学习卡 · '+item.title,url:'learning-110.html#'+item.id})
   }
   papers=db.papers.filter(p=>p.ids.some(id=>ids.includes(id))).slice(0,4)
   if(!papers.length)papers=db.papers.filter(p=>p.ids.some(id=>c.related.includes(id))).slice(0,2).map(p=>({...p,near:true}))
   if(focus==='case'||done){
    paragraphs.push('练习题 · '+c.question)
    if(papers.length)for(const p of papers)sections.push({heading:(p.near?'延伸阅读 · ':'实证论文 · ')+p.journal+' '+p.year,items:[p.title,p.caseText]})
    else paragraphs.push('这张卡暂时没有匹配的实证论文。下方保留方法依据，练习场景仅作教学。')
   }
   for(const p of papers)sources.push({title:(p.near?'延伸阅读 · ':'论文 · ')+p.title,url:p.url})
  }
  if(!paragraphs.length)paragraphs.push('先选与你的材料最接近的一项。我会按你给的条件缩小方法范围，再列出需要检查的假设和可做的图表。')
  const picks=next?next.slice(1).map(a=>a[0]):[]
  let suggestions=picks.slice()
  if(c)suggestions.push(...['步骤和数据','看案例和论文','检查假设'].filter(a=>a!==q))
  if(!next)suggestions.push('从头梳理')
  return {title,paragraphs,sections,sources,question:next?next[0]:'',suggestions,ids,papers,focus,state:{guide:{node:stage,ids:ids.length?ids:(pick||stage===old.node?prior:[]),trail}},detailed:true,status:c?'answered':'clarify'}
 }
 function legacyQuery(q,state){
  const ids=state&&state.guide&&state.guide.ids
  if(!ids||!ids.length||identify(q).length||!/(代码|stata|r语言|脚本)/i.test(q))return q
  return ids.filter(i=>byId[i]).map(i=>byId[i].title).join(' 和 ')+' '+q
 }
 return {topicSearch,parsePolicy,search,byId,reply,inGroup,identify,tree,legacyQuery}
}
