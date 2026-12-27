import {readFile} from 'node:fs/promises'
import express from 'express'
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {StreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import {inspect,root} from './inspect.mjs'
import {architecture,assets,build,flags,project,release,render,rules} from './evidence.mjs'
import {workflows} from './workflows.mjs'
import {scores} from './scores.mjs'

export const tools={
  project_map:['Locate game and server files and verification commands.',()=>project],
  get_project_architecture:['Explain ownership and developer data flows.',()=>architecture],
  read_rules:['Read mechanics and controls for onboarding.',()=>rules],
  level_catalog:['Inspect aggregate campaign content without layouts.',s=>s.report.catalog],
  audit_rules:['Run headless Godot checks.',s=>s.report.audit],
  get_build_info:['Identify the running build and platform.',s=>({...build,godot:s.report.godot})],
  get_test_results:['Read the most recent rule results.',s=>s.report.audit],
  get_error_logs:['List sanitized diagnostic failures from this process.',s=>s.errors],
  get_performance_metrics:['Read timings and static memory of isolated Godot checks.',s=>({...s.report.metrics,meanFrameMs:s.visual.meanFrameMs??null})],
  capture_test_scene:['Render the fixed opening fixture without player data.',s=>s.visual],
  compare_screenshots:['Compare the current fixture against the reviewed 1200×800 reference.',s=>s.visual],
  validate_levels:['Check campaign coverage, reachability and generated puzzles.',s=>({stages:s.report.catalog.length,checks:s.report.audit})],
  validate_assets:['Check game files and exported assets.',s=>s.inventory],
  get_feature_flags:['Describe shipped features and availability.',()=>flags],
  get_architecture_decisions:['Read project decision records.',()=>architecture],
  get_release_readiness:['Summarize automated gates and outstanding human review.',s=>release(s.report,s.visual,s.inventory)]
}
export const prompts={onboard:0,review:6,performance:7,visual:8,release:14,diagnose:4}
export async function createApp({scoreDir}={}){
  const state={report:await inspect(),inventory:await assets(),activity:[],errors:[],visual:{status:'Not captured'}}
  const guide=await readFile(root+'AGENTS.md','utf8')
  const skills={}
  for(const {id} of workflows)skills[id]=await readFile(root+'.agents/skills/'+id+'/SKILL.md','utf8')
  let checking,capturing,png
  const log=(tool,result)=>{state.activity.unshift({tool,result,time:new Date().toISOString()});state.activity.length=Math.min(30,state.activity.length)}
  const recordError=name=>{state.errors.unshift({name,time:new Date().toISOString(),message:'Diagnostic did not complete. Run the matching local check.'});state.errors.length=Math.min(20,state.errors.length)}
  async function capture(){
    const {image,...visual}=await render()
    png=image
    state.visual=visual
  }
  await capture().catch(()=>recordError('capture_test_scene'))
  const app=express()
  app.use((req,res,next)=>{
    if(!['127.0.0.1','localhost'].includes(req.hostname)||
      (req.headers.origin && req.headers.origin!=='http://'+req.headers.host))return res.sendStatus(403)
    res.set('Cache-Control','no-store')
    next()
  })
  scores(app,scoreDir)
  app.get('/health',(_,res)=>res.json({godot:state.report.godot}))
  app.get('/lab',(_,res)=>res.json({...state.report,build,architecture,flags,workflows,activity:state.activity,errors:state.errors,
    inventory:state.inventory,visual:state.visual,release:release(state.report,state.visual,state.inventory),tools:Object.keys(tools)}))
  app.get('/frame.png',(_,res)=>png?res.type('png').send(png):res.sendStatus(404))
  app.get('/reference.png',(_,res)=>res.sendFile(build.web?'/app/reference.png':root+'docs/greenhouse.png'))
  app.post('/mcp',express.json({limit:'128kb'}),async(req,res)=>{
    const server=new McpServer({name:'sproutworks',version:build.version})
    for(const [name,[description,select]] of Object.entries(tools)){
      server.registerTool(name,{description,inputSchema:{},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},async()=>{
        try{
          if(['level_catalog','audit_rules','validate_levels','get_performance_metrics','get_release_readiness'].includes(name)){
            checking??=inspect().then(r=>{state.report=r}).finally(()=>{checking=undefined})
            await checking
          }
          if(['compare_screenshots','capture_test_scene'].includes(name)){
            capturing??=capture().finally(()=>{capturing=undefined})
            await capturing
          }
          const value=select(state)
          const content=[{type:'text',text:JSON.stringify(value)}]
          if(name==='capture_test_scene'&&png)content.push({type:'image',mimeType:'image/png',data:png.toString('base64')})
          log(name,'Returned')
          return {content}
        }catch{
          recordError(name)
          log(name,'Failed')
          return {isError:true,content:[{type:'text',text:'The local diagnostic failed. Inspect the container test output.'}]}
        }
      })
    }
    const resources={guidance:()=>guide,architecture:()=>architecture,rules:()=>rules,tests:()=>state.report.audit,skills:()=>workflows}
    for(const [name,select] of Object.entries(resources)){
      server.registerResource(name,'sproutworks://project/'+name,{mimeType:name==='guidance'?'text/markdown':'application/json'},async uri=>{
        log('resource/'+name,'Read')
        return {contents:[{uri:uri.href,text:name==='guidance'?guide:JSON.stringify(select())}]}
      })
    }
    for(const [name,i] of Object.entries(prompts)){
      const w=workflows[i]
      server.registerPrompt(name,{description:w.title},async()=>{
        log('prompt/'+name,'Requested')
        return {messages:[{role:'user',content:{type:'text',text:'Use $'+w.id+'. '+w.task}}]}
      })
    }
    const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true})
    res.on('close',()=>server.close())
    await server.connect(transport)
    await transport.handleRequest(req,res,req.body)
  })
  app.all('/mcp',(_,res)=>res.sendStatus(405))
  app.get('/guide',(_,res)=>res.type('text/plain').send(guide))
  for(const [name,text] of Object.entries(skills))app.get('/skills/'+name,(_,res)=>res.type('text/plain').send(text))
  app.use(express.static(root+'server/public'))
  app.use(express.static(root+'web'))
  app.get('/',(_,res)=>res.redirect('/studio.html'))
  return app
}
if(import.meta.main){
  const app=await createApp({scoreDir:process.env.SCORE_DIR})
  app.listen(5178,process.env.BIND_ADDRESS||'127.0.0.1',()=>console.log('Sproutworks Dev Studio on http://127.0.0.1:5178/studio.html'))
}
