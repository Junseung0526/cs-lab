import type { Topic } from './content'

export const modes = ['CS 면접', '백엔드 면접', 'AI 기술 면접', '시스템 설계 면접', '종합 면접'] as const
export type Mode = typeof modes[number]
const categories: Record<Mode, string[]> = {
  'CS 면접': ['CS'],
  '백엔드 면접': ['Backend', 'Security'],
  'AI 기술 면접': ['AI'],
  '시스템 설계 면접': ['Architecture', 'Cloud'],
  '종합 면접': [],
}

export function poolFor(mode: Mode, topics: Topic[]) {
  const allowed = categories[mode]
  return topics.filter(t => !allowed.length || allowed.includes(t.category))
}

export const hints = {
  '쉽게 설명': (t: Topic) => t.definition + '\n' + t.explanation,
  '심화 원리': (t: Topic) => t.steps.map((s,i) => (i+1) + '. ' + s).join('\n') + '\n' + t.cons,
  '비유와 배경': (t: Topic) => t.explanation + '\n' + t.background,
  '코드 해설': (t: Topic) => t.code + '\n\n' + t.example,
  '기술 비교': (t: Topic) => t.comparison,
  '실무 적용': (t: Topic) => t.example + '\n' + t.pros,
  '연습 문제': (t: Topic) => t.follow,
  '관련 개념': (t: Topic) => Object.entries(t.terms).map(([name, def]) => name + ' · ' + def).join('\n'),
}
export type Hint = keyof typeof hints
export interface StudyProvider {
  explain(topic: Topic, hint: Hint, query: string): Promise<string>
  ask(topic: Topic, previous?: string): Promise<string>
  evaluate(topic: Topic, responses: string[]): Promise<string>
}

export const criteria = [
  ['개념 정확성', '모범 답변과 대조해 핵심 원리와 조건을 정확히 설명했다.'],
  ['설명 능력', '용어를 내 말로 풀고 구체적인 예를 들었다.'],
  ['논리적 구조', '결론을 먼저 말하고 이유와 결과를 연결했다.'],
  ['핵심 키워드', '주요 용어를 문맥에 맞게 사용했다.'],
  ['실무 이해도', '실제 적용 조건과 한계를 함께 언급했다.'],
]

const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '')

export const provider: StudyProvider = {
  async explain(t, hint, query) {
    if (!query.trim()) return hints[hint](t)
    const sources = [t.definition, t.explanation, t.background, ...t.steps, t.example, t.comparison, t.myth,
      ...Object.entries(t.terms).map(([name, text]) => name + ' · ' + text)]
    const terms = query.split(/\s+/).map(normalize).filter(Boolean)
    const ranked = sources.map(text => ({
      text, score: terms.filter(word => normalize(text).includes(word)).length,
    })).filter(r => r.score).sort((a,b) => b.score - a.score)
    return ranked.length ? ranked.slice(0,3).map(r => r.text).join('\n') :
      '이 자료에서 일치하는 문장을 찾지 못했어요. 핵심 용어로 다시 검색해 보세요.'
  },
  async ask(t, previous) {
    return previous ? t.follow : t.question
  },
  async evaluate(t, responses) {
    const text = normalize(responses.join(' '))
    const keys = Object.keys(t.terms).filter(k => normalize(k).length > 1)
    const found = keys.filter(k => aliases(k).some(name => text.includes(normalize(name))))
    return [
      '모범 답변 · ' + t.answer,
      '실무 예시 · ' + t.example,
      '주의할 점 · ' + t.myth,
      '답변에 포함된 용어 · ' + (found.join(', ') || '일치하는 표기 없음'),
      '더 살펴볼 용어 · ' + (keys.filter(k => !found.includes(k)).join(', ') || '없음'),
    ].join('\n\n')
  },
}

export function schedule(previous: number, rating: 'again' | 'good' | 'easy', now: number) {
  const days = rating === 'again' ? 0 : Math.min(120, Math.max(previous, 1) * (rating === 'easy' ? 4 : 2))
  return { due: now + (days ? days * 86400000 : 600000), days }
}

export const kinds = ['맞춤형', '객관식', 'OX', '단답형', '서술형', '코드 분석', '면접형'] as const
type Kind = typeof kinds[number]
export type Exercise = {
  kind: Kind
  question: string
  choices?: string[]
  answer: string
  reason: string
  self?: boolean
  code?: string
}

export function exercise(t: Topic, kind: Kind, turn: number): Exercise {
  const {quiz, options, correct, reason} = t
  const answer = options[correct]
  switch (kind) {
    case 'OX': {
      const valid = (turn + quiz.length) % 2 === 1
      const alternative = 1 + Math.floor(turn / 2) % (options.length - 1)
      const index = valid ? correct : (correct + alternative) % options.length
      return { kind, question: quiz + '\n제시한 답이 맞을까요?  “' + options[index] + '”', choices: ['O', 'X'],
        answer: index === correct ? 'O' : 'X', reason: answer + ' · ' + reason }
    }
    case '단답형': {
      const names = Object.keys(t.terms)
      const term = names[turn % names.length]
      return { kind, question: '설명에 해당하는 용어를 쓰세요.\n' + t.terms[term], answer: term, reason: t.definition }
    }
    case '코드 분석':
      return { kind, question: '이 예시에서 어떤 원리가 어떻게 적용되는지 설명해 보세요.', code: t.code, answer: t.example, reason: t.steps.join(' → '), self: true }
    case '면접형':
      return { kind, question: t.question, answer: t.answer, reason: t.myth, self: true }
    case '서술형':
      return { kind, question: t.title + '의 등장 배경과 장단점을 설명해 보세요.', answer: t.background, reason: t.pros + '\n' + t.cons, self: true }
    default:
      return { kind: '객관식', question: quiz, choices: options, answer, reason }
  }
}

function aliases(label: string) {
  return [label, ...label.split(/(?<=[가-힣])\s+(?=[A-Za-z])/)]
}

export function matches(given: string, expected: string, short = false) {
  const accepted = short ? aliases(expected) : [expected]
  return accepted.some(name => normalize(given) === normalize(name))
}
