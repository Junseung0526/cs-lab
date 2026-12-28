import {expect,test} from 'vitest'
import {dueToday,reviewCalendar,validTime} from './reminderTime'

test('현지 시각의 첫 알림만 보내고 같은 날 변경한 시간에는 건너뛴다',()=>{
  const now=new Date(2026,11,31,23,59,33)
  expect(dueToday('23:59',null,now)).toBe(true)
  expect(dueToday('23:59','2026-12-31',now)).toBe(false)
  expect(dueToday('23:59','2026-12-30',now)).toBe(true)
  expect(dueToday('00:00',null,now)).toBe(false)
  expect(dueToday('00:00','2026-12-31',new Date(2027,0,1))).toBe(true)
})

test('일정을 생성할 때 주소의 경로와 검색어는 제외하고 매일 15분을 예약한다',()=>{
  const now=new Date(2026,11,31,9,0)
  const ics=reviewCalendar('09:15','https://example.org/cs-lab/?private=1#/home',now)
  expect(ics).toContain('DTSTART:20261231T091500\r\nDURATION:PT15M\r\nRRULE:FREQ=DAILY')
  expect(ics).toContain('URL:https://example.org/cs-lab/#/cards')
  expect(ics).not.toContain('private')
  expect(ics).toContain('BEGIN:VALARM\r\nACTION:DISPLAY\r\nTRIGGER:PT0M')
  expect(ics).toMatch(/END:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n$/)
  expect(reviewCalendar('09:00','https://example.org',now)).toContain('DTSTART:20270101T090000')
})

test('잘못된 시각과 줄바꿈을 통한 일정 필드 삽입을 거절한다',()=>{
  for(const value of ['24:00','00:60','7:00','07:00\r\nEND:VEVENT','']){
    expect(validTime(value)).toBe(false)
    expect(()=>reviewCalendar(value,'https://example.org')).toThrow()
  }
})

test('긴 복습 주소를 일정 형식에 맞춰 접고 설명에 쓰는 특수 문자를 이스케이프한다',()=>{
  const path='https://example.org/'+'a'.repeat(130)+';,/'
  const ics=reviewCalendar('20:00',path)
  expect(ics.split('\r\n').every(line=>new TextEncoder().encode(line).length<=75)).toBe(true)
  const unfolded=ics.replaceAll('\r\n ','')
  expect(unfolded).toContain('URL:'+path+'#/cards')
  expect(unfolded).toContain('DESCRIPTION:'+path.replace(';,','\\;\\,')+'#/cards')
})
