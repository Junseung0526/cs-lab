import { expect, test } from 'vitest'
import { itinerary, tripHost } from './trip'

test('HTTPS 주소에서 도메인만 남긴다', () => {
  expect(tripHost('https://EXAMPLE.org:443/a?private=true#abc')).toBe('example.org')
  for (const input of ['https://user:pass@example.org','https://@example.org','http://example.org','javascript:foo','https://127.0.0.1','https://-bad.example','https://a.com:99999','https:///example.org']) {
    expect(tripHost(input)).toBeUndefined()
  }
})
test('캐시는 한 번의 왕복을 줄이고 SYN 유실은 재전송 대기를 더한다', () => {
  const base = itinerary(80,false,false)
  const cached = itinerary(80,true,false)
  const loss = itinerary(80,true,true)
  expect(base.at(-1)?.elapsed).toBe(4 * 80 + 28)
  expect(cached.at(-1)?.elapsed).toBe(3 * 80 + 28)
  expect(loss.at(-1)?.elapsed).toBe(3 * 80 + 1028)
  expect(loss.slice(0,4).map(x => x.route)).toEqual(['local','lost','up','down'])
})
