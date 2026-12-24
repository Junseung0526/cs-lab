import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { describe, it, expect } from 'vitest'
import { schema, initial } from './store'
import { topics } from './content'
import Personal from './Personal'

describe('개인 학습실', () => {
  it('기본 12주 계획에서 모든 강의를 한 번씩 배치한다', () => {
    const html = renderToStaticMarkup(createElement(Personal,{page:'plan'}))
    expect(html.match(/<summary>/g)).toHaveLength(12)
    expect(html.match(/href="#\/topic\//g)).toHaveLength(topics.length)
    expect(html.match(/class="ps-task"/g)).toHaveLength(84)
  })
  it('기록이 없을 때 정답률을 임의로 채우지 않는다', () => {
    const html = renderToStaticMarkup(createElement(Personal,{page:'stats'}))
    expect(html).toContain('기록 없음')
    expect(html).not.toContain('100% 정답')
  })
  it('백업 구조와 복습 시각을 검사하고 잘못된 파일을 거절한다', () => {
    expect(schema.parse(JSON.parse(JSON.stringify(initial)))).toEqual(initial)
    expect(schema.safeParse({...initial,version:0}).success).toBe(false)
    expect(schema.safeParse({...initial,reviews:{stack:{due:-1,days:1}}}).success).toBe(false)
  })
})
