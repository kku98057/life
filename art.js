const artTitles={
moving:'햇살이 먼저 온 방',first:'작은 손이 고른 것',four:'네 개의 불빛',door:'문 아래로 비친 빛',sketch:'창밖의 그림',tape:'여섯 살의 목소리',
stop:'비가 그친 정류장',lunch:'비어 있는 한 자리',map:'지도 위 동그라미',school:'꿈을 적던 교실',friends:'여름과 단추',sea:'종점에서 만난 바다',
umbrella:'우산을 돌려주던 날',bus:'다음 정류장',train:'떠날 준비',ticket:'접힌 여행표','last-walk':'한 해를 더 걸었다','empty-bench':'비어 있는 벤치',collar:'버클이 닫히는 소리',
bakery:'빵집의 첫 아침',gym:'휘슬이 놓인 자리',lab:'한 잎의 기록',studio:'마르지 않은 그림',
office:'나의 첫 책상',meal:'적당히, 한 숟갈',alley:'동그라미 안의 집',table:'식탁 위에 남은 흠',wallet:'지갑에서 먼저 꺼낸 것',hand:'내 손가락을 잡았다',pages:'주인공이 집을 찾던 밤',
nine:'아홉 번째 생일',six:'여섯 개의 불빛','boy-nine':'아들과 아홉 개의 초','boy-six':'여섯 번째 생일',slice:'내 몫의 한 조각',flour:'밀가루가 묻은 코','boy-flour':'둘이 만든 케이크',
snow:'첫 발자국',cinema:'마지막 상영',height:'문틀의 키 자국',hill:'계단 위에서',letter:'부치지 않은 편지',shelf:'동네의 작은 서가',
return:'잠깐만, 같이 불자','boy-return':'한 번 더, 함께',apron:'이번엔 내가 할게','boy-apron':'먼저 꺼낸 앞치마','map-home':'여기까지 왔다',river:'노을이 닿는 곳',cover:'한 권의 생',rebirth:'다시 만난 눈매'}
// 주인공은 그림만 바꾼다. 기존 성별 값은 자녀에게만 쓰인다.
const characterArt=new Set([
  'rebirth','door','stop','lunch',
  'map','friends','sea','umbrella',
  'last-walk','train','alley','wallet',
  'nine','six','boy-nine','boy-six',
  'flour','boy-flour','hill','map-home',
  'return','boy-return','apron','boy-apron'
])
for(const id of characterArt)artTitles['woman-'+id]=artTitles[id]+' · 여주인공'
function portrait(id,s){
  return s?.주인공==='여성'&&characterArt.has(id)?'woman-'+id:id
}
const tracks={'a-place-for-two':'두 사람의 자리','the-same-words':'다시 들은 말',rain:'비 내리는 길',key:'열쇠',bus:'버스 문',breath:'촛불을 끄는 숨',page:'책장 넘기는 소리'}
function workplaceArt(job){
  return ({가게:'bakery',그림:'studio',연구:'lab',운동:'gym',작가:'shelf'})[job]||'office'
}
function picture(id,s) {
  const work=workplaceArt(s.직업)
  const dog=s['05']==='입양',boy=s.성별==='아들'?'boy-':''
  const old=s['04']==='그림'?'sketch':'tape'
  const season=({눈:'snow',바람:'cinema',비:dog?'empty-bench':'bus'})[s.계절]
  const book=dog&&s['37']==='그림책'?'pages':'cover'
  const birthday=boy+(s.가족==='일찍'?'nine':'six')
  const reply=({초:boy+'return',반죽:boy+'apron',편지:'letter',독자:'shelf',지도:'map-home',기록:'letter'})[s.응답]
  const art={
    집:s.집안==='이사'?'moving':'height','01':'first',인연:s.전생==='없음'?'four':'rebirth','02':s.전생==='없음'?'four':'rebirth',
    '03':'door',위로:'door','04':s['04']?old:s.집안==='이사'?'moving':'door','05':s['05']==='버스'?'bus':'stop','06':'lunch','07':dog?'door':s['07']==='지도'?'map':'bus',
    재능빛:'school','08':'school','09':s.계절==='눈'?'snow':'school','10':'lunch','11':dog?'friends':s['11']==='종점'?'sea':'bus',
    '12':'table',살림:'school','13':'school','14':'umbrella','15':s['14']==='친구'?(dog?'friends':'school'):'umbrella',
    '16':'school','17':'school','18':s['18']==='가게'?'bakery':s['18']==='취업'?'office':'school','19':'school',봉급:s['18']==='가게'?'bakery':'letter',재시험:'school',
    '20':dog?(s['20']==='임종'?'empty-bench':'last-walk'):'bus','21':dog?(s['21']==='목줄'?'collar':'empty-bench'):'ticket',여윳돈:'letter',
    '22':s.봉급==='보관'&&s['22']==='지갑'?'wallet':'letter','23':s.봉급==='보관'?workplaceArt(s['18']):'shelf','24':'meal',첫직장:s.첫직장==='지갑'?'wallet':'office',
    '25':'office',옛집:old,동네:s.동네==='종점'?'bus':'alley','26':s['26']==='멀리'?'train':'alley',
    '27':'table',기회:'office',강점:'office',제안:'letter','28':workplaceArt(s['28']==='잔류'?'사무':s.제안),직업:work,'29':work,'30':'table',
    아빠선물:s['22']==='지갑'?'wallet':'table','31':s['22']==='지갑'?'wallet':'table','32':s['32']==='그림'?'sketch':'table','33':s['33']==='서가'?'shelf':'table',
    '34':s['33']==='곧'?'hand':'table','35':'table',약속:'table',준비:'moving',가족:s.가족==='늦게'?'hand':'height',
    '36':s['10']==='절교'?'letter':'meal',원고:s['32']==='그림'?'sketch':'table','37':book,책:s.책==='기증'?'shelf':book,'38':'school',
    '39':s.가족==='없음'?'shelf':'table',식탁:'table',생일:s.생일==='모임'?'shelf':'table',
    '40':({참석:birthday,지각:'slice',모임:'shelf',회식:work})[s['40']]||work,
    '41':s['41']==='반죽'?boy+'flour':s['41']==='편지'?'letter':s['40']==='참석'?birthday:s['40']==='지각'?'slice':'shelf',
    '42':season,문틀:s.가족==='없음'?'shelf':'height','43':s.가족==='없음'?'shelf':'table','44':'hill','45':'school',
    기억:s.기억==='목줄'?'collar':s.기억==='나무'?'empty-bench':'ticket','46':'hill','47':'meal','48':work,
    '49':s['24']==='조리법'?'meal':'table','50':'meal','51':work,인사:work,'52':'school',행선:'letter',
    '53':s['53']==='지금'&&s.행선==='숲'?'river':'letter','54':s['54']==='근교'?'river':'letter',상자:old,'55':'first','56':s.책==='기증'?'shelf':book,
    '57':'letter',응답:reply,'58':reply,'59':'letter','60':s['60']==='어린날'?old:'cover',여백:s['60']==='어린날'?old:'cover',늦봄:season,아침:'cover'
  }
  return portrait(art[id]||'table',s)
}
