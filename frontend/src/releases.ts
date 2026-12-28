import {z} from 'zod'

export const projects = [
  {repo:'react/react',name:'React',topic:'http'},
  {repo:'vitejs/vite',name:'Vite',topic:'deploy'},
  {repo:'microsoft/TypeScript',name:'TypeScript',topic:'api'},
  {repo:'kubernetes/kubernetes',name:'Kubernetes',topic:'kube'},
  {repo:'redis/redis',name:'Redis',topic:'cache'},
  {repo:'prometheus/prometheus',name:'Prometheus',topic:'observe'},
  {repo:'pytorch/pytorch',name:'PyTorch',topic:'ml'},
  {repo:'huggingface/transformers',name:'Transformers',topic:'attention'},
] as const

const time = z.iso.datetime().max(30)
const item = z.object({
  repo:z.enum(projects.map(p=>p.repo)),
  tag_name:z.string().max(80).regex(/^[a-zA-Z0-9][a-zA-Z0-9._+@-]*$/),
  html_url:z.string().max(200),
  published_at:time,
  checkedAt:time,
}).refine(r=>r.html_url==='https://github.com/'+r.repo+'/releases/tag/'+r.tag_name &&
  Date.parse(r.published_at)<=Date.parse(r.checkedAt))

const feed = z.object({attemptedAt:time,items:z.array(item).max(projects.length)})
  .refine(f=>new Set(f.items.map(r=>r.repo)).size===f.items.length &&
    f.items.every(r=>Date.parse(r.checkedAt)<=Date.parse(f.attemptedAt)))
export type Feed = z.infer<typeof feed>

export const releaseHistory=z.array(z.object({release:item,read:z.boolean(),saved:z.boolean()}))
  .refine(rows=>new Set(rows.map(row=>row.release.html_url)).size===rows.length)
type History=z.infer<typeof releaseHistory>

export function releaseLists(feed:Feed|null|undefined,history:History=[]){
  const byUrl=new Map(history.map(row=>[row.release.html_url,row]))
  const all=(feed?.items??[]).map(release=>{
    const record=byUrl.get(release.html_url)
    return {release,read:record?.read??false,saved:record?.saved??false}
  }).sort((a,b)=>Date.parse(b.release.published_at)-Date.parse(a.release.published_at))
  return {all,unread:all.filter(r=>!r.read),saved:history.filter(r=>r.saved)}
}

export function markRelease(history:History=[],entry:History[number]){
  const others=history.filter(r=>r.release.html_url!==entry.release.html_url)
  return entry.read||entry.saved?[entry,...others]:others
}

export async function readJson(response:Response, limit:number) {
  if (!response.ok || !response.body) throw new Error('릴리스 응답 없음')
  const reader=response.body.getReader()
  const decoder=new TextDecoder()
  let text=''
  for (;;) {
    const {done,value}=await reader.read()
    if (done) return JSON.parse(text+decoder.decode()) as unknown
    limit-=value.length
    if (limit<0) {
      await reader.cancel()
      throw new Error('릴리스 파일 크기 초과')
    }
    text+=decoder.decode(value,{stream:true})
  }
}
export async function readFeed(response:Response) {
  return feed.parse(await readJson(response,16384))
}

const latest = z.object({
  tag_name:z.string(),html_url:z.string(),published_at:time,
  draft:z.literal(false),prerelease:z.literal(false),
})

export async function collect(previous:Feed|undefined, fetchLatest:(repo:string)=>Promise<unknown>, attemptedAt=new Date().toISOString()) {
  const items=await Promise.all(projects.map(async ({repo})=>{
    try {
      const release=latest.parse(await fetchLatest(repo))
      return item.parse({...release,repo,checkedAt:attemptedAt})
    } catch {
      return previous?.items.find(r=>r.repo===repo)
    }
  }))
  return feed.parse({attemptedAt,items:items.filter(r=>!!r).sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at))})
}
