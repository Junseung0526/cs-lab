import {expect,test} from 'vitest'
import {collect,projects,readFeed,markRelease,releaseLists} from './releases'
import {lookup} from './catalog'
import {schema,initial} from "./store"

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

test('읽음과 저장은 버전별로 독립적이며 이전 버전은 수집 실패 때도 열린다',async()=>{
  const repo=projects[0].repo
  const v1=await collect(undefined,async name=>name===repo?release(repo):null,first)
  const v2=await collect(v1,async name=>name===repo?release(repo,'v2'):null,second)
  const old=releaseLists(v1).unread[0]
  const saved=markRelease(undefined,{...old,saved:true})
  expect(releaseLists(v1,saved).unread).toHaveLength(1)
  const read=markRelease(saved,{...saved[0],read:true})
  expect(releaseLists(v1,read).unread).toHaveLength(0)
  expect(releaseLists(v2,read).unread[0].release.tag_name).toBe('v2')
  expect(releaseLists(null,read).saved[0].release.tag_name).toBe('v1')
  const unmarked=markRelease(read,{...read[0],saved:false})
  expect(releaseLists(v1,unmarked).saved).toHaveLength(0)
  expect(releaseLists(v1,unmarked).unread).toHaveLength(0)
  expect(markRelease(unmarked,old)).toEqual([])
})

test('기존 백업과 저장한 릴리스 목록을 복구하고 위조 주소와 중복을 거부한다',async()=>{
  const feed=await collect(undefined,async repo=>release(repo),first)
  const entry={release:feed.items[0],read:false,saved:true}
  const backup={...initial,releases:[entry]}
  expect(schema.strict().parse(initial)).toEqual(initial)
  expect(schema.strict().parse(JSON.parse(JSON.stringify(backup)))).toEqual(backup)
  expect(schema.safeParse({...initial,releases:[entry,{...entry,read:true}]}).success).toBe(false)
  for(const html_url of ['https://github.com.example/','javascript:alert(1)',feed.items[1].html_url]){
    const bad={...entry,release:{...entry.release,html_url}}
    expect(schema.safeParse({...initial,releases:[bad]}).success).toBe(false)
  }
})
