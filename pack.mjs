// UTF-8 원고에서 정적 배포용 데이터를 만든다. node pack.mjs
import { readFileSync,writeFileSync } from 'node:fs'
const text=readFileSync(new URL('02-branches.md',import.meta.url),'utf8')
const seeds={},chapters=[]
for (const line of text.split(/\r?\n/)) {
  if(!line.startsWith('| ') || /^\| (시점|조건) \|/.test(line)) continue
  const [id,age,guard,body,choices]=line.slice(2,-2).split(' | ')
  if(!guard) {
    seeds[id]=age.split(' / ').map(item=>{const [v,w]=item.split(' ');return [v,Number(w)||0]})
    continue
  }
  if(chapters.at(-1)?.id!==id) chapters.push({id,age:age==='끝'?null:Number(age),rows:[]})
  const rules=guard==='*'?[]:guard.split(' ').map(term=>{
    const [,key,op,set]=term.match(/^([^!=]+)([!=])(.+)$/)
    return [key,op,set.split(',')]
  })
  const options=choices.split('<br>').map(str=>{
    const [,label='',result='',value]=str.match(/^(?:(.+?) → (.+?) )?〈([^〉]+)〉$/)
    return {label,result,value}
  })
  chapters.at(-1).rows.push({rules,body,options})
}
if(chapters.filter(c=>/^\d+$/.test(c.id)).length!==60) throw Error('선택 시점을 확인하세요.')
writeFileSync(new URL('story.js',import.meta.url),'// Generated from 02-branches.md by pack.mjs\nconst story = '+JSON.stringify({seeds,chapters})+'\n')

