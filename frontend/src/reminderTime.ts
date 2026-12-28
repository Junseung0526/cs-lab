import {day} from './store'

export function validTime(value:string|null):value is string {
  return !!value && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function dueToday(time:string|null,last:string|null,now:Date) {
  return validTime(time) && now.toTimeString().slice(0,5)===time && day(+now)!==last
}

export function reviewCalendar(time:string,appURL:string,now=new Date()) {
  if(!validTime(time)) throw new Error('복습 시간을 확인해 주세요.')
  const date=new Date(now)
  if(time<=now.toTimeString().slice(0,5)) date.setDate(date.getDate()+1)
  const start=day(+date).replaceAll('-','')+'T'+time.replace(':','')+'00'
  const stamp=now.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  const app=new URL(appURL)
  const url=app.origin+app.pathname+'#/cards'
  // 시간대가 바뀌어도 기기 현지 시각을 따르도록 시작 시간에는 시간대를 지정하지 않는다.
  return [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CS Lab//Review//KO','BEGIN:VEVENT',
    'UID:daily-review-'+time.replace(':','')+'@cs-lab','DTSTAMP:'+stamp,
    'DTSTART:'+start,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:CS Lab 복습',
    'URL:'+url,'DESCRIPTION:'+url.replace(/[\\;,]/g,'\\$&'),
    'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:CS Lab 복습',
    'END:VALARM','END:VEVENT','END:VCALENDAR',''
  ].map(line=>line.replace(/(.{74})(?=.)/g,'$1\r\n ')).join('\r\n')
}
