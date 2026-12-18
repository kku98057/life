'use strict'
// 금액 단위는 만 원. 저장된 선택을 시간순으로 다시 읽어, 화면을 열 때 돈이 중복으로 오가지 않게 한다.
const workplaces={
  가게:['골목제과','매장 직원',205,'체력'],
  사무:['한결물산','사무직',225,'집중력'],
  운영:['여울기획','운영 매니저',258,'친화력'],
  작가:['달빛출판','작가',211,'표현력'],
  그림:['봄그림','일러스트레이터',218,'표현력'],
  운동:['동네체육관','코치',228,'체력'],
  연구:['푸른연구소','연구원',249,'집중력']
}
const gains={
  '01':{연필:{표현력:5},동전:{집중력:5},마이크:{친화력:5}},
  '02':{함께:{친화력:3},사진:{집중력:3}},
  '04':{그림:{표현력:6},녹음:{집중력:6}},
  '05':{입양:{체력:5}},
  '06':{친구:{친화력:6}},
  '07':{수선:{집중력:5},지도:{표현력:5},노선:{집중력:5}},
  '08':{그림:{표현력:10},연구:{집중력:10},운동:{체력:10}},
  '09':{발표:{친화력:7},비밀:{표현력:6}},
  '10':{친구:{친화력:4},전환:{친화력:4},알림:{표현력:4}},
  '11':{약속:{체력:4},이름:{친화력:4},종점:{집중력:3},첫칸:{체력:4}},
  '14':{서진:{표현력:4},친구:{친화력:4}},
  '15':{등교:{체력:6},공부:{집중력:8},산책:{체력:6},여름:{친화력:6},서진:{친화력:6},숨김:{표현력:5}},
  '16':{작가:{표현력:8},안정:{집중력:4}},
  '17':{응시:{집중력:8,체력:-4},구직:{친화력:5}},
  '18':{진학:{집중력:7},재수:{집중력:8,체력:-5},가게:{친화력:7},취업:{집중력:4}},
  '23':{식사:{친화력:6},편지:{표현력:5},전시:{표현력:6},봉사:{친화력:6}},
  '24':{조리법:{집중력:3},영상:{표현력:3}},
  '27':{취미:{체력:8},독학:{집중력:10,체력:-4},수업:{친화력:6,집중력:5,체력:-5}},
  '29':{동료:{친화력:8},재시도:{집중력:9,체력:-3},지도:{표현력:7},모임:{친화력:8}},
  '30':{제작:{집중력:4}},'31':{걷기:{체력:4}},
  '32':{글:{표현력:7},그림:{표현력:7}},
  '36':{전화:{친화력:4},방문:{친화력:5},합석:{친화력:4},화해:{표현력:4}},
  '37':{그림책:{표현력:6},이야기책:{표현력:6}},
  '38':{응원:{친화력:5},실패:{표현력:6}},
  '42':{걷기:{체력:7},발자국:{체력:6},음악:{체력:4},라디오:{표현력:4},간판:{표현력:5}},
  '43':{듣기:{친화력:5},소개:{표현력:5}},
  '46':{사진:{집중력:3},글:{표현력:4}},'48':{기록:{표현력:5},도구:{친화력:5}},
  '51':{줄임:{체력:12},계속:{체력:-4}},
  '52':{수업:{친화력:7},학생:{집중력:7}},'55':{수리:{집중력:4}},
  '56':{수정:{표현력:4},보수:{집중력:4}},'59':{추가:{표현력:3}}
}
const prices={
  '13':{소비:['가방',6]},'20':{야간:['야간 버스',12],당일:['당일 여행',5]},
  '21':{나무:['묘목',3]},'22':{신발:['신발',10],지갑:['지갑',15]},
  '23':{식사:['저녁 식사',6]},'26':{결혼:['결혼 준비',350],근처:['이사',45],멀리:['장거리 이사',90]},
  '30':{결혼:['결혼 준비와 식탁',380],연인:['식탁',30],제작:['목재',12],중고:['식탁',7]},
  '33':{서가:['책장',24],작업대:['작업대',17]},'37':{그림책:['그림책 제작',35],이야기책:['제본',18]},
  '39':{간식:['간식',5],도서:['책',2]},'41':{반죽:['재료',3],구입:['책',2],인화:['인화',1]},
  '42':{영화:['영화표',2]},'52':{학생:['수강료',30]},
  '53':{지금:['여행',130]},'54':{도착:['여행',130],근교:['나들이',8],인화:['인화',1]}
}
function won(value){
  const n=Math.abs(value),big=Math.floor(n/10000)
  if(!n)return '0원'
  return (value<0?'−':'')+(big?big+'억 ':'')+(n%10000?(n%10000).toLocaleString('ko-KR')+'만 ':'')+'원'
}
function expense(id,v,s){
  if(id==='22'&&s.봉급!=='보관')return
  if(id==='첫직장')return prices['22'][v]
  return prices[id]?.[v]
}
function salary(l,job=l.job){
  if(l.retired)return l.pension+(l.teach?24:0)
  if(!job)return l.student?86:l.age>=8?l.pocket:0
  const [,,base,skill]=workplaces[job]
  const rate=base+Math.floor(l.skills[skill]*.65)+Math.min(120,l.years*4)+l.raise
  return Math.round(rate*l.hours)+(l.age===32&&l.overtime?55:0)
}
function budget(l){
  const food=l.retired?147+Math.max(0,l.age-70)*2:l.job?132+Math.min(56,l.years*2):l.student?95:0
  const rent=l.job||l.retired?l.rent:0
  const care=l.childAge!=null&&l.age-l.childAge<20?(l.age-l.childAge<7?58:76):0
  const interest=l.cash<0?Math.ceil(-l.cash*.003):0
  const income=salary(l)
  return {income,food,rent,care,interest,net:income-food-rent-care-interest}
}
// 5개 생활 장면은 원고 시점 바로 앞에 들어간다. 원고의 저장 위치와 선택 코드는 유지한다.
function crossroads(id,l){
  const {skills:k,cash,job}=l
  const choice=(value,label,note,need='')=>({value,label,note,need})
  if(id==='15')return {id:'방과후',art:'school',body:'열일곱 살, 방과 후 두 시간이 비었다. 한 학기 동안 뭘 해 볼까?',options:[
    choice('알바','빵집에서 주말마다 일한다','한 학기 급여 +180만 원 · 체력 소모'),
    choice('자습','도서관에서 공부한다','집중력과 표현력'),
    choice('달리기','친구와 운동장을 뛴다','체력과 친화력')]}
  if(id==='27')return {id:'주거',art:'moving',body:'집주인이 보증금을 올리면 월세를 깎아 주겠다고 했다. 통장에 얼마를 남겨 둘까?',options:[
    choice('보증금','보증금을 더 맡긴다','보증금 3,500만 원 · 월세 45만 원',cash<3500?'잔액 3,500만 원 필요':''),
    choice('월세','목돈을 손에 남겨 둔다','보증금 추가 없이 월세 65만 원'),
    choice('관리','주말마다 건물 청소를 맡는다','5년간 월세 55만 원 · 체력 소모')]}
  if(id==='32')return {id:'근무',art:workplaceArt(job),body:workplaces[job][0]+'에서 '+({운동:'저녁반을 맡을 코치를 찾는다.',작가:'밤마다 이어질 연재를 제안했다.',그림:'마감이 빠듯한 표지 작업을 부탁했다.',연구:'야간 관찰을 맡을 사람을 찾는다.'}[job]||'새 프로젝트를 맡을 사람을 찾는다.')+' 요즘 집에 오면 소파에서 잠이 든다.',options:[
    choice('야근','올해만 야간 근무를 맡는다','1년간 월 +55만 원 · 체력 소모',k.체력<50?'체력 50 필요':''),
    choice('연수','모아 둔 돈으로 직무 연수를 간다','연수비 480만 원 · '+workplaces[job][3]+' 향상',cash<480?'잔액 480만 원 필요':''),
    choice('정시','저녁 시간을 지킨다','체력 회복 · 동료와 운동')]}
  if(id==='38'){
    const skill=workplaces[job][3]
    return {id:'승진',art:workplaceArt(job),body:'마흔하나, 인사 면담을 앞두고 희망 직무를 한 줄로 적는다. 나는 어떤 선배가 되고 싶을까?',options:[
      choice('팀장','팀을 이끄는 자리를 맡는다','팀장 수당 월 +70만 원 · 체력 소모',k.친화력<54?'친화력 54 필요':''),
      choice('전문','현장 전문가로 남는다','전문 수당 월 +55만 원',k[skill]<65?skill+' 65 필요':''),
      choice('선임','후배와 나란히 일한다','선임 수당 월 +20만 원 · 체력 회복')]}
  }
  if(id==='46')return {id:'후반',art:workplaceArt(job),body:'회사에서 주 4일 근무 신청을 받는다. 마침 집주인도 살던 집을 사지 않겠냐고 물었다.',options:[
    choice('단축','금요일을 비운다','급여 80% · 체력 회복'),
    choice('전일','지금의 근무 시간을 지킨다','급여 유지'),
    choice('매입','계속 일하며 살던 집을 산다','집값 3억 8천만 원 · 보증금 정산 · 월세 종료',cash+l.deposit<38000?'잔액과 보증금 합계 3억 8천만 원 필요':'')]}
}

function occupation(l){
  if(l.retired)return l.teach?'은퇴 · 동네 강사':'은퇴'
  if(l.job)return workplaces[l.job][1]+(l.rank?' · '+l.rank:'')
  if(l.student)return l.student
  return l.age>=19?'첫 출근 준비':l.age>=16?'고등학생':l.age>=13?'중학생':l.age>=7?'초등학생':'어린 시절'
}
function ledger(run,s,until,at){
  const l={age:0,cash:0,pocket:({빠듯:1,보통:2,여유:3})[s.형편],jar:0,deposit:0,rent:35,
    job:null,years:0,raise:0,hours:1,skills:{체력:47,집중력:22,표현력:22,친화력:24},history:[]}
  let paid=0,saving=false
  const record=(title,amount=0)=>{
    l.cash+=amount
    l.history.push({age:l.age,title,amount})
  }
  function grow(changes){
    for(const [key,n] of Object.entries(changes||{}))l.skills[key]=Math.max(0,Math.min(100,l.skills[key]+n))
  }
  grow({[({관찰:'집중력',감각:'체력',이야기:'표현력'})[s.재능]]:9})
  function timeTo(age){
    while(l.age<age){
      const m=budget(l)
      const net=m.net*(12-paid)
      if(net)record(l.job&&!l.retired?'급여에서 지출을 뺀 금액':l.retired?'은퇴 후 월수지 합계':l.student?'학업 중 월수지 합계':'남은 용돈',net)
      if(saving&&l.age<20){
        const deposit=Math.min(l.pocket,2)*12
        l.jar+=deposit
        record('저금통에 이체',-deposit)
      }
      if(l.job&&!l.retired){
        l.years++
        if(l.years%3===0)grow({[workplaces[l.job][3]]:2})
      }
      l.age++;paid=0
      if(l.age===32&&l.rent===55){l.rent=65;record('건물 청소 계약 만료')}
      if(l.age>=45&&l.age%2===0)grow({체력:-2})
    }
  }
  function startJob(job){
    const first=!l.job
    if(job===l.job)return
    l.job=job
    l.joined=l.age
    l.student=null
    const [company,role]=workplaces[job]
    record(company+' · '+role+' 입사')
    if(first){
      const m=budget(l)
      record('첫 월급',m.income)
      record('첫 달 생활비와 주거비 등',m.net-m.income)
      paid=1
    }
  }
  function event(id,v){
    grow(gains[id]?.[v])
    const cost=expense(id,v,s)
    if(cost)record(cost[0],-cost[1])
    if(id==='13'&&v==='저축'){
      saving=true;l.jar=6;record('저금통에 이체',-6)
    }
    if(id==='16'&&v==='원래')grow({[workplaces[s['08']][3]]:8})
    if(id==='방과후'){
      if(v==='알바'){record('빵집 아르바이트',180);grow({체력:-9,친화력:9})}
      if(v==='자습')grow({집중력:12,표현력:5})
      if(v==='달리기')grow({체력:15,친화력:6})
    }
    if(id==='18'&&v==='재수')l.student='재수생'
    if((id==='18'||id==='재시험')&&v==='진학'){
      l.student='대학생'
      const fee=({빠듯:640,보통:320,여유:0})[s.형편]
      record(fee?'학비 본인 부담분':'가족이 학비 지원',-fee)
    }
    if(id==='봉급'&&v==='보관')startJob(s['18']==='가게'?'가게':'사무')
    if(id==='20'&&v==='수술'){
      if(l.jar){
        record('저금통에서 인출',l.jar)
        record('단추 수술비'+(l.jar<126?' · 가족이 나머지 부담':''),-l.jar)
        l.jar=0
      }else record('단추 수술비 · 가족과 분담',-36)
    }
    if(id==='26')l.rent=65
    if(id==='주거'){
      if(v==='보증금'){l.rent=45;l.deposit=3500;record('추가 보증금',-3500)}
      else if(v==='관리'){l.rent=55;grow({체력:-10});record('건물 청소 계약 · 5년')}
      else{l.rent=65;record('월세 계약')}
    }
    if(id==='27'){
      if(l.jar){record('저금통 만기',l.jar);l.jar=0;if(v==='수업')record('야간 과정',-66)}
      else if(v==='수업')record('가족이 수강료 지원')
    }
    if(id==='28'&&v==='이직')startJob(s.제안)
    if(id==='근무'){
      const key=workplaces[l.job][3]
      if(v==='야근'){l.overtime=true;grow({체력:-14});if(key!=='체력')grow({[key]:5});record('야간 근무 · 1년')}
      if(v==='연수'){grow({[key]:18});record('직무 연수',-480)}
      if(v==='정시'){grow({체력:12,친화력:5});record('정시 퇴근')}
    }
    if((id==='34'&&s['33']==='곧')||(id==='가족'&&v==='늦게')){
      l.childAge=l.age;record('아이 맞을 준비',-120)
    }
    if(id==='승진'){
      l.rank=v==='전문'?'전문가':v
      l.raise=({팀장:70,전문:55,선임:20})[v]
      grow({체력:({팀장:-10,전문:0,선임:6})[v]})
      record(workplaces[l.job][0]+' · '+l.rank)
    }
    if(id==='후반'){
      if(v==='단축'){l.hours=.8;grow({체력:15});record('주 4일제 시작')}
      if(v==='매입'){
        if(l.deposit)record('보증금 반환',l.deposit)
        l.deposit=0;l.owned=true;l.rent=0;record('살던 집 매입',-38000)
      }
      if(v==='전일')record('근무 시간 유지')
    }
    if(id==='51'){
      l.hours=v==='줄임'?0.7:l.hours
      record(v==='줄임'?'단축 근무':'근무 시간 유지')
    }
    if(id==='인사'){
      const severance=Math.round(salary(l)*l.years*.62)
      l.retired=true;l.pension=90+l.years*2
      record(workplaces[l.job][0]+' 퇴직 · 퇴직금',severance)
    }
    if(id==='52'&&v==='수업'){l.teach=true;record('동네 수업 시작')}
  }
  for(let i=0;i<=at&&i<chapters.length;i++){
    const {age,id}=chapters[i]
    if(age>until)break
    timeTo(age)
    if(i===at){l.before={...l.skills};l.start=l.history.length}
    const cross=crossroads(id,l)
    if(cross){
      const decision=run.answers[cross.id]
      if(decision)event(cross.id,decision)
      else if(cross.id==='주거'&&(i<at||s[id]))l.rent=65
      else if(i===at&&!s[id])l.prompt=cross
    }
    if(!s[id])continue
    if(id==='첫직장')startJob('사무')
    event(id,s[id])
  }
  timeTo(until)
  return l
}

function moneyLabel(l){
  return (l.cash<0?'빚 ':'잔액 ')+won(Math.abs(l.cash))
}
function incomeLabel(l){
  return l.retired?'은퇴 소득':l.job?'월급':l.student?'알바비':'용돈'
}
function openLedger(l){
  const m=budget(l)
  const row=(title,amount)=>'<div class="sum"><span>'+escaped(title)+'</span><b>'+won(amount)+'</b></div>'
  const company=l.job?workplaces[l.job]:null
  const work=company?company[0]+' · '+company[1]+(l.rank?' · '+l.rank:''):''
  const d=document.createElement('dialog')
  d.id='ledger'
  d.setAttribute('aria-labelledby','ledger-title')
  d.innerHTML='<div class="ledger-head"><h2 id="ledger-title">'+l.age+'살의 생활 수첩</h2><button autofocus>닫기 ×</button></div>'+
    '<h3>'+escaped(work||occupation(l))+'</h3>'+
    (company?'<p>'+(l.retired?'65살 은퇴':l.joined+'살 입사')+' · 총 경력 '+l.years+'년'+
      (l.retired?'':' · 직무 능력은 '+company[3])+'</p>':'')+
    '<div class="cash">'+moneyLabel(l)+'</div>'+
    (l.jar?row('따로 모은 저금통',l.jar):'')+(l.deposit?row('추가 보증금',l.deposit):'')+
    (l.owned?row('살던 집 매입가',38000):'')+
    '<h3>한 달 살림</h3>'+
    (l.retired?row('연금',l.pension)+(l.teach?row('동네 수업',24):''):row(incomeLabel(l),m.income))+
    (m.food?row(l.student?'학업과 생활비':'생활비',-m.food):'')+(m.rent?row('주거비',-m.rent):'')+
    (m.care?row('양육비',-m.care):'')+(m.interest?row('이자',-m.interest):'')+
    row('월수지',m.net)+
    (l.jar&&l.age<20?'<p>매달 '+won(Math.min(l.pocket,2))+'은 저금통으로 옮겨요.</p>':'')+
    '<h3>지금의 나</h3><div class="skills">'+skillBars(l)+'</div>'+
    '<p>직무에 맞는 능력과 경력이 급여에 반영돼요. 돈이 모자라면 부족한 만큼 빚으로 남아요. 금액과 이자는 게임용 가상 설정이에요.</p>'+
    '<h3>지나온 기록</h3>'+
    (l.history.length?l.history.slice().reverse().map(e=>'<div class="sum"><span>'+e.age+'살 · '+escaped(e.title)+'</span><b>'+
      (e.amount?(e.amount>0?'+':'')+won(e.amount):'')+'</b></div>').join(''):'<p>여덟 살부터 용돈을 받기 시작해요.</p>')
  document.body.append(d)
  d.querySelector('button').onclick=()=>d.close()
  d.onclose=()=>{d.remove();if(reading)syncPace()}
  d.showModal()
  if(reading)syncPace()
}
function skillBars(l){
  return Object.entries(l.skills).map(([k,n])=>'<span>'+escaped(k)+' <b>'+n+'</b><i style="--level:'+Number(n)+'%"></i></span>').join('')
}
function choiceNote(l,id,v,s){
  const cost=expense(id,v,s)
  if(cost)return cost[0]+' −'+won(cost[1])
  if(id==='18'&&['가게','취업'].includes(v)){
    const job=v==='가게'?'가게':'사무'
    const skill=workplaces[job][3]
    const skills={...l.skills,[skill]:Math.min(100,l.skills[skill]+(gains['18'][v][skill]||0))}
    return workplaces[job][0]+' · '+workplaces[job][1]+' · 월 '+won(salary({...l,skills},job))
  }
  if(id==='18'&&v==='진학')return s.형편==='여유'?'가족이 학비 지원':'학비 부담 '+won(s.형편==='빠듯'?640:320)
  if(id==='28'){
    const job=v==='이직'?s.제안:'사무'
    return workplaces[job][0]+' · '+workplaces[job][1]+' · 월 '+won(salary(l,job))
  }
  if(id==='27'&&v==='수업')return l.jar?'저금통에서 66만 원':'가족이 수강료 지원'
  if(id==='51')return '월급 '+won(salary({...l,hours:v==='줄임'?0.7:l.hours}))
  if(id==='52'&&v==='수업')return '강사료 월 +24만 원'
}
function bindLife(l,id,options=[],s){
  const button=document.createElement('button')
  button.className='life-summary'
  button.setAttribute('aria-haspopup','dialog')
  const income=salary(l)
  button.innerHTML='<span class="ledger-line"><b>'+escaped(occupation(l))+'</b><span>'+moneyLabel(l)+'</span></span>'+
    '<span class="skills">'+skillBars(l)+'</span>'+
    '<span class="ledger-line"><span>'+(income?incomeLabel(l)+' '+won(income):'')+'</span><span>생활 수첩 ›</span></span>'
  button.onclick=()=>openLedger(l)
  if(!id){$('.detail').after(button);return}
  $('.eyebrow').after(button)
  const changes=Object.entries(l.skills).filter(([k,n])=>n!==l.before[k]).map(([k,n])=>{
    const diff=n-l.before[k]
    return k+' '+(diff>0?'+':'')+diff
  })
  for(const e of l.history.slice(l.start)){
    changes.push(e.title+(e.amount?' '+(e.amount>0?'+':'')+won(e.amount):''))
  }
  if(changes.length){
    const feedback=document.createElement('p')
    feedback.className='changes'
    feedback.textContent=changes.join('  ·  ')
    $('.narrative').after(feedback)
  }
  const buttons=main.querySelectorAll('.actions .act')
  options.forEach((o,i)=>{
    const detail=o.note||choiceNote(l,id,o.value,s)
    if(!detail)return
    const b=buttons[i],label=document.createElement('small')
    label.textContent=detail+(o.need?' · '+o.need:'')
    b.querySelector('span').append(label)
    b.disabled=!!o.need
  })
}
