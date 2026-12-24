import { get, set } from 'idb-keyval'
import { create } from 'zustand'
import { z } from 'zod'

const time = z.number().int().min(0).max(8640000000000000)
const id = z.string().regex(/^[a-z0-9-]+$/i)
const text = z.string().max(50000)
const mapping = <T extends z.ZodType>(schema:T) => z.record(id,schema)
export const schema = z.object({
  version:z.literal(1),
  completed:mapping(time),
  recent:mapping(time),
  bookmarks:z.array(id),
  notes:mapping(text),
  highlights:mapping(z.array(text)),
  sessions:z.array(z.object({id,at:time,seconds:z.number().int().positive().max(60)})),
  attempts:z.array(z.object({id,at:time,answer:text,correct:z.boolean(),kind:text,question:text,solution:text.optional()})),
  wrong:mapping(z.object({reason:text,resolved:z.boolean()})),
  reviews:mapping(z.object({due:time,days:z.number().nonnegative()})),
  interviews:z.array(z.object({at:time,mode:text,report:text})),
  plan:z.object({role:text,level:z.number().int().min(1).max(3),date:z.string().refine(v=>!v || /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v))),minutes:z.number().int().min(1).max(1440),priority:text,start:time,weeks:z.number().int().min(1).max(104),order:z.array(id)})
})
export type Data = z.infer<typeof schema>
export const initial:Data={version:1,completed:{},recent:{},bookmarks:[],notes:{},highlights:{},sessions:[],attempts:[],wrong:{},reviews:{},interviews:[],plan:{role:'백엔드 개발자',level:1,date:'',minutes:30,priority:'CS',start:Date.now(),weeks:12,order:[]}}
const key='cs-lab-v1'
type Lab={data:Data,error:string,ready:boolean,update:(patch:Partial<Data>)=>void}
export const useLab=create<Lab>((change,read)=>({
  data:initial,error:'',ready:false,
  update(patch){
    const data={...read().data,...patch}
    change({data})
    set(key,data).catch(()=>change({error:'학습 기록 저장에 실패했습니다. JSON으로 백업한 뒤 저장 공간을 확인하세요.'}))
  }
}))
export async function restoreBackup(data:Data){
  await set(key,data)
  useLab.setState({data,error:''})
}
export async function hydrate(){
  try{
    const saved=await get(key)
    useLab.setState({data:saved===undefined?initial:schema.parse(saved),ready:true})
  }catch{
    useLab.setState({error:'학습 기록을 열 수 없습니다. 이 사이트의 브라우저 저장 권한을 확인하고 새로고침하세요.'})
  }
}
export const day=(at:number)=>new Date(at).toLocaleDateString('sv-SE')
export const counts=(data:Data)=>Object.keys(data.completed).length
