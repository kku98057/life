'use strict'
const chapters = story.chapters.filter(c=>c.age!==null)
const finale = story.chapters.filter(c=>c.age===null)
function pick(items) {
  let n=Math.random()*items.reduce((a,b)=>a+b[1],0)
  for (const [v,w] of items) if((n-=w)<0) return v
  return items.at(-1)[0]
}
const firstNames=['하늘','선우','우주','은호','정민','지우','도윤','한결','민재','온유','지안','수현','태오','지호','건우','시우','새봄','도하','가람','해솔','유빈','준서','한빛','연우']
function randomName(previous){
  const candidates=firstNames.filter(name=>name!==previous.trim())
  return candidates[Math.floor(Math.random()*candidates.length)]
}
function birth(books,name='',주인공='남성') {
  const last=books.at(-1)
  const seed={주인공}
  for (const [k,items] of Object.entries(story.seeds)){
    if(k==='전생') seed[k]=last?.legacy||'없음'
    else if(k==='계절') seed[k]=pick(items.filter(([v])=>!books.slice(-2).some(b=>b.season===v)))
    else seed[k]=pick(items)
  }
  const ranges=!last || last.age<50 ? [[[76,81],40],[[82,89],60]]:
    [[[23,33],5],[[34,49],10],[[50,64],15],[[65,75],20],[[76,81],20],[[82,89],30]]
  const [lo,hi]=pick(ranges)
  const odd=books.length%2===0
  return {name:name.trim(),seed,death:lo+Math.floor(Math.random()*(1+hi-lo)),at:0,answers:{},
    mother:seed.전생==='없음'?(odd?'지영':'혜진'):last.child,
    child:seed.성별==='딸'?(odd?'소담':'은유'):'준'}
}
function match(ch,s) {
  const rows=ch.rows.filter(r=>r.rules.every(([k,op,values])=>values.includes(s[k])===(op==='=')))
  if(rows.length!==1)throw Error(ch.id+' 분기 확인 필요')
  return rows[0]
}
// 읽고 있는 장면까지 재생한다. 선택을 마친 뒤 다음 입력 전까지는 결과를 보여 준다.
function current(run) {
  const s={...run.seed}
  for(let i=0;i<chapters.length;i++){
    const ch=chapters[i]
    if(ch.age>run.death) break
    const {id,age}=ch
    const row=match(ch,s)
    const isChoice=!!row.options[0].label
    const option=isChoice?row.options.find(o=>o.value===run.answers[id]):row.options[0]
    if(option) s[id]=option.value
    if(i<run.at&&isChoice&&!option) throw Error('선택 누락')
    if(i>=run.at && row.body!=='·'){
      return {id,age,i,s,body:option?.result||row.body,answered:isChoice&&!!option,
        options:option?[]:row.options}
    }
  }
  return {s,end:true}
}
function remember(run,number) {
  const {s,end}=current(run)
  if(!end) throw Error('아직 진행 중입니다')
  const life=ledger(run,s,run.death,chapters.length)
  for(const ch of chapters) s[ch.id]??='미정'
  const lines={}
  for(const ch of finale){
    const row=match(ch,s)
    s[ch.id]=row.options[0].value
    if(row.body!=='·') lines[ch.id]=row.body
  }
  const early=s['34']==='자장가'||s['34']==='이야기'
  const child=early||s.가족==='늦게'?run.child:null
  const loves=Number(s['14']==='서진')+Number(['여름','서진'].includes(s['15']))+Number(s['25']==='하진')+Number(s['44']==='윤')
  const breaks=Number(s['19']==='이별')+Number(['결별','이혼'].includes(s['35']))
  const art= s['60']==='어린날'?(s['04']==='그림'?'sketch':'tape'):s['60']==='책'?'cover':
    s['46']==='사진'?'hill':s['46']==='글'?'letter':s['21']==='목줄'?'collar':s['21']==='나무'?'empty-bench':'ticket'
  const friendsFirst=s['60']==='어린날'||(run.death<76&&['점심','도시락'].includes(s['50']))
  const order=['시작','흔적','돌아옴','먼길',...(friendsFirst?['친구끝','책끝']:['책끝','친구끝']),'사랑끝','직업끝']
  const ages={시작:3,흔적:21,직업끝:run.death>=28?28:s.봉급==='예정'&&run.death>=24?24:22,
    친구끝:run.death>=61?61:37,책끝:s.책끝==='독자'?72:39,
    사랑끝:({졸업:19,서명:26,식탁:30,계획:33,윤:50,빵집:52})[s.사랑끝]||35,
    먼길:s['53']==='지금'||run.death===67?67:68,돌아옴:76}
  const pictures={시작:'first',흔적:s['21']==='목줄'?'collar':s['21']==='나무'?'empty-bench':'ticket',
    직업끝:s.직업끝==='지갑'?'wallet':workplaceArt(s.직업),친구끝:'meal',책끝:s.책==='기증'?'shelf':'cover',
    사랑끝:s.사랑끝==='졸업'?'school':'table',먼길:s.먼길==='미완'?'letter':'river',돌아옴:picture('응답',s)}
  const all=order.filter(k=>lines[k]).map((k,i)=>({text:lines[k],age:ages[k],art:portrait(pictures[k],s),show:i<5})).sort((a,b)=>a.age-b.age)
  return {number,life,주인공:s.주인공,notes:run.notes,name:run.name||'',dream:run.dream,sketch:run.sketch,letter:run.letter,season:s.계절,age:run.death,art:portrait(art,s),child,loves,breaks,all,legacy:s.계승}
}
