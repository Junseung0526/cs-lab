import {expect,test} from 'vitest'
import {topics} from './content'
import {labs} from './simulations'
import flows from './data/flows.json'
import {schema,initial} from './store'
import {pathFor} from './catalog'
import news from './data/trends.json'

test('모든 개념에 하나의 실습 또는 단계도가 있고 선행 개념을 먼저 학습한다',()=>{
 const ids=topics.map(t=>t.id)
 expect([...Object.keys(labs),...Object.keys(flows)].sort()).toEqual([...ids].sort())
 const path=pathFor(initial).map(t=>t.id)
 expect(new Set(ids).size).toBe(topics.length)
 for(const t of topics){
  for(const pre of t.prereqs){
   expect(ids).toContain(pre)
   expect(path.indexOf(pre)).toBeLessThan(path.indexOf(t.id))
  }
  if(t.id in flows)expect(flows[t.id as keyof typeof flows]).toHaveLength(t.steps.length)
  expect(t.options[t.correct]).toBeTruthy()
  expect(new URL(t.source).protocol).toBe('https:')
 }
 for(const article of news.articles)expect(ids).toContain(article.topic)
})
test('버전 1 백업을 읽고 잘못된 기록을 거부한다',()=>{
 expect(schema.parse(JSON.parse(JSON.stringify(initial)))).toEqual(initial)
 for(const patch of [{version:2},{attempts:[{}]},{plan:{...initial.plan,minutes:-1}},{completed:{stack:'완료'}}]){
 expect(schema.safeParse({...initial,...patch}).success).toBe(false)
 }
})
