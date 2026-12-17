"""思娴卫管助手 1.10 离线检索。输入多个词时用空格分隔。"""
from pathlib import Path
import argparse,json,re,unicodedata
root=Path(__file__).resolve().parents[1]
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKC',str(s)).casefold() if c.isalnum())
def find(q,d):
    terms=[norm(w) for w in q.split() if norm(w)]
    def score(c):
        names=[norm(x) for x in [c['id'],c['title'],*c['aliases']]]
        if norm(q)==names[0]:return 10
        if norm(q) in names:return 9 if c['id'].startswith('m') else 8
        if any(norm(q) in s for s in names):return 6
        corpus=norm(' '.join([*names,c['question'],c['answer'],c['data'],c['check'],*c['steps']]))
        if terms and all(word in corpus for word in terms):return 3
        return 1 if any(name in norm(q) for name in names[1:] if len(name)>=3) else 0
    pairs=[(score(c),c) for c in d['cards']]
    return [c for s,c in sorted(pairs,key=lambda pair:-pair[0]) if s]
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('query',nargs='*')
    parser.add_argument('--papers',action='store_true')
    parser.add_argument('--table',choices=['annual','institutions','terms','cooccurrence','institution_terms'])
    parser.add_argument('--limit',type=int,default=5)
    scope=parser.add_mutually_exclusive_group()
    scope.add_argument('--awards',action='store_true',help='按题名、研究方向、基金号、批次或证据类型查博士后资料')
    scope.add_argument('--fields',action='store_true',help='按研究问题、资料、方法名或学习卡编号查社医卫管方向')
    for key in ['people','schools','events','topics','degrees']:
        parser.add_argument('--'+key,action='store_true')
    args=parser.parse_args()
    file=root/'assets/data/learning-110.json'
    if not file.is_file():file=root.parent/'data/learning-110.json'
    if not file.is_file():file=Path(__file__).with_name('learning.json')
    d=json.loads(file.read_text(encoding='utf-8-sig'))
    q=' '.join(args.query).strip()
    limit=max(1,min(200,args.limit))
    words=[norm(w) for w in q.split() if norm(w)]
    def matching(s):return all(word in norm(s) for word in words)
    if args.awards or args.fields:
        cards={c['id']:c for c in d['cards']}
        def lessons(x):
            return x.get('ids') or [c['id'] for c in x.get('lessons',[])]
        def accepts(x):
            keys=('name','question','materials','steps','warning','ask') if args.fields else (
                'title','paper','subject','name','school','date','kind','grant','evidence','source','study')
            values=[norm(x[k]) for k in keys if x.get(k)]
            ids=lessons(x)
            for i in ids:
                card=cards.get(i,{})
                values.extend(norm(s) for s in [i,card.get('title',''),*card.get('aliases',[])])
            for w in words:
                batch=re.fullmatch(r'第?(\d{2})批?',w) if args.awards else None
                if batch:
                    if str(x.get('batch',''))!=batch[1]:return False
                elif re.fullmatch(r'[a-z]+\d{1,3}',w):
                    if w not in map(norm,ids) and w not in values:return False
                elif not any(w in v for v in values):return False
            return True
        pool=d['fields' if args.fields else 'awards']
        hits=[x for x in pool if accepts(x)]
        if args.fields:
            hits.sort(key=lambda x:0 if norm(q) in norm(x['name']) else 1)
            print(f"社医卫管研究方向共 {len(pool)} 个，匹配 {len(hits)} 个。")
        else:
            n=sum(x['kind']=='项目题名' for x in hits)
            print(f"社医卫管博士后资料共 {len(pool)} 条，匹配 {len(hits)} 条，其中项目题名 {n} 条、关联论文 {len(hits)-n} 篇。")
            print('关联论文按基金号核对，论文题名不能替代立项题名。未核实的姓名、单位、批次和金额不推断。')
        if not hits:print('未找到匹配资料，可缩短检索词或改用学习卡编号。')
        for j,x in enumerate(hits[:limit],1):
            if args.fields:
                print(f"\n{j}. {x['name']}",x['question'],sep='\n')
                for label,k in [('可用资料','materials'),('分析步骤','steps'),('核查重点','warning'),('继续追问','ask')]:
                    print(label,x[k])
            else:
                title=x.get('title') or re.sub(r'^关联成果[｜|]','',x.get('paper',''))
                print(f"\n{j}. {x['kind']} · {title}")
                print(x['subject'],x['evidence'],x.get('date',''),sep=' · ')
                attrs=[x.get('name'),x.get('school')]
                attrs=[s for s in attrs if s and s not in ('未核实','以论文原文为准')]
                if x.get('batch'):attrs.append('第'+str(x['batch'])+'批')
                if x.get('grant'):attrs.append(x['grant'])
                if x.get('money') is not None:attrs.append(str(x['money'])+' 万元')
                if attrs:print(' · '.join(attrs))
                print('研究提示',x['study'])
                print(x['source'],x['url'],sep='\n')
                if x.get('doc'):print('资助名单',x['doc'])
            print('相关学习卡','、'.join(i+' '+cards.get(i,{}).get('title','') for i in lessons(x)))
        if len(hits)>limit:print(f'当前展示前 {limit} 条。可加 --limit {min(200,len(hits))} 查看更多。')
        return
    if args.degrees:
        hits=[x for x in d['degrees'] if matching([x[k] for k in ['title','author','school','advisor','year','major']])]
        print('原专业博士题录',len(d['degrees']),'匹配',len(hits),'其中已列导师',sum(bool(x['advisor']) for x in hits))
        for x in hits[:limit]:
            print(x['title'],x['author'],x['school'],x['year'] or '年度待核',x['kind'],'导师 '+(x['advisor'] or '资料未列'),x['url'],x.get('extraUrl') or '',sep='\n')
        return
    if args.people or args.schools or args.events or args.topics:
        n=d['network']
        rows=sum(d['topics'],[]) if args.topics else n['people' if args.people else 'units' if args.schools else 'meets']
        if args.people and not words:print(*n['notes'],sep='\n')
        if args.topics: print("2026 年选编。请先复核发布机关的原文和后续修订。")
        else: print(n['limits'])
        hits=[x for x in rows if matching([v for k,v in x.items() if k not in ['refs','id']])]
        hits.sort(key=lambda x:0 if norm(q) in [norm(i) for i in [x.get('name',x.get('title')),*x.get('aliases',[])]] else 1)
        print('匹配',len(hits),'条')
        for x in hits[:limit]:
            if args.topics:
                print(x['title'],x['label'],x['summary'],sep='\n')
                for b in x['blocks']:print(b['heading'],b['text'])
                print('相关学习卡',' '.join(x['ids']))
            else:
                print(x['name'],x['kind'],x['line'],'、'.join(x['topics']),x['bio'],*x['events'],sep='\n')
            for r in x['refs']:print(r['name'],r['url'])
        return
    if args.table:
        print('社医数据库05 · Du, Sixian（2026）· CC BY 4.0 · https://doi.org/10.5281/zenodo.25190260')
        print({'annual':'学位年度 / 篇数','institutions':'机构分组 / 篇数','terms':'题名词 / 类别 / 总篇数 / 2003–2016（595）/ 2017–2025（274）','cooccurrence':'题名词一 / 题名词二 / 篇数','institution_terms':'机构 / 题名词 / 篇数'}[args.table])
        print('全库 870 条，其中 869 条有学位年度。未列项与未披露分期不可记零。')
        rows=[r for r in d['tables'][args.table] if matching(r)]
        for r in rows[:limit]:print(' / '.join('未披露' if x is None else str(x) for x in r))
        if not rows:print('公开表未列出该组合。')
        return
    cards=find(q,d) if q else d['cards']
    if args.papers:
        ids={c['id']:c for c in d['cards']}
        hits=[r for r in d['papers']+d['literature'] if matching([r,*[ids[i]['title'] for i in r.get('ids',[])]])]
        for p in hits[:limit]:print(p.get('kind','论文导读'),p['title'],p['journal'],p['year'],p.get('caseText',''),p['url'],sep='\n')
        if not hits:print('无命中，可换成方法编号或题名词。')
        return
    if not cards:print('未找到学习卡，可缩短检索词。')
    for c in cards[:limit]:
        print(c['id'],c['title'])
        for field in ['question','answer','data']:print(c[field])
        for i,s in enumerate(c['steps'],1):print(i,s)
        print(c['check'],c['deliverable'])
        for r in c['refs']:print(r['name'],r['url'])
        for p in c.get('papers',[]):print('论文',p['title'],p['caseText'],p['url'])
        print('相关卡片',' '.join(c['related']),'\n')
if __name__=='__main__':main()
