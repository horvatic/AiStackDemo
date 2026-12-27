import {writeFile} from 'node:fs/promises'
import {tools,prompts} from '../src/shared/diagnostics.js'
import {workflows} from '../src/shared/workflows.js'
import {architecture,build} from '../src/api/evidence.js'
import {inspect,root} from '../src/api/inspect.js'
const notes=process.argv.includes('--notes')
const report=await inspect()
const count=report.audit.reduce((n,c)=>n+c.cases,0)
const failures=report.audit.reduce((n,c)=>n+c.failures,0)
const text=notes?[
  '# Sproutworks '+build.version+' · local release candidate',
  '## Changes from the three-stage prototype',
  'The campaign now has '+report.catalog.length+' stages across seven regions. Players can earn stars, tend a garden, try daily challenges, enter local standings, or build a puzzle. The game includes history, accessibility settings and English controls.',
  'Dev Studio includes '+workflows.length+' skills, '+Object.keys(tools).length+' read-only tools and '+Object.keys(prompts).length+' prompts. Fixed-scene comparisons and isolated save checks accompany the game.',
  '## Verification',
  report.godot+' ran '+count+' rule checks with '+failures+' failures. Check the separate Node integration test and visual gate. Human playtesting of controls, audio, save restoration and difficulty is still required.'
]:[
  '# Sproutworks developer reference',
  'Generated from the local project. Use npm run docs to refresh.',
  '## Boundaries',...Object.entries(architecture).map(([n,s])=>'**'+n+'** '+s),
  '## MCP tools',...Object.entries(tools).map(([n,[s]])=>'**'+n+'** '+s),
  '## Agent skills','The labels describe what each Dev Studio example needs. You can review source with Docker stopped.',
  ...workflows.map(w=>'**[$'+w.id+'](../.agents/skills/'+w.id+'/SKILL.md)** · '+w.needs+' — '+w.outcome),
  '## MCP prompts',Object.keys(prompts).join(', '),
  '## Game checks',...report.audit.map(c=>c.name+' — '+(c.cases-c.failures)+' of '+c.cases+' passed')
]
const rendered=text.join('\n\n')+'\n'
if(process.argv.includes('--print'))process.stdout.write(rendered)
else await writeFile(root+'docs/'+(notes?'release':'reference')+'.md',rendered)
if(failures)process.exitCode=1
