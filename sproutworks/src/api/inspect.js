import {execFile} from 'node:child_process'
import {existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'

export const root = fileURLToPath(new URL('../../', import.meta.url))
export const godot = process.env.GODOT_BIN || (existsSync(root+'.tools/godot') ? root+'.tools/godot' : 'godot')

export async function inspect(project=root+"game") {
  // Exit 1 with a valid report means a rule failed. Surface that evidence to the debugger.
  const args = ['--headless','--path',project,'--script','res://tests/inspect.gd']
  const {stdout,stderr} = await promisify(execFile)(godot,args,{timeout:15000}).catch(error=>{
    if(error.code===1 && error.stdout.includes('SPROUTWORKS ')) return error
    throw error
  })
  const line = stdout.split('\n').find(row=>row.startsWith('SPROUTWORKS '))
  if(!line || stderr.includes('SCRIPT ERROR')) throw new Error(stderr || 'No diagnostic report from Godot')
  return JSON.parse(line.slice('SPROUTWORKS '.length))
}

if(import.meta.main){
  const report=await inspect()
  console.log(JSON.stringify(report,null,2))
  process.exitCode=report.audit.some(c=>c.failures) ? 1 : 0
}
