'use strict'
// 이름을 확정할 때만 새 생을 뽑는다. 이전 버전에서 저장한 생은 진행 상태를 그대로 둔다.
function naming(resumeRun=null){
  const initial=resumeRun?.seed.주인공
  const replacing=state.run&&!resumeRun
  spread('naming',initial?portrait('stop',resumeRun.seed):'cover',
    '<div class="eyebrow">제 '+(state.books.length+1)+'권</div>'+
    '<h2><label for="my-name">이번 생의 이름은?</label></h2>'+
    '<form id="naming"><div class="name-entry"><input id="my-name" placeholder="이름을 적어 주세요" maxlength="12" autocomplete="off" required>'+
    '<button type="button" id="roll" aria-label="랜덤 이름">'+
    icon('M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 8h.3M16 8h.3M12 12h.3M8 16h.3M16 16h.3')+'랜덤</button></div>'+
    '<fieldset class="appearance"><legend>성별</legend>'+
    ['남성','여성'].map(x=>'<label><input type="radio" required name="hero" value="'+x+'" '+(x===initial?'checked':'')+'>'+x+'</label>').join('')+
    '</fieldset>'+
    '<button id="begin" class="act primary" disabled><span>'+(resumeRun?'이어서 살기':replacing?'새 생을 시작한다':'첫 장을 펼친다')+'</span>'+arrow+'</button></form>',[])
  const input=$('#my-name'),form=$('#naming')
  input.value=resumeRun?.name||''
  function validate(){
    $('#begin').disabled=!input.value.trim()||!form.elements.hero.value
  }
  input.oninput=validate
  validate()
  form.onchange=e=>{
    if(e.target.name!=='hero')return
    validate()
    const art=portrait('stop',{주인공:form.elements.hero.value})
    const img=$('.print img')
    img.src=imagePath(art)
    img.alt=artTitles[art]
  }
  $('#roll').onclick=()=>{input.value=randomName(input.value);validate()}
  form.onsubmit=e=>{
    e.preventDefault()
    const name=input.value.trim()
    const hero=form.elements.hero.value
    if(!name||!hero||mode!=='naming')return
    if(resumeRun){
      resumeRun.name=name
      resumeRun.seed.주인공=hero
    }else{
      if(replacing&&!confirm('새 생을 시작하면 지금 진행 중인 생은 다시 이어갈 수 없습니다. 서재에 완성된 책은 그대로 남습니다.\n\n처음부터 시작할까요?'))return
      state.run=birth(state.books,name,hero)
      state.final=null
    }
    save();scene()
  }
  if(matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true})
}

// 선택과 엔딩은 자동으로 넘기지 않는다. 다른 장면으로 가거나 탭을 감추면 예약을 취소한다.
let reading=null,readTimer
function stopReading(){
  clearTimeout(readTimer)
  reading=null
}
function readAtOwnPace(body,advance){
  reading={advance,ms:Math.min(7800,2100+Array.from(body).length*93)}
  syncPace()
}
function syncPace(){
  clearTimeout(readTimer)
  const enabled=state.auto!==false
  $('#pace').textContent=enabled?'자동 넘김 켜짐':'자동 넘김 꺼짐'
  $('#pace').setAttribute('aria-pressed',String(enabled))
  if(!reading)return
  const button=main.querySelector('.act')
  button.classList.remove('reading')
  if(!enabled||document.hidden||$('#ledger[open]'))return
  button.style.setProperty('--duration',reading.ms+'ms')
  void button.offsetWidth
  button.classList.add('reading')
  readTimer=setTimeout(()=>{if(reading&&!document.hidden)turn(reading.advance)},reading.ms)
}
document.addEventListener('visibilitychange',()=>{if(reading)syncPace()})

function hint(text){
  const tip=document.createElement('p')
  tip.textContent=text
  tip.className='hint'
  const box=document.createElement('div'), photo=$('.print')
  photo.replaceWith(box);box.append(photo,tip)
  return tip
}
function onPhoto(){
  const photo=document.createElement('div')
  photo.className='surface'
  $('.print').append(photo)
  return photo
}
function objects(){
  const panel=onPhoto()
  panel.classList.add('objects')
  const steps=['연필','동전','마이크']
  main.querySelectorAll('.act').forEach((b,i)=>{
    b.setAttribute('aria-label',b.textContent)
    b.className='object'
    b.innerHTML='<span>'+steps[i]+'</span>'
    panel.append(b)
  })
  hint('그림 속에서 하나를 골라 보세요.')
}
function strokes(canvas,draw,start,end){
  const coords=e=>{
    const r=canvas.getBoundingClientRect()
    return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]
  }
  let last
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    start?.()
    last=coords(e)
    draw(last,last)
  }
  canvas.onpointermove=e=>{
    if(!last||!canvas.hasPointerCapture(e.pointerId))return
    const next=coords(e)
    draw(last,next);last=next
  }
  canvas.onlostpointercapture=()=>{last=null;end?.()}
}
function mist(){
  const layer=onPhoto()
  layer.classList.add('mist')
  const c=document.createElement('canvas')
  c.width=600;c.height=400
  layer.append(c)
  const tip=hint('손으로 유리창을 문질러 보세요.')
  const pen=c.getContext('2d')
  pen.fillStyle='rgb(229 234 231 / 68%)'
  pen.fillRect(0,0,c.width,c.height)
  pen.globalCompositeOperation='destination-out'
  pen.lineCap='round';pen.lineWidth=90
  pen.shadowBlur=12;pen.shadowColor='black'
  let dist=0
  function reveal(){
    layer.classList.add('clear')
    tip.textContent='작은 귀가 움찔했다.'
  }
  c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','유리창의 김 닦기')
  c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();reveal()}}
  strokes(c,([x,y],[u,v])=>{
    pen.beginPath();pen.moveTo(x,y);pen.lineTo(u+.01,v);pen.stroke()
    dist+=Math.hypot(x-u,y-v)
    if(dist>480)reveal()
  })
}
function compare(before,after){
  const panel=onPhoto()
  panel.classList.add('compare')
  panel.innerHTML=imageTag(before)+'<div class="then">'+imageTag(after)+'</div><div class="divider"></div>'+
    '<input type="range" min="0" max="100" value="74" aria-label="과거와 지금의 풍경 비교">'
  const slider=panel.querySelector('input')
  slider.oninput=()=>panel.style.setProperty('--cut',slider.value+'%')
  hint('선을 좌우로 옮겨 두 시절을 겹쳐 보세요.')
}
function paperField(run,key,label,placeholder){
  $('.actions').insertAdjacentHTML('beforebegin','<label class="note">'+label+
    '<input maxlength="48" autocomplete="off" placeholder="'+placeholder+'"></label>')
  const input=$('.note input')
  input.value=run[key]||''
  input.oninput=()=>{run[key]=input.value.trim();save()}
}
function sketchpad(run){
  $('.actions').insertAdjacentHTML('beforebegin','<div class="sketch"><div>공책 귀퉁이에 낙서하기 <button type="button" id="erase">지우기</button></div>'+
    '<canvas width="540" height="170" aria-label="공책에 남길 그림. 그리지 않고 선택해도 됩니다."></canvas></div>')
  const c=$('.sketch canvas'),pen=c.getContext('2d')
  pen.lineCap='round';pen.strokeStyle='#37322c';pen.lineWidth=3.4
  if(run.sketch){
    const img=new Image()
    img.onload=()=>{if(run.sketch===img.src)pen.drawImage(img,0,0)}
    img.src=run.sketch
  }
  strokes(c,([x,y],[u,v])=>{
    pen.beginPath();pen.moveTo(x,y);pen.lineTo(u+.05,v);pen.stroke()
  },null,()=>{run.sketch=c.toDataURL();save()})
  $('#erase').onclick=()=>{pen.clearRect(0,0,c.width,c.height);delete run.sketch;save()}
}
function memory(key,value){
  if(!value)return ''
  const label=({dream:'열한 살의 꿈',sketch:'서른두 살의 공책',letter:'일흔네 살의 편지'})[key]
  if(key==='sketch'&&!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value))return ''
  const detail=key==='sketch'?'<img src="'+value+'" alt="내가 그린 그림">':escaped(value)
  return '<div class="memory"><small>'+label+'</small>'+detail+'</div>'
}
function keepsakes(book){
  return ['dream','sketch','letter'].map(k=>memory(k,book[k])).join('')
}
function bindMoment(id,s,run){
  if(id==='01')objects()
  if(id==='05')mist()
  if(id==='09')paperField(run,'dream','내가 꿈꾸는 하루','한 줄로 남겨도 좋아요')
  if(id==='21'){
    if(s['05']==='입양')compare(portrait(s['20']==='수술'?'last-walk':'friends',s),'empty-bench')
    else compare('bus','ticket')
  }
  if(id==='32')sketchpad(run)
  if(id==='42')melody(run)
  if(id==='46')compare(picture('기억',s),portrait('hill',s))
  if(id==='57')paperField(run,'letter','편지 끝에 남길 한마디','다시 읽을 나에게, 혹은 누군가에게')
  const key=({'16':'dream','37':'sketch','38':'dream','56':'sketch','59':'letter'})[id]
  if(key) $('.actions').insertAdjacentHTML('beforebegin',memory(key,run[key]))
}

// 마흔여섯의 풍경을 건드리면 손이 지나간 자리에 소리가 남는다.
let bells
function stopChimes(){
  bells?.close().catch(()=>{})
  bells=null
}
function chime(n,delay=0){
  if(state.muted||!window.AudioContext)return
  bells??=new AudioContext()
  if(bells.state==='suspended')bells.resume().catch(()=>{})
  const osc=bells.createOscillator(),gain=bells.createGain()
  const at=bells.currentTime+delay
  osc.frequency.value=[293.66,329.63,369.99,440,493.88,587.33,659.25,739.99][n]
  gain.gain.setValueAtTime(.0001,at)
  gain.gain.exponentialRampToValueAtTime(.075,at+.014)
  gain.gain.exponentialRampToValueAtTime(.0001,at+1.18)
  osc.connect(gain).connect(bells.destination)
  osc.start(at);osc.stop(at+1.22)
}
function melody(run){
  const layer=onPhoto()
  layer.classList.add('melody')
  const tip=hint('그림 위를 쓸어 나만의 선율을 남겨 보세요.')
  layer.tabIndex=0
  layer.setAttribute('aria-label','그림 연주하기. 숫자 1부터 8까지로 연주할 수 있습니다.')
  const strike=(n,y)=>{
    run.notes=[...(run.notes||[]),n].slice(-8)
    tip.textContent=state.muted?'소리를 켜면 선율이 들립니다.':'최근 여덟 음까지 이 풍경에 남습니다.'
    chime(n)
    const glow=document.createElement('i')
    glow.style.left=(n+.5)*12.5+'%'
    glow.style.top=y+'%'
    layer.append(glow)
    setTimeout(()=>glow.remove(),900)
  }
  let last
  function draw(e){
    const r=layer.getBoundingClientRect()
    const n=Math.max(0,Math.min(7,Math.floor(8*(e.clientX-r.left)/r.width)))
    if(n!==last)strike(n,Math.min(100,Math.max(0,100*(e.clientY-r.top)/r.height)))
    last=n
  }
  layer.onpointerdown=e=>{if(e.isPrimary){last=null;layer.setPointerCapture(e.pointerId);draw(e)}}
  layer.onpointermove=e=>{if(layer.hasPointerCapture(e.pointerId))draw(e)}
  layer.onlostpointercapture=save
  layer.onkeydown=e=>{if(/^[1-8]$/.test(e.key)&&!e.repeat){strike(+e.key-1,50);save()}}
}
function replay(run,target){
  if(!run.notes?.length)return
  const b=document.createElement('button')
  b.className='replay'
  b.textContent='♫　마흔여섯의 선율 듣기'
  b.onclick=()=>{
    if(state.muted)sound.click()
    b.disabled=true
    run.notes.forEach((n,i)=>chime(n,i*.31))
    setTimeout(()=>b.disabled=false,run.notes.length*310)
  }
  target.before(b)
}
