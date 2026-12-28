import type {Data} from './store'

export function roomGrowth(data:Data) {
  const lessons=Object.keys(data.completed).length
  const correct=data.attempts.filter(a=>a.correct).length
  const minutes=Math.floor(data.sessions.reduce((sum,s)=>sum+s.seconds,0)/60)
  const items=[
    {id:'books',name:'전공 서적',goal:'개념 완료',count:lessons,target:1,unit:'개'},
    {id:'console',name:'게임기',goal:'퀴즈 정답',count:correct,target:3,unit:'회',href:'#/quiz'},
    {id:'phones',name:'헤드셋',goal:'면접 기록',count:data.interviews.length,target:1,unit:'회',href:'#/interview'},
    {id:'speaker',name:'스피커',goal:'학습 시간',count:minutes,target:15,unit:'분'},
    {id:'vine',name:'행잉 플랜트',goal:'개념 완료',count:lessons,target:5,unit:'개'},
    {id:'cup',name:'트로피',goal:'퀴즈 정답',count:correct,target:10,unit:'회',href:'#/quiz'}
  ] as const
  return items.map(item=>({...item,href:'href' in item?item.href:undefined,earned:item.count>=item.target}))
}
