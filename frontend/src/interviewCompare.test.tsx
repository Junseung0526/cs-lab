import {renderToStaticMarkup} from 'react-dom/server'
import {expect,test} from 'vitest'
import {lookup} from './catalog'
import {initial} from './store'
import InterviewCompare from './InterviewCompare'

test('면접 주제별 질문을 보여 주고 첫 답변 전에는 예시를 숨긴다',()=>{
  for (const id of ['stack','tcp','rag']) {
    const html = renderToStaticMarkup(<InterviewCompare id={id}/>)
    expect(html).toContain(lookup(id)!.question)
    expect(html).not.toContain(lookup(id)!.answer)
    expect(html).toContain('60초')
  }
})

test('선택한 면접 주제의 이전 답변을 코드까지 그대로 표시하고 두 점검 수를 구분한다',()=>{
  const entries = initial.interviews
  initial.interviews = ['stack','tcp'].map((id,at)=>({
    at,mode:'답변 다시 말하기',report:id+' 기록',
    comparison:{id,before:'<code>초안</code>',after:'재답변',beforeChecks:[1],afterChecks:[0,1,2]}
  }))
  try {
    const html = renderToStaticMarkup(<InterviewCompare id="tcp"/>)
    expect(html).not.toContain('stack 기록')
    expect(html).toContain('tcp 기록')
    expect(html).toContain('&lt;code&gt;초안&lt;/code&gt;')
    expect(html).toContain('재답변')
    expect(html).toContain('자가 점검 1/3')
    expect(html).toContain('자가 점검 3/3')
  } finally {
    initial.interviews = entries
  }
})
