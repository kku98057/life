// 정적 소스와 원화 파일을 하나의 HTML에 담는다. node portable.mjs
import {readFileSync, writeFileSync, readdirSync} from 'node:fs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const sharp=require('sharp')
const read=f=>readFileSync(f,'utf8')
const data={images:{},audio:{}}
for(const file of readdirSync('assets/art').filter(f=>f.endsWith('.png'))){
  const b=await sharp('assets/art/'+file).webp({quality:90,effort:5}).toBuffer()
  data.images[file.slice(0,-4)]='data:image/webp;base64,'+b.toString('base64')
}
for(const file of readdirSync('assets/audio').filter(f=>f.endsWith('.wav'))){
  data.audio[file.slice(0,-4)]='data:audio/wav;base64,'+readFileSync('assets/audio/'+file).toString('base64')
}
const html=read('index.html').replace('<link rel="stylesheet" href="life.css">',()=>'<style>'+read('life.css')+'</style>').replace(/<script defer src="[^"]+"><\/script>/g,'')
const inline='<script>window.portable='+JSON.stringify(data)+'</script>'+['story.js','art.js','life.js','living.js','moments.js','screen.js'].map(p=>'<script>'+read(p).replace(/<\/script/gi,'<\\/script')+'\n</script>').join('')
writeFileSync('Life.html',html.replace('</body>',()=>inline+'</body>'))
console.log(Object.keys(data.images).length,Object.keys(data.audio).length)
