// 기획 원고 전용 검사. 외부 패키지나 게임 실행 환경을 쓰지 않는다.
import { readFileSync } from 'node:fs'
const source = readFileSync(new URL('./02-branches.md', import.meta.url), 'utf8')
const check = (ok, detail) => { if (!ok) throw Error(JSON.stringify(detail)) }
const groups = new Map(), seeds = new Map(), allRows = [], endings = []
let section = ''
for (const line of source.split(/\r?\n/)) {
  if (line.startsWith('## ')) section = line.slice(3)
  if (!line.startsWith('| ') || /^\| (조건|시점) \|/.test(line)) continue
  const cols = line.slice(2,-2).split(' | ')
  const [id, age, guard, body, buttons] = cols
  if (section.startsWith('출생')) {
    const values = age.split(' / ').map(v => v.split(' '))
    if (id !== '전생') check(values.reduce((s,[,n])=>s+Number(n),0)===100 && values.every(([,n])=>+n>0),line)
    seeds.set(id,values.map(([v])=>v))
    continue
  }
  check(cols.length===5 && body.length && guard.length && (age==='끝'||/^\d+$/.test(age)),line)
  const numbered = /^\d\d$/.test(id)
  const options = buttons.split('<br>').map(str=>{
    const m = str.match(/^(.+?) → (.+?) 〈([^〉]+)〉$/) || str.match(/^()()〈([^〉]+)〉$/)
    check(m && Boolean(m[1])===numbered,line)
    return {button:m[1],copy:m[2],value:m[3]}
  })
  check(numbered ? [2,3].includes(options.length)&&body!=='·' : options.length===1,line)
  for(const key of ['button','value']) check(new Set(options.map(o=>o[key])).size===options.length,line)
  const rules = guard==='*' ? [] : guard.split(' ').map(test=>{
    const m = test.match(/^([^!=]+)([!=])(.+)$/)
    check(m,line)
    const [,key,op,v]=m
    const domain = seeds.get(key) ?? groups.get(key)?.values
    const allowed=v.split(',')
    check(domain && key!==id && allowed.every(x=>domain.includes(x)||(x==='미정'&&age==='끝')),line)
    return {key, test:s=>allowed.includes(s[key])===(op==='=')}
  })
  const row={line,id,options,body,hit:false,match:s=>rules.every(r=>r.test(s))}
  if(!groups.has(id)){
    groups.set(id,{id,age:age==='끝'?Infinity:+age,rows:[],deps:new Set(),values:[],numbered})
    if(age==='끝') endings.push(id)
  }
  const g=groups.get(id)
  check(g.age===(age==='끝'?Infinity:+age) && [...groups.keys()].at(-1)===id,line)
  for(const r of rules) g.deps.add(r.key)
  g.rows.push(row)
  g.values.push(...options.map(o=>o.value))
  allRows.push(row)
}
const order=[...groups.values()]
const numbered=order.filter(g=>g.numbered)
check(numbered.length===60 && numbered.every((g,i)=>+g.id===i+1), '선택 순서')
check(order.every((g,i)=>!i||order[i-1].age<=g.age),'시간 역행')
check(order.every(g=>g.age===Infinity||g.age<=89),'수명 밖의 사건')
check(endings.join()==='시작,흔적,직업끝,친구끝,책끝,사랑끝,먼길,돌아옴,계승','결말 묶음')
const counts=[6,12,19,34,54,69,89].map(y=>numbered.filter(g=>g.age<=y).length)
check(counts.join()==='4,10,19,34,46,54,60',counts)
const ages=Array.from({length:67},(_,i)=>23+i)
let tested=0
// 관심 항목의 조상만 따라간다. 이후 조건에서 읽지 않는 값이 다르면 같은 상태로 합친다.
function project(targets,death=89){
  const needed=new Set(targets)
  for(const g of [...order].reverse()){
    if(needed.has(g.id) && (g.age<=death||g.age===Infinity)) for(const k of g.deps) needed.add(k)
  }
  const steps=[...[...seeds.keys()].filter(k=>needed.has(k)).map(id=>({id,deps:[],age:0})),
    ...order.filter(g=>needed.has(g.id))]
  check(steps.length===needed.size,[...needed])
  const last=new Map(targets.map(k=>[k,steps.length]))
  steps.forEach((g,i)=>{for(const k of g.deps) if(!targets.includes(k)) last.set(k,i)})
  let states=[{}]
  steps.forEach((g,i)=>{
    const future=steps.slice(0,i+1).map(h=>h.id).filter(k=>last.get(k)>i)
    const out=new Map()
    for(const s of states){
      let values=seeds.get(g.id)
      if(!values && g.age!==Infinity && g.age>death) values=['미정']
      if(!values){
        const valid=g.rows.filter(r=>r.match(s))
        check(valid.length===1,{id:g.id,death,s,matching:valid.map(r=>r.line)})
        const row=valid[0]
        row.hit=true
        if(targets.length===1&&g.id===targets[0]) tested++
        values=row.options.map(o=>o.value)
      }
      for(const v of values){
        const next={}
        for(const k of future) next[k]=k===g.id?v:s[k]
        out.set(JSON.stringify(next),next)
      }
    }
    states=[...out.values()]
  })
  return states
}
for(const g of order){
  if(g.age!==Infinity) project([g.id])
  else for(const d of ages) project([g.id],d)
}
check(allRows.every(r=>r.hit),allRows.filter(r=>!r.hit).map(r=>r.line))
const invariants=[]
function verify(title,keys,fn,dates=[89]){
  let n=0
  for(const death of dates){
    for(const state of project(keys.split(' '),death)){
      check(fn(state,death),{title,death,state})
      n++
    }
  }
  invariants.push([title,n])
}
verify('단추와 산책','05 07 11 15 20 21 기억',s=>{
  const dog=s['05']==='입양'
  return dog===['수선','새신'].includes(s['07']) && dog===['이름','약속'].includes(s['11'])
    && (dog||s['15']!=='여름') && dog===['수술','임종'].includes(s['20'])
    && dog===['목줄','나무'].includes(s['21']) && dog===(s.기억!=='표')
})
verify('첫사랑과 재회','14 15 19 25 45',s=>
  (s['14']==='서진')===['등교','공부'].includes(s['15']) &&
  (s['19']==='유지')===['동네','꿈'].includes(s['25']) &&
  (s['14']!=='서진'&&s['15']!=='서진')===['인사','지나침'].includes(s['45']))
verify('친구와 화해','06 10 36 50',s=>
  (s['06']==='친구')===['친구','절교'].includes(s['10']) &&
  (s['10']==='친구'||s['36']==='화해')===['점심','도시락'].includes(s['50']))
verify('가구','부모 12 47',s=>(s.부모==='이혼')===['엄마','아빠'].includes(s['12'])
  && (s.부모==='이혼')===['엄마','아빠'].includes(s['47']))
verify('수술비와 등록금','13 20 여윳돈 형편 27',s=>
  (s['13']==='저축'&&s['20']!=='수술')===(s.여윳돈==='남음') &&
  (s['27']!=='수업'||s.여윳돈==='남음'||s.형편==='여유'))
verify('입시와 급여','17 18 봉급 22 첫직장 아빠선물',s=>
  (s['17']==='응시'||['가게','취업'].includes(s['18'])) &&
  (s.봉급==='예정')===['재수','진학'].includes(s['18']) &&
  (s.봉급!=='예정'||s.첫직장===s['22']) && s.아빠선물===s['22'])
verify('직업과 제안','제안 28 직업 책끝',s=>
  s.직업===(s['28']==='잔류'?'사무':s.제안) && !(s.책끝===s.직업&&['그림','작가'].includes(s.직업)))
verify('혼인과 자녀','26 30 33 34 35 준비 가족 44',s=>{
  const m=s['26']==='결혼'||s['30']==='결혼'
  return !(s['26']==='결혼'&&s['30']==='결혼') && m===['곧','나중','둘'].includes(s['33'])
    && m===['혼인','이혼'].includes(s['35'])
    && (s['33']==='곧')===['자장가','이야기'].includes(s['34'])
    && (s.준비==='준비')===(s['33']==='나중'&&s['35']==='혼인')
    && s.가족===(s['33']==='곧'?'일찍':s.준비==='준비'?'늦게':'없음')
    && ['혼인','연인'].includes(s['35'])===['둘','상대'].includes(s['44'])
})
verify('나이와 생일','가족 생일 문틀 40 41 책 응답',s=>{
  const child=s.가족!=='없음'
  return (s.가족==='일찍'?(s.생일==='아홉'&&s.문틀==='열넷'):
    s.가족==='늦게'?(s.생일==='여섯'&&s.문틀==='열하나'):(s.생일==='모임'&&s.문틀==='책'))
    && child===(s.책==='아이') && child===['초','반죽','편지'].includes(s.응답)
    && (s['40']==='참석')===(s.응답==='초') && (s['41']==='반죽')===(s.응답==='반죽')
    && (s['41']==='편지')===(s.응답==='편지') && (s.책==='기증')===(s.응답==='독자')
})
verify('여행 경계','53 54 먼길',(s,d)=>s.먼길===(d<67?'빈칸':s['53']==='지금'?'출발':d===67?'미완':s['54']),ages)
verify('전생 전달','성별 33 35 응답 계승',(s,d)=>{
  const born=(s['33']==='곧'&&d>=34)||(s['33']==='나중'&&d>=37&&s['35']==='혼인')
  return s.계승===(!born||s.성별!=='딸'?'없음':d<76?'눈매':s.응답)
},ages)
verify('직업 회상 경계','봉급 22 직업끝',(s,d)=>d>=28||s.직업끝===(s.봉급==='예정'?'계획':s['22']),ages)

// 본문 경로의 표본. 따로 지정하지 않은 행동은 해당 행 첫 버튼이다.
const cases=[
  ['A',82,'14=친구','15=여름 26=결혼 가족=일찍 응답=초 계승=초'],
  ['B',82,'05=버스 14=친구 15=숨김 19=걷기 25=동료 33=작업대','07=지도 책=소장 응답=지도 계승=없음'],
  ['C',76,'26=연인 33=나중 40=지각','30=결혼 준비=준비 가족=늦게 생일=여섯 문틀=열하나 응답=반죽 계승=반죽'],
  ['D',89,'33=나중 35=이혼','약속=취소 가족=없음 44=윤 응답=기록 계승=없음'],
  ['E',67,'53=연기','54=미정 먼길=미완 계승=눈매'],
  ['F',23,'18=진학','봉급=예정 첫직장=미정 직업끝=계획 계승=없음'],
  ['G',88,'35=이혼 40=지각 41=편지','약속=공동 응답=편지 계승=편지'],
  ['H',79,'19=이별 25=동료 40=회식','책=기증 응답=독자 계승=없음'],
  ['I',34,'성별=아들 20=임종','34=자장가 가족=미정 계승=없음'],
  ['J',72,'16=작가 28=잔류 37=이야기책 53=연기 54=근교','책끝=작가 먼길=근교 계승=눈매'],
  ['K',36,'33=나중','준비=준비 가족=미정 계승=없음'],
  ['L',81,'10=절교 28=잔류','36=화해 친구끝=오이 책끝=그림 계승=초']
]
const parse=t=>Object.fromEntries(t.split(' ').map(k=>k.split('=')))
const timelines=[]
for(const [tag,d,forced,expected] of cases){
  const set=parse(forced)
  const s=Object.fromEntries([...seeds].map(([k,v])=>[k,set[k]??v[0]]))
  let n=0
  for(const g of order){
    if(g.age!==Infinity && g.age>d){s[g.id]='미정';continue}
    const rows=g.rows.filter(r=>r.match(s))
    check(rows.length===1,[tag,g.id])
    const opts=rows[0].options
    const selected=set[g.id]?opts.find(o=>o.value===set[g.id]):opts[0]
    check(selected,[tag,g.id,set])
    s[g.id]=selected.value
    n+=Number(g.numbered)
  }
  for(const [k,v] of Object.entries({...set,...parse(expected)}))check(s[k]===v,[tag,k,s[k],v])
  timelines.push([tag,d,n,s.계승])
}
check(new Set(timelines.map(t=>t[3])).size===5,'전생 표본')
const balances=[[23,33,5],[34,49,10],[50,64,15],[65,75,20],[76,81,20],[82,89,30]]
const choices=d=>numbered.filter(g=>g.age<=d).length
const stats=balances.map(([lo,hi,w])=>{
  const mean=ages.filter(y=>y>=lo&&y<=hi).reduce((sum,d)=>sum+choices(d),0)/(hi-lo+1)
  return [lo,hi,choices(lo),choices(hi),mean*w/100]
})
const mean=stats.reduce((sum,x)=>sum+x[4],0)
console.log(JSON.stringify({groups:groups.size,rows:allRows.length,scenes:allRows.filter(r=>/^\d\d$/.test(r.id)).length,options:allRows.filter(r=>/^\d\d$/.test(r.id)).reduce((n,r)=>n+r.options.length,0),endRows:allRows.filter(r=>endings.includes(r.id)).length,tested,invariants,timelines,stats,mean}))
