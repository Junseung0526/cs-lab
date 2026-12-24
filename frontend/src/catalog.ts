import {Boxes, BrainCircuit, Server, Cloud, Network, ShieldCheck} from 'lucide-react'
import {topics} from './content'
import type {Data} from './store'
export const groups=[
 {id:'CS',title:'컴퓨터 과학',icon:Boxes,color:'#7252ec'},
 {id:'AI',title:'AI 엔지니어링',icon:BrainCircuit,color:'#2483ec'},
 {id:'Backend',title:'백엔드',icon:Server,color:'#0bad84'},
 {id:'Cloud',title:'클라우드 · DevOps',icon:Cloud,color:'#ed8b22'},
 {id:'Architecture',title:'소프트웨어 아키텍처',icon:Network,color:'#e55c88'},
 {id:'Security',title:'보안',icon:ShieldCheck,color:'#5776ef'},
]
export const group=(id:string)=>groups.find(g=>g.id===id)??groups[0]
export const levels=['전체 난이도','기초','중급','심화']
export const lookup=(id:string)=>topics.find(t=>t.id===id)
export const latest=(map:Record<string,number>)=>Object.keys(map).sort((a,b)=>map[b]-map[a])
export function pathFor(data:Data){
 const {priority,level,order}=data.plan
 const sorted=topics.toSorted((a,b)=>Number(b.category===priority)-Number(a.category===priority)||Math.abs(a.level-level)-Math.abs(b.level-level)||b.importance-a.importance)
 const seen=new Set<string>()
 function add(id:string){
   const t=lookup(id)
   if(!t||seen.has(id))return
   seen.add(id)
   t.prereqs.forEach(add)
   path.push(t)
 }
 const path:typeof topics=[]
 order.forEach(add)
 sorted.forEach(t=>add(t.id))
 return path
}
export function recommended(data:Data){
 const prev=latest(data.recent).map(lookup).find(t=>t && !data.completed[t.id])
 const list=pathFor(data)
 return prev??list.find(t=>!data.completed[t.id])??list[0]
}
