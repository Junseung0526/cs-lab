import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'

test('설치 경로와 오프라인 첫 진입, 미방문 실습, 캘린더 파일을 확인한다',async({page,context})=>{
  await page.setViewportSize({width:320,height:780})
  await page.goto('./')
  const manifest=await page.evaluate(async()=>{
    const url=document.querySelector<HTMLLinkElement>('link[rel=manifest]')!.href
    const data=await (await fetch(url)).json()
    return {display:data.display,start:new URL(data.start_url,url).pathname,scope:new URL(data.scope,url).pathname}
  })
  expect(manifest).toEqual({display:'standalone',start:'/cs-lab/',scope:'/cs-lab/'})
  await page.getByRole('link',{name:'앱 설치와 복습 알림'}).click()
  await expect(page.getByText('오프라인 학습 준비 완료')).toBeVisible({timeout:15000})
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  const time=page.getByLabel('매일 복습 시간')
  await time.fill('07:35')
  await context.setOffline(true)
  await page.reload()
  await expect(time).toHaveValue('07:35')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:/캘린더에 추가/}).click()])
  const file=await readFile(await download.path(),'utf8')
  expect(file).toMatch(/T073500\r\nDURATION:PT15M/)
  expect(file).toContain('/cs-lab/#/cards')
  expect(file).toContain('BEGIN:VALARM')
  await page.goto('./#/journey')
  await expect(page.getByRole('button',{name:'여행 시작'})).toBeVisible()
  await page.goto('./#/topic/stack')
  await page.getByRole('button',{name:'학습 완료',exact:true}).click()
  await page.reload()
  await expect(page.getByRole('button',{name:'완료 취소'})).toBeVisible()
})

test('명시적으로 켠 알림만 예약하고 같은 날짜에는 한 번만 호출한다',async({page})=>{
  // 실제 기기에는 알림을 보내지 않는다.
  await page.addInitScript(()=>{
    let permission='default'
    Object.defineProperty(Notification,'permission',{get:()=>permission})
    Notification.requestPermission=async()=>{permission='granted';return 'granted'}
    ServiceWorkerRegistration.prototype.showNotification=async title=>{
      sessionStorage.setItem('notified',JSON.stringify([...JSON.parse(sessionStorage.getItem('notified')??'[]'),title]))
    }
  })
  await page.goto('./#/settings')
  await expect(page.getByText('오프라인 학습 준비 완료')).toBeVisible({timeout:15000})
  await page.clock.setFixedTime(new Date('2026-01-15T07:35:02Z'))
  const time=await page.evaluate(()=>new Date().toTimeString().slice(0,5))
  await page.getByLabel('매일 복습 시간').fill(time)
  expect(await page.evaluate(()=>Notification.permission)).toBe('default')
  await page.getByRole('button',{name:'알림 켜기'}).click()
  const sent=()=>page.evaluate(()=>JSON.parse(sessionStorage.getItem('notified')??'[]'))
  await expect.poll(sent).toEqual(['CS Lab 복습 시간'])
  await page.reload()
  await page.getByRole('button',{name:'알림 테스트'}).click()
  await expect.poll(sent).toEqual(['CS Lab 복습 시간','CS Lab 알림 테스트'])
  await page.getByRole('button',{name:'알림 끄기'}).click()
  await page.reload()
  await expect(page.getByRole('button',{name:'알림 켜기'})).toBeVisible()
})
