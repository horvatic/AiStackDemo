const $=id=>document.getElementById(id)
const row=(name,value)=>'<div class="row"><span>'+name+'</span><b>'+value+'</b></div>'
let latest,frameId
for(const b of document.querySelectorAll('#tabs button'))b.onclick=()=>{
  for(const option of document.querySelectorAll('#tabs button')){
    option.setAttribute('aria-pressed',option===b)
    $(option.dataset.tab).hidden=option!==b
  }
}
function workflow(w,first=false){
  const card=document.createElement(first?'div':'details')
  const text='Use $'+w.id+'. '+w.task
  card.className='card'
  card.innerHTML=(first?'<small>FIRST DAY / 02</small><h3>'+w.title+'</h3>':'<summary>'+w.title+'<small class="needs">'+w.needs+'</small></summary>')+
    '<p>'+w.outcome+'</p><p class="prompt">Use <code>$'+w.id+'</code>. '+w.task+'</p><button class="primary">Copy prompt</button>　<a href="/skills/'+w.id+'" target="_blank">Read skill ↗</a>'
  const b=card.querySelector('button')
  b.onclick=async()=>{
    try{await navigator.clipboard.writeText(text);b.textContent='Copied'}
    catch{b.textContent='Select the text above'}
    setTimeout(()=>b.textContent='Copy prompt',1800)
  }
  return card
}
function showLevels(){
  $('levels').innerHTML=latest.catalog.filter(l=>l.region===$('region').value)
    .map(l=>row(l.number+'. '+l.name,l.plants+' plants · par '+l.par)).join('')
}
function start(lab){
  $('orientation').append(workflow(lab.workflows[0],true))
  $('architecture').innerHTML=Object.entries(lab.architecture).map(([k,v])=>'<strong>'+k+'</strong><p>'+v+'</p>').join('')
  for(const w of lab.workflows)$('workflows').append(workflow(w))
  $('search').oninput=()=>{for(const el of $('workflows').children)el.hidden=!el.textContent.toLowerCase().includes($('search').value.toLowerCase())}
  for(const name of new Set(lab.catalog.map(l=>l.region)))$('region').add(new Option(name,name))
  $('region').onchange=showLevels
  $('manual').innerHTML=lab.release.manual.map(m=>'<label><input type="checkbox"> '+m+'</label>').join('')+'<p>Checklist for this browser session only.</p>'
}
$('audit').onclick=async()=>{
  const button=$('audit')
  button.disabled=true
  button.textContent='Checking…'
  try{
    const response=await fetch('/api/checks',{method:'POST'})
    if(!response.ok)throw new Error()
    await refresh(false)
    button.textContent='Run checks'
  }catch{
    button.textContent='Check failed · Retry'
  }finally{
    button.disabled=false
  }
}
async function refresh(poll=true){
  try{
    const lab=await (await fetch('/api/lab')).json()
    if(!latest)start(lab)
    latest=lab
    $('summary').innerHTML=row('Build',lab.build.version)+row('Godot',lab.godot.split('-')[0])+row('MCP tools',lab.tools.length)+row('Skills',lab.workflows.length)
    $('run').textContent='Run #'+lab.run.id+' · '+lab.run.checkedAt.slice(11,19)+' UTC'
    $('checks').innerHTML=lab.audit.map(c=>row(c.name,(c.cases-c.failures)+' / '+c.cases)).join('')
    showLevels()
    $('events').innerHTML=lab.activity.slice(0,8).map(a=>row(a.tool,a.result+' · '+a.time.slice(11,19)+' UTC')).join('')||'Waiting for the first MCP call.'
    $('errors').innerHTML=lab.errors.map(e=>row(e.name,e.message)).join('')||'No diagnostic errors recorded.'
    $('gates').innerHTML=lab.release.gates.map(g=>row(g.label,g.pass?'Passed':'Review')).join('')+row('Files checked',lab.inventory.checked)+row('Locked packages',lab.build.packages)
    const v=lab.visual,m=lab.metrics
    $('comparison').textContent=v.status+(v.changedPixels>=0?' · '+v.changedPixels+' changed pixels at '+v.width+' × '+v.height:'')
    if(frameId!==v.meanFrameMs){frameId=v.meanFrameMs;$('frame').src='/api/frame.png?t='+Date.now()}
    $('metrics').innerHTML=row('Average flow check ('+m.samples+' samples)',m.meanFlowUs.toFixed(2)+' µs')+row('Average frame',v.meanFrameMs?v.meanFrameMs.toFixed(2)+' ms':'Unavailable')+row('Static memory',(m.staticBytes/1048576).toFixed(2)+' MiB')+row('Peak memory',(m.peakBytes/1048576).toFixed(2)+' MiB')
  }catch{$('summary').textContent='Disconnected. Check Docker Compose.'}
  if(poll)setTimeout(refresh,2500)
}
refresh()
