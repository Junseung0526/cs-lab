import { expect, test } from 'vitest'
import { distribute, limits } from './capacity'

test('순환 배분은 남은 요청을 앞에서부터 한 건씩 분배한다', () => {
  const result = distribute([true, false, true, true], 1202, false)
  expect(result.racks.map(r => r.served)).toEqual([400, 0, 400, 400])
  expect(result.errors).toBe(2)
})

test('장애 시에도 여유 용량을 활용하면 미션을 달성한다', () => {
  const online = [false, true, true, true]
  expect(distribute(online, 1500, false).errors).toBe(100)
  const result = distribute(online, 1500, true)
  expect(result.errors).toBe(0)
  expect(result.racks[0].served).toBe(0)
})

test('모든 장애 조합에서 최소 부하는 남은 용량까지 처리하고 초과분을 거절한다', () => {
  for (let mask = 0; mask < 32; mask++) {
    const online = limits.map((_, i) => !!(mask & (1 << i)))
    const capacity = limits.reduce((sum, value, i) => sum + (online[i] ? value : 0), 0)
    for (const requests of [0, 677, 1500, 3000]) {
      const { total, errors } = distribute(online, requests, true)
      expect(total).toBe(Math.min(requests, capacity))
      expect(total + errors).toBe(requests)
    }
  }
})
