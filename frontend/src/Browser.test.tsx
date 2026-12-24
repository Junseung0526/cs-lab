import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import StackScene from './StackScene'
import {topics} from './content'
import {labs} from './simulations'
import Diagram from './Diagram'
import Simulation from './Simulation'

test('강의별 SVG와 예측 질문을 렌더링할 수 있다',()=>{
 for(const topic of topics){
 const lab=Object.hasOwn(labs,topic.id)
 const html=renderToStaticMarkup(lab?<Simulation id={topic.id}/>:<Diagram topic={topic}/>)
 expect(html,topic.id).toContain('<svg')
 if(lab)expect(html).toContain('prediction-question')
 }
})
test('스택과 큐의 아홉 단계에서 모든 입력값이 한 번씩 표시된다',()=>{
 for(const queue of [false,true]){
 for(let step=0;step<9;step++){
 const html=renderToStaticMarkup(<StackScene step={step} queue={queue}/>)
 for(const letter of 'ABCD')expect(html.split('>'+letter+'</text>')).toHaveLength(2)
 }
 }
})
