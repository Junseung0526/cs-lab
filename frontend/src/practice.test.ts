import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import Practice, { Tutor } from './Practice'
import { topics } from './content'
import { exercise, hints, kinds, matches, modes, poolFor, provider, schedule } from './provider'

describe('복습 간격', () => {
  it('틀리면 10분 후 다시 묻고 기억한 카드는 간격을 늘린다', () => {
    expect(schedule(60, 'again', 100)).toEqual({days: 0, due: 600100})
    expect(schedule(3, 'good', 100).days).toBe(6)
    expect(schedule(3, 'easy', 100).days).toBe(12)
    expect(schedule(100, 'easy', 100).days).toBe(120)
  })
})

describe('교재 기반 연습', () => {
  it('지정한 단원에서 네 연습 화면과 도우미를 시작할 수 있다', () => {
    const t = topics[0]
    for (const page of ['quiz','cards','wrong','interview']) {
      const html = renderToStaticMarkup(createElement(Practice,{page,id:t.id}))
      expect(html).toContain(page==='wrong'?'#/quiz':'<button')
      if (page !== 'wrong') expect(html).toContain(t.title.split(' ')[0])
    }
    expect(renderToStaticMarkup(createElement(Tutor,{topic:t}))).toContain('실무 적용')
  })
  it('면접 유형마다 해당 분야의 자료만 제공한다', () => {
    for (const m of modes) {
      const pool = poolFor(m,topics)
      expect(pool.length).toBeGreaterThan(0)
      expect(pool.every(t=>t.question && t.answer && t.follow)).toBe(true)
    }
  })
  it('한글과 영어 표기를 각각 허용하고, 일부 문자열은 거절한다', () => {
    expect(matches('연결리스트', '연결 리스트 Linked List', true)).toBe(true)
    expect(matches('linked List', '연결 리스트 Linked List', true)).toBe(true)
    expect(matches('List', '연결 리스트 Linked List', true)).toBe(false)
    expect(matches('리스트', '연결 리스트 Linked List', true)).toBe(false)
  })
  it('모든 주제에 채점 가능한 여섯 유형과 해설이 있다', () => {
    expect(topics.length).toBeGreaterThan(0)
    for (const t of topics) {
      expect(new Set(t.options).size).toBe(t.options.length)
      for (const kind of kinds.slice(1)) {
        const q = exercise(t,kind,0)
        expect(q.question.trim()).toBeTruthy()
        expect(q.answer.trim()).toBeTruthy()
        expect(q.reason.trim()).toBeTruthy()
        if (q.choices) expect(q.choices).toContain(q.answer)
      }
      const ox = [exercise(t,'OX',0), exercise(t,'OX',1)]
      expect(ox.map(q=>q.answer).sort()).toEqual(['O','X'])
      expect(ox.find(q=>q.answer==='O')?.question).toContain(t.options[t.correct])
    }
  })
  it('로컬 질문과 꼬리 질문을 구분하고 교재 밖 검색에는 답을 생성하지 않는다', async () => {
    const t = topics[0]
    expect(await provider.ask(t)).toBe(t.question)
    expect(await provider.ask(t,'첫 답변')).toBe(t.follow)
    expect(await provider.explain(t,'쉽게 설명','미등록검색어')).toContain('찾지 못했어요')
    for (const fn of Object.values(hints)) expect(fn(t)).toBeTruthy()
  })
})
