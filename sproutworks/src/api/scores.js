import {existsSync,readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import express from 'express'
import {join} from 'node:path'

// Optional honor-system scores. This router is never registered as an MCP tool.
export function scores(app,directory){
  const path=directory && join(directory,'daily.json')
  if(directory)mkdirSync(directory,{recursive:true})
  let board=path && existsSync(path)?JSON.parse(readFileSync(path,'utf8')):{day:'',rows:[]}
  function today(){
    const day=new Date().toISOString().slice(0,10)
    if(day!==board.day)board={day,rows:[]}
    return board
  }
  app.get('/scores',(_,res)=>res.json(today().rows))
  app.post('/scores',express.json({limit:'1kb'}),(req,res)=>{
    const {name,day,turns}=req.body||{}
    if(typeof name!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9 ]{0,12}[a-zA-Z0-9]$/.test(name)
      ||day!==today().day||!Number.isInteger(turns)||turns<1||turns>99999)return res.sendStatus(400)
    const rows=board.rows.slice()
    const index=rows.findIndex(r=>r.name.toLowerCase()===name.toLowerCase())
    if(index<0)rows.push({name,turns})
    else if(turns<rows[index].turns)rows[index]={name,turns}
    const next={day,rows:rows.sort((a,b)=>a.turns-b.turns).slice(0,10)}
    if(path){
      writeFileSync(path+'.tmp',JSON.stringify(next))
      renameSync(path+'.tmp',path)
    }
    board=next
    res.json(board.rows)
  })
}
