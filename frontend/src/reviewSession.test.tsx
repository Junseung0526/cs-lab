import {renderToStaticMarkup} from 'react-dom/server'
import {afterEach,describe,expect,it} from 'vitest'
import ReviewSession from './ReviewSession'
import {initial,type Data} from './store'

const previous={...initial}
const mistake=(id:string,question:string):Data['attempts'][number]=>({
  id,question,answer:'틀린 답',at:1,kind:'객관식',correct:false,
})

afterEach(()=>Object.assign(initial,previous))

describe('15분 오답 복습',()=>{
  it('해결한 오답은 추천하지 않는다',()=>{
    Object.assign(initial,{attempts:[mistake('stack','스택 질문')],wrong:{stack:{resolved:true,reason:''}}})
    const html=renderToStaticMarkup(<ReviewSession id="stack"/>)
    expect(html).toContain('복습할 오답이 없어요')
    expect(html).toContain('href="#/quiz"')
  })

  it('지정 주제를 우선하고 앞선 오답 메모를 노출하는 대신 HTML로 실행하지 않는다',()=>{
    Object.assign(initial,{
      attempts:[mistake('stack','이전 스택 질문'),mistake('rag','최신 RAG 질문')],
      wrong:{stack:{resolved:false,reason:'<script>혼동한 이유</script>'},rag:{resolved:false,reason:''}},
    })
    const explicit=renderToStaticMarkup(<ReviewSession id="stack"/>)
    expect(explicit).toContain('이전 스택 질문')
    expect(explicit).toContain('&lt;script&gt;혼동한 이유&lt;/script&gt;')
    expect(explicit).toContain('15:00')
    expect(explicit).toContain('오답 원인 선택')
    expect(renderToStaticMarkup(<ReviewSession/>)).toContain('최신 RAG 질문')
  })
})
