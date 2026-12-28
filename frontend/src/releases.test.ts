import {expect,test} from 'vitest'
import {collect,projects,readFeed} from './releases'
import {lookup} from './catalog'

const first='2025-01-03T12:00:00Z'
const second='2025-01-04T12:00:00Z'
const release=(repo:string,tag='v1')=>({
  draft:false,prerelease:false,tag_name:tag,html_url:'https://github.com/'+repo+'/releases/tag/'+tag,
  published_at:tag==='v1'?'2025-01-01T00:00:00Z':'2025-01-02T00:00:00Z',
})

test('공식 릴리스마다 현재 강의를 연결하고 실패한 항목의 이전 확인 시각을 보존한다',async()=>{
  for (const project of projects) expect(lookup(project.topic)).toBeDefined()
  const old=await collect(undefined,async repo=>release(repo),first)
  expect(old.items).toHaveLength(projects.length)
  const updated=await collect(old,async repo=>repo===projects[2].repo?release(repo,'v2'):null,second)
  expect(updated.items[0]).toMatchObject({tag_name:'v2',checkedAt:second})
  expect(updated.items[1]).toMatchObject({tag_name:'v1',checkedAt:first})
  const failed=await collect(old,async()=>{throw new Error('network')},second)
  expect(failed.items).toEqual(old.items)
  expect(failed.attemptedAt).toBe(second)
})

test('위조 링크, 잘못된 날짜, 미리 보기, 과도하게 큰 파일과 중복을 거부한다',async()=>{
  const {repo}=projects[0]
  for (const bad of [{html_url:'https://github.com.example/'},{html_url:release(projects[1].repo).html_url},
    {published_at:'2025-02-30'},{published_at:second},{prerelease:true},{draft:true},{tag_name:'../main'}]){
    const feed=await collect(undefined,async id=>id===repo?{...release(repo),...bad}:null,first)
    expect(feed.items).toEqual([])
  }
  const feed=await collect(undefined,async id=>id===repo?release(id):null,first)
  expect(await readFeed(Response.json(feed))).toEqual(feed)
  const item=feed.items[0]
  await expect(readFeed(Response.json({...feed,items:[item,item]}))).rejects.toThrow()
  await expect(readFeed(Response.json({...feed,items:[{...item,repo:'other/project'}]}))).rejects.toThrow()
  await expect(readFeed(Response.json({...feed,padding:'x'.repeat(16384)}))).rejects.toThrow('크기')
})
