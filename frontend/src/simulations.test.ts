import { expect, test } from 'vitest'
import predictions from './data/predictions.json'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Simulation from './Simulation'
import { cpuFrames, labs, parseJobs, parseSort, sortFrames } from './simulations'

test('18개 실습의 두 모드 모두 단계와 선택 위치가 올바르다', () => {
  expect(Object.keys(labs)).toHaveLength(18)
  for (const lab of Object.values(labs)) {
    const first = lab.run(false)
    const second = lab.run(true)
    expect(first, lab.name).not.toEqual(second)
    for (const frames of [first, second]) {
      expect(frames.length).toBeGreaterThan(1)
      for (const { caption, rows } of frames) {
        expect(caption).toBeTruthy()
        expect(rows.length).toBeGreaterThan(0)
        for (const { focus, cells } of rows) {
          for (const index of focus) expect(cells[index], lab.name).toBeDefined()
        }
      }
    }
  }
})

test('입출력과 순회 순서, 정렬 결과가 알고리즘에 맞는다', () => {
  for (const alternate of [false, true]) {
    expect(labs.stack.run(alternate).at(-1)?.rows.at(-1)?.cells.join('')).toBe(alternate ? 'ABCD' : 'DCBA')
    expect(labs.graph.run(alternate).at(-1)?.rows.at(-1)?.cells.join('')).toBe(alternate ? 'ABCDEFG' : 'ABDECFG')
    expect(labs.sort.run(alternate).at(-1)?.rows[0].cells).toEqual([1, 2, 3, 4, 5])
    expect(labs.array.run(alternate).at(-1)?.rows[0].cells.join('')).toBe('ABXCD')
    expect(labs.lock.run(alternate).at(-1)?.rows[0].cells).toEqual([alternate ? 12 : 11])
    expect(labs.memory.run(alternate).at(-1)?.rows[1].cells).toEqual(alternate ? [1, 4, 2] : [4, 1, 2])
  }
})

test('예측 문제의 정답과 설명에 해당하는 실행 화면이 두 모드에 모두 있다',()=>{
  expect(Object.keys(predictions).sort()).toEqual(Object.keys(labs).sort())
  for(const [id,lab] of Object.entries(labs)){
    const [question,options,answers,steps,reasons]=predictions[id as keyof typeof labs] as [string,string[],number[],number[],string[]]
    expect(question).toBeTruthy()
    expect(new Set(options).size).toBe(3)
    for(const mode of [0,1]){
      expect(options[answers[mode]]).toBeTruthy()
      expect(steps[mode]).toBeGreaterThan(0)
      expect(lab.run(mode===1)[steps[mode]].caption).toBeTruthy()
      expect(reasons[mode]).toBeTruthy()
    }
  }
})

test('직접 입력한 음수와 중복을 보존하고 배열 범위와 형식을 검증한다', () => {
  const input = parseSort(' 99, -99  0, 12, -99 ')!
  expect(input).toEqual([99, -99, 0, 12, -99])
  for (const mode of [false, true]) {
    expect(sortFrames(mode, input).at(-1)?.rows[0].cells).toEqual([-99,-99,0,12,99])
    expect(input).toEqual([99, -99, 0, 12, -99])
  }
  for (const invalid of ['', '1', '1,', '1,,2', '1 2 3 4 5 6 7 8 9', '0,100', '0,-100', '1,2.5', '1,Infinity']) {
    expect(parseSort(invalid)).toBeUndefined()
  }
})

test('CPU는 유휴 시간, 동시 도착과 라운드 로빈 경계 도착을 반영한다', () => {
  const jobs = parseJobs(['2','3','3'], ['3','2','1'])!
  const order = (rr: boolean, input?: typeof jobs) => cpuFrames(rr, input).at(-1)?.rows[1].cells.join('')
  expect(order(false, jobs)).toBe('쉼쉼AAABBC')
  expect(order(true, jobs)).toBe('쉼쉼ABCABA')
  expect(order(false, parseJobs(['3','0','6'], ['1','1','1']))).toBe('B쉼쉼A쉼쉼C')
  expect(order(false)).toBe('AAAABBC')
  expect(order(true)).toBe('ABCABAA')
  for (const invalid of ['-1', '10', '1.5', '', 'abc']) {
    expect(parseJobs(['0',invalid,'0'], ['1','1','1'])).toBeUndefined()
    expect(parseJobs(['0','0','0'], ['1',invalid,'1'])).toBeUndefined()
  }
  expect(parseJobs(['0','0','0'], ['1','0','1'])).toBeUndefined()
})

test('복습은 시작 단계를 범위 안에 맞추고 실습 입력과 예측은 숨긴다', () => {
  for (const id of ['sort','cpu'] as const) {
    const last = labs[id].run(false).length - 1
    for (const [startStep, expected] of [[-1,0], [2,2], [99,last]]) {
      const html = renderToStaticMarkup(createElement(Simulation, {id, startStep, practiceOnly:true}))
      expect(html).not.toContain('prediction-question')
      expect(html).not.toContain('sim-inputs')
      expect(html).toContain(`<b>${expected + 1} / ${last + 1}</b>`)
    }
  }
})
