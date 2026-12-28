import {expect,test} from 'vitest'
import {initial} from './store'
import {roomGrowth} from './roomGrowth'

test('첫 개념과 면접으로 각각 책과 헤드셋이 생긴다',()=>{
  expect(roomGrowth(initial).some(i=>i.earned)).toBe(false)
  const data={...initial,completed:{stack:10},interviews:[{at:100,mode:'연습',report:'후기'}]}
  expect(roomGrowth(data).filter(i=>i.earned).map(i=>i.id)).toEqual(['books','phones'])
})
test('오답이나 미완성 학습 분을 보상으로 세지 않는다',()=>{
  const attempts=Array.from({length:10},(_,n)=>({at:n,id:'stack',kind:'복습',question:'',answer:'',correct:n<2}))
  const sessions=Array.from({length:15},(_,n)=>({at:n*60000,id:'stack',seconds:n?60:59}))
  const data={...initial,sessions,attempts}
  expect(roomGrowth(data).some(i=>i.earned)).toBe(false)
  const complete={...data,completed:{a:1,b:2,c:3,d:4,e:5},attempts:attempts.map(a=>({...a,correct:true})),sessions:[...sessions,{at:900000,id:'stack',seconds:1}]}
  expect(roomGrowth(complete).filter(i=>i.earned).map(i=>i.id)).toEqual(['books','console','speaker','vine','cup'])
})
