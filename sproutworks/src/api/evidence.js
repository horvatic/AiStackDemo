import {readFile,access} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {root,godot} from './inspect.js'
import pkg from '../../package.json' with {type:'json'}
import lock from '../../package-lock.json' with {type:'json'}
import {existsSync} from 'node:fs'

export const architecture={
  Godot:'One GDScript engine powers the playable export and the isolated checks. JavaScript never decides whether a plant blooms.',
  Progress:'User storage holds stars, settings, designs and garden plots. MCP has no game controls or save access.',
  Scores:'The browser can post a nickname and daily turn count to the same local instance. The standalone HTTP router keeps ten daily entries.',
  Development:'Codex reads project guidance and skills on the host. The MCP service calls the web API. Only web runs Godot and stores check reports in PostgreSQL.',
  Verification:'The rendered comparison uses a fixed opening scene with animation and storage disabled. A person reviews changes to the baseline.'
}
export const rules={
  objective:'Water every target. Finish at or below par for three stars, within four extra turns for two, or complete the stage for one.',
  controls:'Click a pipe or use Tab and Enter. Undo and Redo cover up to 128 changes in a session. Reset keeps rewards.',
  flow:'Both adjacent openings must align. Only connected pipes carry water. Regional challenges add drains, frozen pipes, shade, pressure and recycling.',
  rewards:'Earn three seeds per first clear plus one per extra campaign star. Decorate 25 plots. A refund returns one seed.',
  language:'English only'
}
export const files={
  scene:'game/garden.gd',tiles:'game/tile.gd',engine:'game/flow.gd',content:'game/levels.gd',
  history:'game/round.gd',progress:'game/profile.gd',art:'game/landscape.gd',sounds:'game/sounds.gd',
  checks:'game/tests/inspect.gd',render:'game/tests/capture.gd',service:'src/api/server.js',standings:'src/api/scores.js',routes:'src/api/routes.js',database:'src/api/postgres.js'
}
export const project={...files,mcp:'src/mcp/server.js',tools:'src/mcp/tools.js',demo:'demo/walkthrough.js',skills:'.agents/skills',build:'docker compose up --build --wait',test:'docker compose exec -T mcp npm test'}
export const flags={campaign:true,daily:true,workshop:true,freePlay:true,leaderboard:'Web only, opt-in',language:'English',modelRequired:false}
export const build={version:pkg.version,node:process.version,platform:process.platform,arch:process.arch,packages:Object.keys(lock.packages).length-1,web:existsSync(root+'web/index.wasm')}
export async function assets(){
  const paths=[...Object.values(files),'game/garden.tscn','game/project.godot','game/export_presets.cfg','src/browser/GODOT-LICENSE.txt','src/browser/GODOT-COPYRIGHT.txt']
  if(build.web)paths.push('web/index.wasm','web/index.pck','web/index.html','web/index.js')
  const missing=[]
  for(const p of paths)try{await access(root+p)}catch{missing.push(p)}
  return {checked:paths.length,missing}
}

export async function render(){
  if(!existsSync('/usr/bin/xvfb-run')||!existsSync('/app/reference.png'))return {status:'Run the Compose image to capture the visual fixture.'}
  const args=['-a',godot,'--audio-driver','Dummy','--resolution','1200x800','--path',root+'game','--script','res://tests/capture.gd','--','--fixture']
  const {stdout,stderr}=await promisify(execFile)('xvfb-run',args,{timeout:25000})
  const row=stdout.split('\n').find(s=>s.startsWith('VISUAL '))
  if(!row||stderr.includes('ERROR:'))throw new Error('Godot fixture failed. Check the local rendering environment.')
  const data=JSON.parse(row.slice(7))
  return {...data,status:data.changedPixels===0?'Matches reference':'Review required',image:await readFile('/tmp/sprout-frame.png')}
}

export function release(report,visual,inventory){
  const gates=[
    ['Godot rule checks',report.audit.every(c=>!c.failures)],
    ['Campaign catalog',report.catalog.length===70],
    ['Required files',!inventory.missing.length],
    ['Web export',build.web],
    ['Visual comparison',visual.changedPixels===0]
  ].map(([label,pass])=>({label,pass}))
  return {gates,manual:['Keyboard and pointer playtest','Review accessibility and text fit','Check audio and save restoration on target devices'],automated:gates.every(g=>g.pass)}
}
