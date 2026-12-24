import lessons from './data/topics.json'

export type Topic = {
  id: string
  category: string
  title: string
  en: string
  level: 1 | 2 | 3
  importance: 1 | 2 | 3
  prereqs: string[]
  terms: Record<string, string>
  definition: string
  explanation: string
  background: string
  steps: string[]
  code: string
  example: string
  pros: string
  cons: string
  comparison: string
  myth: string
  question: string
  answer: string
  follow: string
  quiz: string
  options: string[]
  correct: number
  reason: string
  source: string
}

export const topics: Topic[] = lessons.map(({ level, importance, terms, ...lesson }) => {
  if ((level !== 1 && level !== 2 && level !== 3) ||
      (importance !== 1 && importance !== 2 && importance !== 3)) {
    throw new Error(`난이도 또는 중요도 오류: ${lesson.id}`)
  }
  return { ...lesson, level, importance, terms: Object.fromEntries(Object.entries(terms)) }
})
