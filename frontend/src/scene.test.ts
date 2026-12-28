import {expect,test} from 'vitest'
import aiScene from './AiScenes'
import networkScene from './NetworkScenes'
import systemScene from './SystemScenes'
import {cpuFrames,labs,sortFrames} from './simulations'
import type {SceneInput} from './scene'

const builders = {
  array:systemScene,sort:systemScene,graph:systemScene,cpu:systemScene,memory:systemScene,
  tcp:networkScene,http:networkScene,dns:networkScene,balance:networkScene,
  deadlock:networkScene,index:networkScene,lock:networkScene,
  embedding:aiScene,attention:aiScene,agent:aiScene,mcp:aiScene,rag:aiScene,
} satisfies Record<Exclude<SceneInput['id'],'stack'>,typeof systemScene>

function scenes(id:keyof typeof builders,mode:number,frames=labs[id].run(mode===1)){
  return frames.map((_,step)=>builders[id]({id,mode,step,frames}))
}

test('17개 입체 실습의 두 모드에서 모든 단계의 물체, 연결, 이동 대상이 유효하다',()=>{
  const signatures=new Set<string>()
  for(const id of Object.keys(builders) as (keyof typeof builders)[]){
    const modes=[0,1].map(mode=>{
      const sequence=scenes(id,mode)
      for(const [step,{blocks,links=[],hint}] of sequence.entries()){
        const name=[id,mode,step].join('/')
        const keys=new Set(blocks.map(b=>b.key))
        expect(keys.size,name).toBe(blocks.length)
        expect(blocks.length,name).toBeGreaterThan(0)
        expect(hint.trim(),name).toBeTruthy()
        for(const b of blocks){
          expect([b.key,b.label,b.detail].every(v=>v.trim()),name).toBe(true)
          expect([b.x,b.y,b.z??0].every(Number.isFinite),name).toBe(true)
          expect([b.w??62,b.d??44,b.h??28].every(v=>Number.isFinite(v)&&v>0),name).toBe(true)
          if(b.jump!==undefined)expect(sequence[b.jump],name).toBeDefined()
        }
        for(const {from,to,width=3} of links){
          expect(keys.has(from)&&keys.has(to)&&from!==to,name).toBe(true)
          expect(Number.isFinite(width)&&width>0,name).toBe(true)
        }
      }
      const visuals=sequence.map(({blocks,links})=>JSON.stringify([blocks,links],(k,v)=>k==='detail'||k==='jump'?undefined:v))
      expect(new Set(visuals).size,id).toBeGreaterThan(1)
      return visuals
    })
    expect(modes[0],id).not.toEqual(modes[1])
    signatures.add(JSON.stringify(modes))
  }
  expect(signatures.size).toBe(17)
})

test('음수와 중복의 처음 순서를 지키고 CPU 유휴 시 실행 경로를 비운다',()=>{
  for(const mode of [0,1]){
    const sorted=scenes('sort',mode,sortFrames(!!mode,[5,-9,0,-9])).at(-1)!.blocks
    expect(sorted.map(b=>b.label)).toEqual(['-9','-9','0','5'])
    expect(sorted.map(b=>b.key)).toEqual(['bar1','bar3','bar2','bar0'])
    const jobs=[2,3,3].map(arrival=>({arrival,burst:1}))
    const cpu=scenes('cpu',mode,cpuFrames(!!mode,jobs))
    expect(cpu[2].links?.some(l=>l.flow)).toBe(false)
    expect(cpu[3].links?.find(l=>l.flow)?.from).toBe('A')
    expect(cpu.at(-1)?.blocks.find(b=>b.key==='C')?.detail).toContain('대기 1단위')
  }
})

test('유실된 SYN은 서버에 닿지 않고 순환 대기에서는 두 작업이 서로의 자원을 기다린다',()=>{
  const tcp=scenes('tcp',1)
  expect(tcp[1].links).toMatchObject([{from:'0',to:'packet',dashed:true}])
  expect(tcp[2].links).toMatchObject([{from:'0',to:'1',flow:true}])
  const waits=(mode:number)=>scenes('deadlock',mode).at(-1)!.links?.filter(l=>l.dashed)
  expect(waits(0)).toMatchObject([{from:'작업 1',to:'B'},{from:'작업 2',to:'A'}])
  expect(waits(1)).toHaveLength(0)
})

test('근거가 없는 RAG는 답변을 유보하고 어텐션은 질의에 따라 가장 굵은 연결과 가중합이 바뀐다',()=>{
  for(const mode of [0,1]){
    const rag=scenes('rag',mode).at(-1)!
    expect(rag.blocks.find(b=>b.key==='answer')?.label).toBe(mode?'유보':'0원')
    expect(rag.links?.some(l=>l.to==='answer'&&l.flow)).toBe(!mode)
    const attention=scenes('attention',mode).at(-1)!
    const paths=attention.links!.filter(l=>l.to==='sum')
    expect(paths.toSorted((a,b)=>b.width!-a.width!)[0].from).toBe('key'+mode)
    const weights=attention.blocks.filter(b=>b.key.startsWith('key')).map(b=>Number(b.label))
    expect(weights.reduce((sum,w)=>sum+w,0)).toBeCloseTo(1,2)
    const output=Number(attention.blocks.find(b=>b.key==='sum')?.label)
    expect(output).toBeCloseTo(2*weights[0]+4*weights[1]+weights[2],2)
  }
})
