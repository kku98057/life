import fs from 'node:fs'
import assert from 'node:assert/strict'
const load=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8')
const api=Function(['story.js','art.js','life.js','living.js'].map(load).join('\n')+'\nreturn {birth,randomName,current,match,remember,artTitles,picture,chapters,finale,tracks,ledger,budget,salary}')()
const {birth,randomName,current,match,remember,artTitles,picture,chapters,finale,tracks,ledger,budget,salary}=api
let seed=9
Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
let books=[],rows=new Set(),hits=new Set(),arts=new Set(),ages=new Set()
function checkArt(id,s){
  const male=picture(id,s)
  const female=picture(id,{...s,주인공:'여성'})
  assert.equal(female,artTitles['woman-'+male]?'woman-'+male:male)
  arts.add(male)
  arts.add(female)
  return male
}
const picks=new Set(),jobs=new Set()
for(let n=0;n<2400;n++){
  const before=seed
  const run=birth(books,'  나무  ')
  seed=before
  const female=birth(books,'  나무  ','여성')
  assert.deepEqual(female,{...run,seed:{...run.seed,주인공:'여성'}})
  if(!n)Object.assign(run,{dream:'꿈',letter:'편지',sketch:'그림',notes:[3,1,4]})
  if(!n||books.at(-1).age<50)assert(run.death>=76)
  assert.equal(run.seed.전생,books.at(-1)?.legacy||'없음')
  assert(!books.slice(-2).some(b=>b.season===run.seed.계절))
  if(n<67)run.death=23+n
  ages.add(run.death)
  const s={...run.seed}
  for(const c of chapters){
    if(c.age>run.death){s[c.id]='미정';continue}
    if(['15','27','32','38','46'].includes(c.id)){
      const l=ledger(run,s,c.age,chapters.indexOf(c))
      assert(l.prompt)
      const unlocked=l.prompt.options.filter(o=>!o.need)
      assert(unlocked.length>=(c.id==='38'?1:2))
      const choice=unlocked[Math.floor(n/7)%unlocked.length]
      run.answers[l.prompt.id]=choice.value
      picks.add(choice.value)
      const updated=ledger(run,s,c.age,chapters.indexOf(c))
      assert(!updated.prompt)
      assert(updated.cash>=0||!['보증금','연수','매입'].includes(choice.value))
    }
    const r=match(c,s)
    assert.equal(match(c,{...s,주인공:'여성'}),r)
    rows.add(r)
    const o=r.options[Math.floor(Math.random()*r.options.length)]
    if(o.label){
      run.answers[c.id]=o.value
      hits.add(o)
      checkArt(c.id,s)
    }
    s[c.id]=o.value
    if(r.body!=='·'){
      const art=checkArt(c.id,s)
      assert(artTitles[art],art)
      if(s['05']==='버스')assert(!['collar','friends','empty-bench','last-walk','pages'].includes(art),art)
      if(s.성별==='딸')assert(!art.startsWith('boy-'))
    }
  }
  run.at=chapters.length
  const b=remember(run,n+1)
  const other=remember({...run,seed:female.seed},n+1)
  const variant=id=>artTitles['woman-'+id]?'woman-'+id:id
  assert.deepEqual(other,{...b,주인공:'여성',art:variant(b.art),all:b.all.map(l=>({...l,art:variant(l.art)}))})
  const l=b.life
  if(l.job)jobs.add(l.job)
  assert.equal(l.age,run.death)
  assert.equal(l.cash,l.history.reduce((sum,e)=>sum+e.amount,0))
  assert.equal(l.history.filter(e=>e.title==='첫 월급').length,Number(s.봉급==='보관'||l.age>=24))
  assert.equal(!!l.retired,l.age>=65)
  assert.equal(l.years,Math.max(0,Math.min(65,l.age)-(s.봉급==='보관'?19:24)))
  if(l.owned)assert(l.rent===0&&l.deposit===0)
  if(run.answers.주거==='관리'&&!l.owned)assert.equal(l.rent,l.age>=32?65:55)
  if(run.answers.후반==='단축'&&s['51']==='계속')assert.equal(l.hours,.8)
  if(s['20']==='수술')assert.equal(l.jar,0)
  if(n<80)assert.deepEqual(l,ledger(run,current(run).s,run.death,chapters.length))
  assert(Number.isInteger(budget(l).net))
  assert(Object.values(l.skills).every(n=>n>=0&&n<=100))
  assert.equal(b.name,'나무')
  for(const field of ['dream','letter','sketch','notes'])assert.deepEqual(b[field],run[field])
  for(const c of finale)rows.add(match(c,s))
  assert.equal(Boolean(b.child),s['34']==='자장가'||s['34']==='이야기'||s.가족==='늦게')
  assert.equal(b.legacy!=='없음',!!b.child&&s.성별==='딸')
  assert(b.all.filter(l=>l.show).length>=3&&b.all.filter(l=>l.show).length<=5)
  assert(b.all.every(l=>l.age<=b.age&&artTitles[l.art]))
  assert(b.breaks<=b.loves&&b.loves-b.breaks<=1)
  books.push(b)
}
for(const k of Object.keys(artTitles))assert(fs.existsSync(new URL('./assets/art/'+k+'.png',import.meta.url)))
for(const k of Object.keys(tracks))assert(fs.existsSync(new URL('./assets/audio/'+k+'.wav',import.meta.url)))
console.log({runs:books.length,ages:ages.size,seen:rows.size,choices:hits.size,pictures:arts.size,unused:Object.keys(artTitles).filter(k=>!arts.has(k))})
console.log('생활 선택',picks.size,'직종',jobs.size)
assert.equal(jobs.size,7)
assert.equal(picks.size,15)
assert.equal(arts.size,Object.keys(artTitles).length)
assert.equal(rows.size,289)
assert.equal(hits.size,253)
let previous=''
for(let i=0;i<100;i++){
  const name=randomName(previous)
  assert(name.trim()&&name!==previous)
  previous=name
}
