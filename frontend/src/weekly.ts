import type {Data} from './store'

export function dayNumber(at:number) {
  const d = new Date(at)
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) / 86400000
}

export function weeklySkills(data:Data, now:number){
  const start=dayNumber(now)-6
  const missed=new Set<string>()
  const recovered=new Set<string>()
  const lastMiss=new Map<string,number>()
  for(const {id,at,correct} of data.attempts.toSorted((a,b)=>a.at-b.at)){
    if(at>now) break
    const date=dayNumber(at)
    if(!correct){
      lastMiss.set(id,date)
      if(date>=start) missed.add(id)
      recovered.delete(id)
    }else if(date>=start && (lastMiss.get(id)??Infinity)<date) recovered.add(id)
  }
  const explained=new Map<string,string>()
  for(const {comparison:c,at} of data.interviews.toSorted((a,b)=>a.at-b.at)){
    if(!c||at>now||dayNumber(at)<start) continue
    explained.set(c.id,c.beforeChecks.length+'/3 → '+c.afterChecks.length+'/3')
  }
  return {missed,recovered,explained}
}
