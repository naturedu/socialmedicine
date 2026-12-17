---
name: socialmedicineskills
description: 1.10 支持多轮研究设计追问、博士论文署名检索、26 篇实证导读和多方法组合。思娴 社医卫管科研助手。社会医学与卫生事业管理研究工具。按 A–J 编号、名称或研究问题查阅图谱中的 123 条方法与理论框架，选择研究设计和理论构念，查找 Stata/R 代码。支持文献检索核验、主题与耦合分析、公开院校期刊和项目资源、医保政策时间线、管理世界及国际期刊写作审读。用于研究方法与资料整理，不将私人稿件或未公开选题写入公共库。
---

# 思娴 社医卫管科研助手

维护原有公开作者署名：杜思娴（Du Sixian）。代码与原创说明沿用仓库 MIT 许可；论文、题录数据库与期刊图片适用各自权利。研究方法图谱采用 2026 年 12 月版，方法与来源沿用各自核验日期。

## 思娴卫管助手 1.10

仅围绕社会医学与卫生事业管理选择研究方法。优先读取学习库字段 fields 中的九类问题，问清资料结构、结局和目标，再列首选方法、识别或测量条件与不可推断的结论。临床研究仅在卫生服务组织、社会差异、卫生经济或技术决策场景中说明用途。

查中国博士后科学基金面上资助用 --awards。仅检索与社会医学和卫生事业管理直接相关的项目。按高校公开项目题名与基金编号关联论文分别展示。论文题名、署名和单位均不可代作立项信息，未取得完整名单的批次不推算立项总量。

查学者、院校、会议或政策，优先使用本版 [学习手册](../learning-110.html) 和 scripts/learning_lookup.py 的 --people、--schools、--events、--topics。先核对同名与年份，再引用公示、议程、会后报道或机构主页。不得从议程推断出席、招生资格或合作关系。用户问“最新”时查原发布机关的新增、修订及废止信息，明确区分成文、公开和实际执行日期。

围绕 G0405 健康管理与政策和 G0406 医药管理与政策推动学科发展。选方法、问案例或查博士论文，先读[研究问答与论文练习](references/learning-110.md)。每轮只补问一个会改变建议的条件。已知信息不重复问，对照、基线、实施时点、测量层级或验证资料不满足时说明限制。需要步骤或论文时直接给出能完成的部分。

- 输入方法、研究问题或案例编号，用 [learning_lookup.py](scripts/learning_lookup.py) 查 196 张学习卡及关联论文。原图谱 A–J 编号保持不变，补充 m01–m27、t01–t28、r01–r06、phd1–phd8。
- 使用 --degrees 按学校、导师、题名、姓名或年份检索原专业 870 条博士论文。姓名相同不能认定为同一人，导师未列不得猜测。单独保留图谱的年度、机构、题名词、分期与共现汇总。用 [学习手册](../learning-110.html) 看分期图与来源。
- 选理论时具体说明构念、观测、机制、反例及可检验假设。按手册区分主题分析与主题建模、离散选择实验与逆向选择、因果评价与样本外预测。

## 从一个研究问题开始（默认入口）

用户给出研究问题时，先围绕问题完成详实分析，不要只返回方法名称或资源链接。对新手先解释概念与选择理由，再给可执行步骤。

先提取人群、暴露或策略、比较、主要结局、时间窗、已有数据与交付目标。信息缺失时标明待确认，并先完成不依赖这些信息的工作；集中提出最多三个关键补充问题。不要把数据库名称当成数据已经取得，也不要默认横断面或面板结构。

交付至少覆盖：①问题拆解与已知/未知；②研究目标与估计对象；③文献缺口核验计划；④数据来源与授权可行性；⑤变量字典和测量；⑥方法比较及识别条件；⑦清洗、主分析和诊断步骤；⑧敏感性与异质性；⑨预期图表；⑩下一步最小工作包。每一步写清需要什么输入、做什么、产出什么以及不能解释什么。

按问题分流政策评价、预测、政策文本、证据综合、卫生经济评价、偏好研究及定性研究。先读[方法逻辑地图](method-map.md)和[研究流程](research-workflow-skill.md)，再选相关专题。来源待核时不声称创新，代码未执行时不声称已有结果。私人问题与数据不进入公共资料库。

## 先按任务选入口

- **盖茨基金、CNS 与《管理世界》主题分析**：读[公开主题库](references/public-topics.md)。按来源集合、主刊/相关期刊和书评分开统计；公开题名与出处保留，私人材料排除。

- **[社会医学理论大师](https://naturedu.github.io/socialmedicinetheoryskills/)**　按研究问题、理论名称或 001–100 编号，查阅适用性、必要性、理论来源与作者、既往论文和标书写作示例。已安装 `$socialmedicinetheoryskills` 时，按选定编号调取理论卡和研究资料。未安装时可直接使用网页版或[下载独立技能包](https://github.com/naturedu/socialmedicinetheoryskills/releases/latest/download/socialmedicinetheoryskills.zip)。保留原图谱的 F1–F12 编号，按名称核对对应关系。

- **方法与理论查找**　按编号、图名、缩写或研究问题查[研究方法图谱](references/method-atlas.md)。保留 A–J 原编号，四项延伸阅读单列。可在技能根目录运行 [method_lookup.py](scripts/method_lookup.py)，例如 `python scripts/method_lookup.py D6 D7`。按返回的本地章节和来源登记核对。用 F1–F12 选理论时，说明构念如何对应可观察变量、访谈问题或实施结局。同名方法按资料类型和研究目标区分。
- **方法选择和分析代码**：先读[四类分析主线与定性支撑](method-map.md)，再查[医学与卫管方法扩展](references/clinical-methods.md)及[原有方法手册](methods-89.md)。当前速查目录共123条，按描述性分析、相关性分析、因果推断、预测分析导航；定性、共识、组态与综合评价保留独立属性。
- **检索、题录核验和图片整理**：读 [证据与语料工作流](references/evidence-workflow.md)。出版者正式栏目与数据库通用文献类型不能混用；纳入、排除、待核分开。
- **关键词、时间演变、机构作者及聚类/耦合**：读 [文献计量口径](references/bibliometrics.md)。需要确定性计算时使用 `scripts/coupling.py`，不把网络结构解释为因果或研究质量。
- **《管理世界》与国际顶刊润色**：读 [期刊写作模式](references/journal-writing.md)。保留事实、引用及结论强度，给修订理由与证据缺口；不保证发表，不以检测分数为目标。
- **医保改革与资助项目**：读 [政策与项目口径](references/policy-and-grants.md)。区分发文/实施、承诺/拨款、公示/正式立项。
- **科研资助结构与热点**：读[公开科研资助分析](funding-landscape-skill.md)，先查来源覆盖、历史代码和缺失年份，再做主题复核、分期地图与机构比较；获资助清单不能直接估计申请成功率。
- **找机构、期刊、数据和已提供资料**：按 [资源目录](references/catalog-location.md) 定位，只检索有关记录，不一次加载整库。
- **方法的权威出处**：按[方法来源对应表](references/method-authorities.md)进入原始论文、官方指南或作者文档。报告规范、设计方法与软件实现分别使用，不把链接可访问等同于全文或代码验证。
- **公众号与方法科普图文**：读[科研公众号图文](research-public-posts-skill.md)，交付简洁文案、可读成品与出处；用户照片和私人材料不进入公共模板。
- **维护公开 Skill 的下载记录**：使用独立的[下载记录技能](https://github.com/naturedu/socialmedicine/blob/main/skills/skill-download-stats/SKILL.md)。只在用户要求维护统计时读取 Release 附件计数，不在研究任务或 Skill 调用中增加追踪。

- **按标题／摘要选刊**：读 [选刊流程与边界](references/journal-selection.md)。区分主题匹配、方法适配与发表门槛；私人输入不得入公共库。


## 新增方法逻辑与专题

先读[方法逻辑地图](method-map.md)，按问题、估计目标、数据与识别假设选择路线。

- [网状 Meta 分析](network-meta-analysis-skill.md)：传递性、网络结构、多臂相关、直接/间接诊断与证据确定性。
- [meta-meta / 伞状综述](umbrella-review-skill.md)：综述家族、原始研究重叠矩阵、CCA、AMSTAR 2/ROBIS与二阶合并边界。
- [目标试验模拟 TTE](target-trial-emulation-skill.md)：七要素协议、time zero、IPW、CCW路线与TARGET报告。
- [蒙特卡洛模拟与 PSA](monte-carlo-simulation-skill.md)：ADEMP、偏倚/覆盖/效能、MCSE、PSA与CEAC的教学实验。
- [因果推断进阶](advanced-causal-inference-skill.md)：SDID、DML、IPW/MSM与g方法：先定估计目标，再核对识别和诊断。
- [卫生政策文本分析](policy-text-analysis-skill.md)：三维框架、PMC、主题模型、LLM编码与人工金标准验证。
- [医疗 AI 与人工评价](medical-ai-evaluation-skill.md)：准确性、一致性、配对比较、校准、安全错误和TRIPOD-LLM。
- [公共数据库与纵向研究](longitudinal-public-data-skill.md)：CHARLS/CLHLS/CFPS口径、抽样、失访、轨迹与竞争风险。
- [模拟模型选型](simulation-models-skill.md)：Markov、微观、DES、系统动力学、ABM：结构、参数、校准与验证。
- [个体微观模拟](microsimulation-studio.md)：个体异质性、病史、竞争事件、成本/QALY、校准验证、共同随机数、MCSE与PSA；R教学实现已运行，Stata模板未执行。
- [实施科学与健康公平](implementation-equity-skill.md)：CFIR/RE-AIM、可测机制链、定性定量整合和公平性评价。
- [从选题到论文的研究流程](research-workflow-skill.md)：文献核验、综述分流、变量与图表计划、写作修订和投稿材料。
- [PSM、匹配与加权](propensity-score-skill.md)：ATE/ATT/ATO、变量选择、共同支持、Love plot与匹配后推断。
- [交错 DID / 分批政策](staggered-did-skill.md)：ATT(g,t)、C&S、Sun–Abraham、事件窗、对照支持与小簇推断。
- [聚类分析与分型](clustering-analysis-skill.md)：距离、变量尺度、算法、类数、稳定性与外部验证的完整路线。
- [卫生计量模型选型](econometric-modeling-skill.md)：GLM、两部、计数、面板FE/RE/CRE、分位数、IV/RDD和空间模型。

## 记录与政策图文

- [项目记录压缩与方法沉淀](references/research-record-curation.md)：保留成果、证据、未决事项和恢复清单，只把通用方法写入公开库。
- [医保政策时间线与公众图文](references/policy-timeline-publishing.md)：分期方针、制度事件、机制解释与证据对应，参考资料集中排序。

## 每次交付的底线

1. 直接完成已获授权的工作。范围可从上下文判断时先做，不重复索要确认。记录不可解决的缺失信息，不能以猜测补齐。
2. 证据与解释分开。题名、DOI、年份、栏目、机构名称及图源可复核；每条新论断有相应证据，不能把索引存在当作读过全文。
3. 记录数据、脚本、依赖、版本、随机种子和执行状态。未执行的 Stata/R 片段标为模板；不能把单个 Python 测试通过写成整个方法库已验证。
4. 公共资源库排除私人联络信息、账号、原始聊天、未发表内容、个人申请书与未公开研究构思。公开论文题名、公开作者及已获批项目可作为学术索引。
5. 做 HTML 时优先清晰的信息层级、手机可读性、检索/筛选和完整出处。配色、字号、品牌图标按当前用户要求，不将某一次偏好固定为所有任务的规则。

## 已整理的资料范围

[项目与导师检索](https://naturedu.github.io/socialmedicine/explore.html)提供国社科、教育部人文社科、国自然、盖茨基金、博士后面上通知和院校导师索引。检索时先说明专题与原表的覆盖差别，再按题名、机构、年份或批准号回到原件。

当前目录保留原有12份完整工具手册，完整Skill书架共60份；集中索引123个方法与292段既有教学代码，另有进阶方法与耦合脚本。文献库包含已有 CSSCI 题录、Nature/Science 书单、Nature Medicine 与相关数字医学资料以及 JAMA 图表文献。新增主题库收录 CNS 主刊 55 条（含 Cell 3 条）与相关期刊 10 条，并收录《管理世界》36 条公开题录；均为选定样本，不代表完整期刊语料。

期刊和院校目录属于导航索引，不是排名、完整学科普查或招生承诺。国社科检索范围2016—2026年；2016—2025年度重点、一般、青年全国批次条数已核对，2026仅计已核实的正式重大专项，其他系列仍有覆盖缺口。官网、附件、定位与逐年覆盖见网站nssfc-projects.html。

这次更新的是技能说明、可复用代码和可检索资料；不代表已进行模型参数训练，也不自动授权未来荟萃、发布、发送消息或安装服务。

## 国社科正式立项荟萃与分析

国社科、教育部和国自然项目资料保留[国社科主题分析](https://naturedu.github.io/socialmedicine/nssfc-projects.html)、[教育部简析](https://naturedu.github.io/socialmedicine/grants.html#moe)与[国自然经管健康分析](https://naturedu.github.io/socialmedicine/nsfc-health.html)。网页另设公开字段检索，原始附件和本地工作文件不进入技能包。

## 政策主题与文本研究

- [长期护理保险](long-term-care-policy-skill.md)：核对试点/建制版本、筹资、评估、待遇与服务。
- [家庭病床](home-hospital-bed-policy-skill.md)：核对2026服务指南、建撤床、支付及地方差异。
- 14个主题和27个官方文件入口见网站policy-topics.html与data/policy-topics.json；政策含义、研究建议和实际执行分开。

## 数据库专属Skills与跨国协调

数据请求先按具体数据库分流；先读元数据，确认权限、单位、题体、波次、抽样和时间，再进入模型。网站数据库小花园在`database-skills.html`，公开卡片不包含个体记录或私人路径。

- [CHARLS · 中国健康与养老追踪调查](charls-database-skill.md)：中老年健康、经济与家庭追踪；原始模块、Harmonized与第三方清洗版分别建立版本清单。
- [CLHLS / CLHLS-HF · 老年健康与家庭追踪](clhls-database-skill.md)：高龄健康与照护研究；2021家庭扩展、存活者问卷、死亡家属问卷和补充样本分别处理。
- [HRS · Health and Retirement Study](hrs-database-skill.md)：以健康、工作退休和家庭经济为主线的纵向调查。Core、RAND、家庭、CAMS、退出和生物标志物产品分开。
- [ELSA · English Longitudinal Study of Ageing](elsa-database-skill.md)：英格兰老龄纵向研究；访问、护士测量、自填、生命历程和退出材料按组件衔接。
- [SHARE · Survey of Health, Ageing and Retirement in Europe](share-database-skill.md)：跨欧洲国家的健康与退休调查；国家、常规波、SHARELIFE、疫情及退出组件需识别。
- [KLoSA · Korean Longitudinal Study of Aging](klosa-database-skill.md)：2006起的中老年家庭追踪；基线抽样覆盖与后期补样须分别说明。
- [LASI / LASI-DAD · Longitudinal Ageing Study in India](lasi-database-skill.md)：老龄、家庭与健康调查；全国Wave 1、2010试调查及LASI-DAD认知子研究为不同产品。
- [MHAS / ENASEM · Mexican Health and Aging Study](mhas-database-skill.md)：健康、家庭和经济追踪；Core、代理、家属、Master Follow-Up、Mex-Cog及插补资料分开。
- [NHANES · 复杂抽样与健康检查实操](nhanes-database-skill.md)：从XPT与Doc File核对到周期合并、组件权重、survey分析和死亡链接。
- [HRS家族 · 跨国协调与外部验证](cross-cohort-harmonization-skill.md)：把CHARLS、HRS、ELSA、SHARE、KLoSA、LASI、MHAS及扩展研究按共同概念协调。
- [CFPS、CHNS与NHIS · 扩展调查选型](cfps-chns-database-skill.md)：综合家庭、营养社区和年度健康访谈的单位、时间、权重与分析路线。
- [医保结算、临床登记与MEPS · 费用和事件数据](claims-clinical-database-skill.md)：按人、就诊、费用明细和制度暴露构建可追溯分析层，区分结算费用与真实成本。
- [HRS家族扩展 · JSTAR、TILDA、CRELES、SPS、MARS与HCAP](aging-family-extension-skill.md)：补充亚洲、欧洲、拉美老龄研究与认知扩展，并明确文档核验深度。

本机CHARLS/CLHLS核对包含既有问卷/字典；HRS家族六份清洗CSV核对列头和波次，部分Harmonized核对字段标签；NHANES定位到XPT及课程资料。其他研究按卡片标明官方文档/产品目录核验，不将文件存在当作模型已复现。

## 画图与PPT

新增12份公开技能，完整入口见网站`visual-skills.html`。数据图、机制图、技术路线、图形摘要与各类PPT分别选择，不混淆图片型与对象可编辑交付。

- [科研数据图与多面板排版](research-figure-skill.md)：从数据、模型输出和科学问题生成可复现统计图与多面板图，交付脚本、SVG/PDF和预览；不生成研究数据。
- [JAMA八类图表阅读与绘制](clinical-statistical-figures-skill.md)：区分并绘制生存、森林、流程、样条、分布、竞争风险、预测评价和目标试验图解；保留真实来源和统计含义。
- [政策评估与卫生经济图表](policy-evaluation-figures-skill.md)：将DID、ITS、匹配加权和卫生经济模型的已估计结果转为可审读图表，明确识别条件、比较组与不确定性。
- [理论框架、机制图与DAG](conceptual-mechanism-figure-skill.md)：把文献或研究方案转成有证据来源的理论框架、机制图、DAG或SEM示意，交付可编辑源文件并核对箭头含义。
- [基金申报与研究技术路线图](grant-roadmap-figure-skill.md)：将申请书或研究方案转成研究内容、科学问题、方法、数据和产物对齐的技术路线图，保持项目原文和可编辑性。
- [图形摘要与AI辅助示意图](graphical-abstract-skill.md)：设计论文图形摘要与AI辅助概念插图，保持来源、事实和数值完整，明确位图、矢量与可编辑交付的差别。
- [论文精读与中文文献汇报PPT](paper-to-ppt-skill.md)：将科研论文转为有证据主线的中文汇报PPT，保留关键原图、出处和逐页讲稿，交付真实PPTX。
- [开题、中期与答辩PPT](thesis-defense-ppt-skill.md)：依据研究阶段制作开题、中期或答辩PPT，对齐科学问题、子研究、方法和已有结果，清楚标识计划与完成状态。
- [图片、扫描PDF转可编辑PPT](image-to-editable-slides-skill.md)：将幻灯片截图、扫描PDF或图片型PPT重建为对象可编辑的PPTX，保留图像与文本来源并说明无法恢复的内容。
- [统一视觉的图片型PPT](image-based-slides-skill.md)：在用户接受整页图片的前提下制作视觉统一的图片型PPT，保留原图、提示词和讲稿，明确对象不可单独编辑。
- [科研教学、方法科普与分镜PPT](teaching-storyboard-ppt-skill.md)：把研究方法或科研知识组织成教学幻灯片、图解卡片和视频分镜，保留准确术语、来源与受众层次。
- [科研图与PPT质量检查](figure-ppt-quality-skill.md)：检查科研图和PPT的证据、图文一致、对象编辑、字体、裁切和导出，区分自动结构检查与人工视觉检查。

## 国自然经管与健康治理

原国自然经管专题展示主题、机构和关键词共现汇总。实际覆盖2010—2025年，来源为第三方汇编，未逐项官方核验；不与国社科正式立项统计混合。

## 网页分析与教程的发布边界

项目索引只展示可核查的公开字段，区分立项、拟资助和结题记录。机器学习新增内容见[预测模型简明教程](https://naturedu.github.io/socialmedicine/prediction-models.html)，仅作方法解读，不上传课程包、模型文件或个体记录。

盖茨基金另按最新公开范围要求保留 1,455 个去重资助 ID 与公开用途、机构、承诺金额；详见[公开主题库](references/public-topics.md)。另有原表库供检索，两套口径不能累加。


## 标准化病人与实施研究

- [A10 模拟与标准化病人 SP / USP](standardized-patient-skill.md)：剧本、评分、一致性与机构层级分析。
- [F12 实施科学研究设计](implementation-science-skill.md)：CFIR、RE-AIM、Proctor、ERIC、hybrid与StaRI，含字段模板与教学代码。
