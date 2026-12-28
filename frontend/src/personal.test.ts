import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { describe, it, expect } from 'vitest'
import { schema, initial } from './store'
import { topics } from './content'
import {weeklySkills} from './weekly'
import Personal from './Personal'

describe('개인 학습실', () => {
  it('기본 12주 계획에서 모든 강의를 한 번씩 배치한다', () => {
    const html = renderToStaticMarkup(createElement(Personal,{page:'plan'}))
    expect(html).toContain('풀스택 개발자')
    expect(html).toContain('1주차')
    expect(html).toContain('84일차')
    expect(html).not.toMatch(/\d{4}-\d{2}|\d{2}\/\d{2}/)
    expect(html.match(/실습 · /g)).toHaveLength(9)
    expect(html.match(/<summary>/g)).toHaveLength(12)
    expect(html.match(/href="#\/topic\//g)).toHaveLength(topics.length)
    expect(html.match(/class="ps-task"/g)).toHaveLength(84)
  })
  it('기록이 없을 때 정답률을 임의로 채우지 않는다', () => {
    const html = renderToStaticMarkup(createElement(Personal,{page:'stats'}))
    expect(html).toContain('기록 없음')
    expect(html).not.toContain('100% 정답')
    expect(html).toContain('href="#/topic/')
    expect(html).toContain('href="#/quiz"')
  })
  it('늦은 밤부터 자정을 넘긴 세션을 양일로 나누고 미해결 오답으로 연결한다', () => {
    const now=new Date()
    now.setHours(0,0,10,0)
    const at=now.getTime()
    const id=topics[1].id
    const attempt={id,at,answer:'오답',correct:false,kind:'객관식',question:'개념 확인'}
    const data={...initial, sessions:[{id,at,seconds:35}], attempts:[attempt],
      wrong:{[id]:{reason:'',resolved:false}}}
    const previous={...initial}
    Object.assign(initial,data)
    try {
      const html=renderToStaticMarkup(createElement(Personal,{page:'stats'}))
      expect(html).toContain('35초')
      expect(html).toContain('25초')
      expect(html).toContain('10초')
      expect(html).toContain('활동일 2일')
      expect(html).toContain('href="#/quiz/'+id+'"')
      expect(html).toContain('보충 문제')
    } finally {
      Object.assign(initial,previous)
    }
  })
  it('백업 구조와 복습 시각을 검사하고 잘못된 파일을 거절한다', () => {
    expect(schema.parse(JSON.parse(JSON.stringify(initial)))).toEqual(initial)
    expect(schema.safeParse({...initial,version:0}).success).toBe(false)
    expect(schema.safeParse({...initial,reviews:{stack:{due:-1,days:1}}}).success).toBe(false)
  })
})

it('다른 날 회복한 오답만 세고 재오답과 미래 기록을 제외한다',()=>{
  const at=(d:number)=>+new Date(2026,4,d,18)
  const attempt=(id:string,d:number,correct:boolean)=>({id,at:at(d),correct,answer:'',kind:'',question:''})
  const result=weeklySkills({...initial,attempts:[
    attempt('stack',2,false),attempt('stack',10,true),attempt('tcp',4,false),attempt('tcp',4,true),
    attempt('rag',7,false),attempt('rag',9,true),attempt('rag',10,false),attempt('cpu',11,false)
  ].reverse()},at(10))
  expect([...result.missed].sort()).toEqual(['rag','tcp'])
  expect([...result.recovered]).toEqual(['stack'])
})
it('기존 면접 백업을 보존하고 중복 자가 점검이나 빈 답변을 거절한다',()=>{
  const legacy={mode:'CS 면접',at:1000,report:'본문'}
  const comparison={id:'stack',before:'첫 답',after:'두 번째 답',beforeChecks:[0],afterChecks:[0,1,2]}
  const backup={...initial,interviews:[legacy,{...legacy,comparison}]}
  expect(schema.parse(backup)).toEqual(backup)
  expect(weeklySkills(backup,2000).explained.get('stack')).toBe('1/3 → 3/3')
  for(const patch of [{id:'cpu'},{afterChecks:[0,0]},{beforeChecks:[3]},{after:'  '}]){
    expect(schema.safeParse({...initial,interviews:[{...legacy,comparison:{...comparison,...patch}}]}).success).toBe(false)
  }
})
