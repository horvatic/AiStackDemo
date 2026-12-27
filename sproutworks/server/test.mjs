import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import {createApp,tools,prompts} from './index.mjs'
import {workflows} from './workflows.mjs'
import {build} from './evidence.mjs'

test('Godot fixtures, developer tools and isolated score storage',async t=>{
  const app=await createApp()
  const http=app.listen(0,'127.0.0.1')
  await once(http,'listening')
  const url='http://127.0.0.1:'+http.address().port
  const client=new Client({name:'sproutworks-test',version:'2.0.0'})
  t.after(async()=>{await client.close();http.close()})
  await client.connect(new StreamableHTTPClientTransport(new URL(url+'/mcp')))
  const {tools:list}=await client.listTools()
  assert.deepEqual(list.map(t=>t.name).sort(),Object.keys(tools).sort())
  const values={}
  for(const tool of list){
    assert.equal(tool.annotations.readOnlyHint,true)
    assert.equal(tool.annotations.destructiveHint,false)
    assert.deepEqual(Object.keys(tool.inputSchema.properties),[])
    const response=await client.callTool({name:tool.name,arguments:{}})
    assert(!response.isError,response.content[0].text)
    values[tool.name]=JSON.parse(response.content[0].text)
    if(build.web&&tool.name==='capture_test_scene')assert.equal(response.content[1].type,'image')
  }
  await t.test('Campaign, save migration, settings and mechanics',()=>{
    assert.equal(values.level_catalog.length,70)
    assert.equal(new Set(values.level_catalog.map(l=>l.region)).size,7)
    assert.equal(values.read_rules.language,'English only')
    assert.equal(values.project_map.engine,'game/flow.gd')
    assert.deepEqual(values.audit_rules.filter(c=>c.failures),[])
    assert(values.audit_rules.some(c=>c.cases===1024))
    assert.equal(values.get_performance_metrics.samples,1000)
    assert.deepEqual(values.validate_assets.missing,[])
    if(build.web)assert.equal(values.compare_screenshots.changedPixels,0)
  })
  await t.test('Resources, prompts and linked skills',async()=>{
    const resources=(await client.listResources()).resources
    assert.equal(resources.length,5)
    for(const {uri} of resources)assert((await client.readResource({uri})).contents[0].text)
    const templates=(await client.listPrompts()).prompts
    assert.equal(templates.length,Object.keys(prompts).length)
    for(const {name} of templates)assert((await client.getPrompt({name})).messages[0].content.text.includes('$garden-'))
    assert.equal(workflows[0].id,'garden-orientation')
    for(const w of workflows){
      const skill=await (await fetch(url+'/skills/'+w.id)).text()
      assert(skill.includes('name: '+w.id+'\n'))
    }
    const lab=await (await fetch(url+'/lab')).json()
    assert(lab.activity.some(a=>a.tool==='project_map'))
    assert.equal((await fetch(url+'/studio.html')).status,200)
    assert.equal((await fetch(url+'/guide')).status,200)
  })
  await t.test('Opt-in standings use in-memory test data',async()=>{
    const day=new Date().toISOString().slice(0,10)
    const post=(name,turns)=>fetch(url+'/scores',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,turns,day})})
    assert.equal((await post('Oak',0)).status,400)
    await post('Oak',19)
    await post('Oak',26)
    await post('Birch',13)
    assert.deepEqual(await (await fetch(url+'/scores')).json(),[{name:'Birch',turns:13},{name:'Oak',turns:19}])
  })
})
