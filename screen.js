'use strict'
const $=s=>document.querySelector(s)
const main=$('#main'),back=$('#back'),sound=$('#sound'),notice=$('#notice')
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const arrow=icon('M3 12h17m-6-6 6 6-6 6')
const star='<div class="star">'+icon('M12 0C13 9 15 11 24 12 15 13 13 15 12 24 11 15 9 13 0 12 9 11 11 9 12 0')+'</div>'
const escaped=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const imagePath=id=>window.portable?.images[id]||'assets/art/'+id+'.png'
const imageTag=(id,lazy=false)=>'<img '+(lazy?'loading="lazy" ':'')+'src="'+imagePath(id)+'" width="744" height="496" style="height:auto" alt="'+escaped(artTitles[id])+'">'
const key='life.book.v1'
let state={books:[],run:null,final:null,muted:false},blocked=false,mode='home'
function warn(text,retry=true){
  notice.hidden=false
  notice.querySelector('span').textContent=text
  $('#retry').hidden=!retry
}
try {
  const raw=localStorage.getItem(key)
  if(raw){
    const saved=JSON.parse(raw)
    if(!Array.isArray(saved.books)||saved.books.some(b=>!Array.isArray(b.all)||!artTitles[b.art]||!Number.isInteger(b.number)||!Number.isInteger(b.age)||!Number.isInteger(b.breaks)||!Number.isInteger(b.loves)||b.all.some(l=>!artTitles[l.art]||!Number.isInteger(l.age))))throw Error()
    if(saved.final!==null&&(!saved.books.length||!Number.isInteger(saved.final)))throw Error()
    if(saved.run){
      if(!Number.isInteger(saved.run.death)||!Number.isInteger(saved.run.at)||!saved.run.answers)throw Error()
      current(saved.run)
    }
    state=saved
  }
} catch(e) { blocked=true; warn('저장 기록을 읽을 수 없어 원본을 보존합니다. 이번에는 임시로 진행합니다.',false) }
function save(){
  if(blocked)return
  try {localStorage.setItem(key,JSON.stringify(state));notice.hidden=true}
  catch(e){warn('기록을 저장하지 못했습니다. 창을 닫기 전에 다시 시도해 주세요.')}
}
$('#retry').onclick=save
const piano=new Audio(),foley=new Audio(),listen=new Audio()
const src=n=>window.portable?.audio[n]||'assets/audio/'+n+'.wav'
function play(a,name,gain,loop=false){
  if(state.muted)return
  a.dataset.track=name;a.src=src(name);a.loop=loop;a.volume=gain
  a.play().catch(()=>{})
}
function silence(){stopChimes();for(const a of [piano,foley,listen])a.pause()}
function theme(){
  const reprise=mode==='ending'||mode==='book'||(mode==='life' && (current(state.run).age>=76||(state.run.seed.전생!=='없음'&&current(state.run).age===4)))
  const file=reprise?'the-same-words':'a-place-for-two'
  if(piano.paused||piano.dataset.track!==file)play(piano,file,.44,true)
}
function volume(){
  sound.classList.toggle('muted',state.muted)
  sound.setAttribute('aria-label',state.muted?'소리 켜기':'소리 끄기')
  sound.querySelector('span').textContent=state.muted?'소리 꺼짐':'소리 켜짐'
}
sound.onclick=()=>{
  state.muted=!state.muted;volume();save()
  if(state.muted){silence();if($('#audition'))$('#audition').textContent='재생'}
  else if(mode!=='gallery')theme()
}
let resume=[]
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resume=[piano,foley,listen].filter(a=>!a.paused);silence()}
  else if(!state.muted)resume.forEach(a=>a.play().catch(()=>{}))
})
let locked=0
function turn(callback){
  if(performance.now()<locked)return
  locked=performance.now()+230
  callback()
}
function display(page,html){
  stopReading()
  $('#pace').hidden=page!=='life'
  mode=page
  back.hidden=page==='home';$('#brand').hidden=!back.hidden
  main.className=page
  main.innerHTML=html
  main.querySelectorAll('img').forEach(im=>im.onerror=()=>{im.alt='그림을 불러올 수 없습니다. '+im.alt})
  main.tabIndex=-1
  main.focus({preventScroll:true})
  window.scrollTo(0,0)
}
function spread(page,art,content,buttons){
  display(page,'<div class="spread"><figure class="print">'+imageTag(art)+'</figure><section class="text">'+content+'<div class="actions"></div></section></div>')
  buttons.forEach(([label,action,primary])=>{
    const b=document.createElement('button')
    b.className='act'+(primary?' primary':'')
    b.innerHTML='<span>'+escaped(label)+'</span>'+arrow
    b.onclick=()=>turn(action)
    $('.actions').append(b)
  })
}
function home(){
  silence()
  const again=state.run||state.final!==null
  const actions=again
    ?[['처음부터 하기',()=>naming()],['이어 하기',start,true]]
    :[[state.books.length?'다시 태어나기':'태어나기',start,true]]
  spread('home',portrait('stop',state.run?.seed||state.books.at(-1)),star+'<h1>이번 생은<br>어땠나요?</h1>',actions)
  if(state.run?.name){
    const now=current(state.run)
    $('h1').insertAdjacentHTML('afterend','<p class="detail">'+escaped(state.run.name)+' · '+(now.age?now.age+'살':'태어난 날')+'</p>')
  }
  $('.text').insertAdjacentHTML('beforeend','<div class="tools"><button id="shelf">'+icon('M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14')+'지난 생의 서재</button><button id="gallery">'+icon('M3 4h18v16H3zM3 16l6-6 4 4 2-2 6 6M16 8h1')+'그림과 음악</button></div>')
  $('#shelf').onclick=shelf
  $('#gallery').onclick=()=>gallery(0)
}
back.onclick=home
function start(){
  if(state.final!==null)return ending()
  if(!state.run?.name||!state.run.seed.주인공)return naming(state.run)
  scene()
}
function scene(){
  const run=state.run
  const now=current(run)
  const {s,end,i,age,answered}=now
  if(end){
    state.books.push(remember(run,state.books.length+1))
    state.run=null;state.final=0;save()
    return ending()
  }
  const life=ledger(run,s,age,i)
  const {id,body,options}=life.prompt||now
  const art=life.prompt?.art||picture(id,s)
  let tag=age?age+'살':'태어난 날'
  if(id==='인연')tag+='　·　엄마 '+run.mother
  if((id==='34'&&s['33']==='곧')||(id==='가족'&&s.가족==='늦게')||(['생일','응답'].includes(id)&&s.가족!=='없음'))tag+='　·　'+s.성별+' '+run.child
  if(['25','26','30','35','53'].includes(id)){
    const partner=s['44']==='윤'?'윤':s['25']==='하진'?'하진':s['19']==='유지'?(s['15']==='여름'?'여름':'서진'):''
    if(partner && !(id==='53'&&['사진','혼자'].includes(s['44'])) && (s['44']==='윤'||!['결별','이혼'].includes(s['35'])))tag+='　·　'+partner
  }
  tag=run.name+'　·　'+tag
  const advance=()=>{run.at=i+1;save();scene()}
  const buttons=options.length?options.map(o=>[o.label,()=>{
    run.answers[id]=o.value;save();scene()
  }]):[['계속',advance,true]]
  spread('life',art,'<div class="eyebrow">'+escaped(tag)+'</div><p class="narrative">'+escaped(body)+'</p>',buttons)
  bindLife(life,id,options,s)
  syncPace()
  if(options.length) bindMoment(id,s,run)
  else readAtOwnPace(body,advance)
  if(id==='52'&&options.length)replay(run,$('.actions'))
  theme()
  foley.pause()
  const baseArt=art.replace(/^woman-/,'')
  const cue=({'stop':'rain','empty-bench':'rain',bus:'bus',collar:'key',alley:'key',rebirth:'breath',return:'breath','boy-return':'breath',pages:'page',shelf:'page',cover:'page'})[baseArt]
  if(cue&&(!answered||['bus','collar','pages'].includes(baseArt)))play(foley,cue,.33)
}
function stats(book){
  return '<p class="detail">교제 '+book.loves+'번　·　이별 '+book.breaks+'번　·　자녀 '+(book.child?1:0)+'명</p>'
}
function ending(){
  const b=state.books.at(-1),n=state.final
  const pages=b.all.filter(line=>line.show)
  const line=pages[n-1]
  const done=n>pages.length
  const heading=(b.name?escaped(b.name)+'　·　':'')+(done?'한 권의 생':line?line.age+'살의 기억':'마지막 페이지')
  const body=done?'<h2>이번 생은 어땠나요?</h2>'+stats(b):'<p class="narrative">'+(line?escaped(line.text):b.age+'살에 생을 마쳤습니다.')+'</p>'
  const next=()=>{state.final++;save();ending()}
  const close=()=>{state.final=null;save();home()}
  spread('ending',line?.art||(done?b.art:'river'),'<div class="eyebrow">'+heading+'</div>'+body,
    done?[['다시 태어나기',()=>naming(),true],['이대로 잠들기',close]]:
    [[n===0?'지나온 날들':n===pages.length?'책 덮기':'계속',next,true]])
  if(done&&b.life)bindLife(b.life)
  theme()
  if(n>0)play(foley,'page',.24)
}
function shelf(){
  display('shelf','<section class="collection"><h2>지난 생의 서재</h2>'+(state.books.length?'<div class="cards"></div>':imageTag('shelf')+'<p class="narrative">한 생을 마치면 이곳에 책 한 권이 남습니다.</p>')+'</section>')
  ;[...state.books].reverse().forEach(b=>{
    const btn=document.createElement('button')
    btn.innerHTML=imageTag(b.art,true)+'<strong>제 '+b.number+'권'+(b.name?' · '+escaped(b.name):'')+'</strong><span>'+b.age+'살에 마친 생</span>'
    btn.onclick=()=>{
      display('book','<article class="entry"><h2>제 '+b.number+'권 · '+(b.name?escaped(b.name)+'의 생':b.age+'살에 마친 생')+'</h2>'+imageTag(b.art)+
        (b.name?'<p>'+b.age+'살에 생을 마쳤습니다.</p>':'')+stats(b)+keepsakes(b)+
        b.all.map(l=>'<p><small>'+l.age+'살</small>'+escaped(l.text)+'</p>').join('')+
        '<button id="library" class="act">서재로 돌아가기'+arrow+'</button></article>')
      if(b.life)bindLife(b.life)
      replay(b,$('#library'))
      $('#library').onclick=()=>{silence();shelf()};theme()
    }
    $('.cards').append(btn)
  })
}
let position=0,track='a-place-for-two'
const pictures=Object.keys(artTitles)
function gallery(idx){
  if(mode!=='gallery')silence()
  position=(idx+pictures.length)%pictures.length
  const k=pictures[position]
  spread('gallery',k,'<div class="eyebrow">그림과 음악</div><h2>'+artTitles[k]+'</h2>'+
    '<div class="controls"><button id="prev" aria-label="이전 그림">'+icon('M21 12H4m6-6-6 6 6 6')+'</button><span class="count">'+(position+1)+' / '+pictures.length+'</span><button id="next" aria-label="다음 그림">'+arrow+'</button></div>'+
    '<div class="albumline"><select id="track" aria-label="음악과 효과음">'+Object.entries(tracks).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><button id="audition"></button></div>',[])
  $('#prev').onclick=()=>gallery(position-1);$('#next').onclick=()=>gallery(position+1)
  const figure=main.querySelector('figure')
  let from=null
  figure.addEventListener('touchstart',e=>{from=e.touches.length===1?e.touches[0]:null},{passive:true})
  figure.addEventListener('touchend',e=>{
    if(!from||e.touches.length)return
    const dx=e.changedTouches[0].clientX-from.clientX,dy=e.changedTouches[0].clientY-from.clientY
    from=null
    if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.6)gallery(position-Math.sign(dx))
  },{passive:true})
  const b=$('#audition')
  $('#track').value=track
  const update=()=>{b.textContent=listen.paused?'재생':'정지'}
  update();listen.onended=update
  $('#track').onchange=e=>{track=e.target.value;listen.pause();update()}
  b.onclick=()=>{
    if(!listen.paused)listen.pause()
    else{state.muted=false;volume();save();play(listen,track,.67)}
    update()
  }
}
document.addEventListener('keydown',e=>{
  if(e.isComposing||$('#ledger[open]'))return
  if(e.key==='Escape'&&mode!=='home')home()
  if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return
  if(e.repeat&&['Enter',' '].includes(e.key))e.preventDefault()
  if(mode==='gallery'&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(e.key))gallery(position+(e.key==='ArrowLeft'?-1:1))
})
$('#pace').onclick=()=>{state.auto=state.auto===false;save();syncPace()}
volume();home()
