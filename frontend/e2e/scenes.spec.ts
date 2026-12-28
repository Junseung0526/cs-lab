import {test,expect} from '@playwright/test'
import {labs} from '../src/simulations'

test('17개 입체 실습의 모드와 단계 전환, 모바일 상세 보기',async({page})=>{
  test.setTimeout(90000)
  const errors:string[]=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.setViewportSize({width:375,height:830})
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const [id,lab] of Object.entries(labs)){
    if(id==='stack')continue
    await page.goto('./#/lab/'+id)
    const labView=page.getByRole('region',{name:lab.name,exact:true})
    const stage=labView.getByRole('group',{name:'입체 실습 장면'})
    for(const [index,mode] of lab.modes.entries()){
      await labView.getByRole('button',{name:mode,exact:true}).click()
      await expect(stage).toBeVisible()
      const slider=labView.getByRole('slider',{name:'실행 단계'})
      await slider.press('End')
      const length=lab.run(index===1).length
      await expect(labView.locator('.sim-caption b')).toHaveText(length+' / '+length)
      const block=stage.getByRole('button').first()
      await block.press('Enter')
      await expect(block).toHaveAttribute('aria-pressed','true')
      await expect(labView.locator('.scene-note-bar span')).not.toBeEmpty()
      expect(await stage.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),id).toBeLessThanOrEqual(1)
    }
  }
  expect(errors).toEqual([])
})

test('회전, 방문 단계로 이동, 도표 전환, 재생 중 선택',async({page})=>{
  await page.goto('./#/lab/graph')
  const stage=page.locator('.space')
  const bounds=await stage.boundingBox()
  const x=bounds!.x+50,y=bounds!.y+50
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+120,y,{steps:5})
  await page.mouse.up()
  const yaw=page.getByLabel('시점 회전')
  await expect(yaw).not.toHaveValue('-9')
  await page.getByRole('button',{name:'시점 복원'}).click()
  await expect(yaw).toHaveValue('-9')
  await stage.getByRole('button',{name:/^D ·/}).click()
  await page.getByRole('button',{name:'4단계로 이동'}).click()
  await expect(page.locator('.sim-caption b')).toHaveText('4 / 8')
  await page.getByRole('button',{name:'도표',exact:true}).click()
  await expect(page.locator('.sim-tree')).toBeVisible()
  await page.getByRole('button',{name:'3D',exact:true}).click()
  await expect(page.locator('.sim-caption b')).toHaveText('4 / 8')
  await page.getByRole('button',{name:'재생',exact:true}).click()
  await stage.getByRole('button',{name:/^B ·/}).click()
  await expect(page.getByRole('button',{name:'재생',exact:true})).toBeVisible()
})

test('기술 트렌드를 읽고 저장한 뒤 버전 변경과 새로고침을 거쳐도 보관한다',async({page})=>{
  let tag='v1'
  const time='2026-01-05T00:00:00Z'
  await page.route('**/releases.json',route=>route.fulfill({json:{attemptedAt:time,items:[{
    repo:'vitejs/vite',tag_name:tag,checkedAt:time,published_at:time,
    html_url:'https://github.com/vitejs/vite/releases/tag/'+tag,
  }]}}))
  await page.goto('./')
  const preview=page.locator('main a[href="#/trends"]')
  await expect(preview).toContainText('Vite v1')
  await preview.click()
  await page.getByRole('button',{name:'Vite v1 저장'}).click()
  await page.getByRole('button',{name:'Vite v1 읽음으로 표시'}).click()
  await expect(page.getByRole('button',{name:'안 읽음 0'})).toBeVisible()
  tag='v2'
  await page.reload()
  await page.getByRole('button',{name:'안 읽음 1'}).click()
  await expect(page.getByRole('link',{name:/Vite v2/})).toBeVisible()
  await page.getByRole('button',{name:'저장 1'}).click()
  await expect(page.getByRole('link',{name:/Vite v1/})).toBeVisible()
  await page.getByRole('button',{name:'Vite v1 저장 해제'}).click()
  await expect(page.getByRole('button',{name:'저장 0'})).toBeVisible()
})
