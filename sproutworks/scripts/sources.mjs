import lock from '../package-lock.json' with {type:'json'}
import assert from 'node:assert/strict'

const packages=Object.entries(lock.packages).filter(([path])=>path)
for(const [path,entry] of packages){
  const source=new URL(entry.resolved)
  assert(source.origin==='https://registry.npmjs.org' && !source.username && !source.password,
    'Unexpected package source for '+path)
  assert.match(entry.integrity,/^sha512-[A-Za-z0-9+/]{86}==$/,path)
}
console.log(packages.length+' npm tarballs pinned to registry.npmjs.org with SHA-512 integrity')
