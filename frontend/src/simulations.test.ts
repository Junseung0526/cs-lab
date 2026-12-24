import { expect, test } from 'vitest'
import predictions from './data/predictions.json'
import { labs } from './simulations'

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
