import {useState,useEffect} from 'react'
import {readFeed,releaseHistory,releaseLists,type Feed} from './releases'
import { get, set } from 'idb-keyval'
import { create } from 'zustand'
import { z } from 'zod'

const time = z.number().int().min(0).max(8640000000000000)
const id = z.string().regex(/^[a-z0-9-]+$/i)
const text = z.string().max(50000)
const mapping = <T extends z.ZodType>(schema:T) => z.record(id,schema)
const checks=z.array(z.number().int().min(0).max(2)).max(3).refine(a=>new Set(a).size===a.length)
const reply=z.string().trim().min(1).max(3000)
const comparison=z.object({id:id.refine(v=>['stack','tcp','rag'].includes(v)),before:reply,after:reply,beforeChecks:checks,afterChecks:checks})
export const schema = z.object({
  version:z.literal(1),
  releases:releaseHistory.optional(),
  completed:mapping(time),
  recent:mapping(time),
  bookmarks:z.array(id),
  notes:mapping(text),
  highlights:mapping(z.array(text)),
  sessions:z.array(z.object({id,at:time,seconds:z.number().int().positive().max(60)})),
  attempts:z.array(z.object({id,at:time,answer:text,correct:z.boolean(),kind:text,question:text,solution:text.optional()})),
  wrong:mapping(z.object({reason:text,resolved:z.boolean()})),
  reviews:mapping(z.object({due:time,days:z.number().nonnegative()})),
  interviews:z.array(z.object({at:time,mode:text,report:text,comparison:comparison.optional()})),
  plan:z.object({role:text,level:z.number().int().min(1).max(3),date:z.string().refine(v=>!v || /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v))),minutes:z.number().int().min(1).max(1440),priority:text,start:time,weeks:z.number().int().min(1).max(104),order:z.array(id)})
})
export type Data = z.infer<typeof schema>
export const initial:Data={version:1,completed:{},recent:{},bookmarks:[],notes:{},highlights:{},sessions:[],attempts:[],wrong:{},reviews:{},interviews:[],plan:{role:'풀스택 개발자',level:1,date:'',minutes:30,priority:'CS',start:Date.now(),weeks:12,order:[]}}
const key='cs-lab-v1'
const drafts=['notes','completed'] as const
type Draft=typeof drafts[number]
const draftKey=(field:Draft)=>key+'-pending-'+field
function pending(field:Draft){
  try{return sessionStorage.getItem(draftKey(field))}catch{return null}
}
function cleanDraft(field:Draft,value:string|null){
  if(value&&pending(field)===value){
    try{sessionStorage.removeItem(draftKey(field))}catch{return}
  }
}
type Lab={data:Data,error:string,ready:boolean,update:(patch:Partial<Data>)=>void}
export const useLab=create<Lab>((change,read)=>({
  data:initial,error:'',ready:false,
  update(patch){
    const data={...read().data,...patch}
    // 새로고침으로 IndexedDB 저장이 끊겨도 마지막 입력과 완료 상태를 복구한다.
    const writes=new Map<Draft,string>()
    for(const field of drafts){
      if(!patch[field])continue
      try{
        const value=JSON.stringify(patch[field])
        sessionStorage.setItem(draftKey(field),value)
        writes.set(field,value)
      }catch{cleanDraft(field,pending(field))}
    }
    change({data})
    set(key,data).then(()=>writes.forEach((value,field)=>cleanDraft(field,value))).catch(()=>change({error:'학습 기록 저장에 실패했습니다. JSON으로 백업한 뒤 저장 공간을 확인하세요.'}))
  }
}))
export async function restoreBackup(data:Data){
  await set(key,data)
  for(const field of drafts)cleanDraft(field,pending(field))
  useLab.setState({data,error:''})
}
export async function hydrate(){
  try{
    const saved=await get(key)
    const data=saved===undefined?initial:schema.parse(saved)
    const notes=pending('notes')
    const completed=pending('completed')
    if(notes||completed){
      const recovered={...data}
      if(notes)recovered.notes=schema.shape.notes.parse(JSON.parse(notes))
      if(completed)recovered.completed=schema.shape.completed.parse(JSON.parse(completed))
      await restoreBackup(recovered)
      useLab.setState({ready:true})
    }else useLab.setState({data,ready:true})
  }catch{
    useLab.setState({error:'학습 기록을 열 수 없습니다. 이 사이트의 브라우저 저장 권한을 확인하고 새로고침하세요.'})
  }
}
export const day=(at:number)=>new Date(at).toLocaleDateString('sv-SE')
export const counts=(data:Data)=>Object.keys(data.completed).length

export function useReleases(){
  const history=useLab(s=>s.data.releases)
  const [feed,setFeed]=useState<Feed|null>()
  useEffect(()=>{
    let active=true
    let pending:AbortController|undefined
    let checked=-Infinity
    async function refresh(){
      if(document.hidden||pending||Date.now()-checked<30*60*1000)return
      const started=Date.now()
      const controller=new AbortController()
      pending=controller
      const timeout=window.setTimeout(()=>controller.abort(),8000)
      try{
        const response=await fetch(import.meta.env.BASE_URL+'releases.json',{
          cache:'no-cache',signal:controller.signal,
        })
        const next=await readFeed(response)
        if(active)setFeed(next)
        checked=started
      }catch{
        if(active)setFeed(old=>old??null)
      }finally{
        window.clearTimeout(timeout)
        pending=undefined
      }
    }
    void refresh()
    const timer=window.setInterval(refresh,30*60*1000)
    document.addEventListener('visibilitychange',refresh)
    return ()=>{
      active=false
      pending?.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange',refresh)
    }
  },[])
  return {feed,...releaseLists(feed,history)}
}
