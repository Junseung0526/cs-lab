import {writeFile} from 'node:fs/promises'
import {collect, projects, readFeed, readJson} from '../src/releases.ts'

const previous=await fetch('https://junseung0526.github.io/cs-lab/releases.json',{
  redirect:'error',signal:AbortSignal.timeout(10000),
}).then(readFeed).catch(()=>undefined)

const headers={Accept:'application/vnd.github+json'}
if (process.env.GITHUB_TOKEN) headers.Authorization='Bearer '+process.env.GITHUB_TOKEN
const feed=await collect(previous,async repo=>{
  const response=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{
    redirect:'error',signal:AbortSignal.timeout(15000),headers,
  })
  return readJson(response,1048576)
})
const fresh=projects.filter(p=>feed.items.some(r=>r.repo===p.repo && r.checkedAt===feed.attemptedAt))
console.log('공식 릴리스 확인 '+fresh.length+'/'+projects.length+' · 이전 기록 '+(feed.items.length-fresh.length))
for (const p of projects) if (!fresh.includes(p)) console.warn('::warning::최신 릴리스 확인 실패 · '+p.name)
await writeFile(process.argv[2] ?? 'dist/releases.json',JSON.stringify(feed)+'\n')
